import {
  App,
  Editor,
  FileSystemAdapter,
  MarkdownPostProcessorContext,
  MarkdownView,
  Notice,
  Platform,
  Plugin,
  TFile,
  normalizePath,
} from 'obsidian';
import { ShiningPillsSettingTab } from './settings-tab';
import {
  normalizeShiningPillsSettings,
  type ShiningPillsSettings,
} from './settings';
import { RecentTranscriptionsModal, type RecentTranscriptionEntry } from './ui/RecentTranscriptionsModal';
import { RecordingPanel } from './ui/RecordingPanel';
import { renderShiningPillsCard } from './ui/shining-pills-card';
import { blobToArrayBuffer, buildAudioFilename, startRecording, type RecordingSession } from './utils/audio';
import {
  getArchiveDateFromPath,
  getShiningPillsArchiveFolderPath,
  getShiningPillsArchiveNotePath,
  listRecentShiningPillsArchiveFiles,
} from './utils/archive';
import { probeTranscriptionService, transcribeAudio } from './utils/transcribe';
import {
  createShiningPillsRecord,
  findFirstShiningPillsRecordInMarkdown,
  findShiningPillsCodeBlockAtLine,
  formatShiningPillsOutput,
  parseShiningPillsRecord,
  replaceShiningPillsEntryInMarkdown,
  updateShiningPillsRecord,
  type ShiningPillsRecord,
} from './utils/shining-pills';

type RuntimeRequire = (id: string) => unknown;
type BackendState = 'unknown' | 'stopped' | 'starting' | 'ready' | 'stopping' | 'error';

const BACKEND_STATUS_POLL_MS = 5000;
const RECENT_TRANSCRIPTIONS_LIMIT = 8;
const SERVICE_STOP_TIMEOUT_MS = 15000;

export default class ShiningPillsPlugin extends Plugin {
  settings!: ShiningPillsSettings;
  private recording: RecordingSession | null = null;
  private recordingPanel: RecordingPanel | null = null;
  private statusBarEl: HTMLElement | null = null;
  private serviceStartupPromise: Promise<void> | null = null;
  private serviceStartupNotice: Notice | null = null;
  private transcriptionNotice: Notice | null = null;
  private backendState: BackendState = 'unknown';
  private backendStateError: string | null = null;
  private transcriptionInProgress = false;
  private backendRefreshPromise: Promise<void> | null = null;

  async onload(): Promise<void> {
    await this.loadSettings();
    this.statusBarEl = this.addStatusBarItem();
    this.statusBarEl.addClass('shining-pills-status-bar');
    this.statusBarEl.addClass('is-clickable');
    this.statusBarEl.tabIndex = 0;
    this.statusBarEl.setAttr('role', 'button');
    this.registerDomEvent(this.statusBarEl, 'click', () => {
      void this.toggleBackendServiceFromStatusBar();
    });
    this.registerDomEvent(this.statusBarEl, 'keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      void this.toggleBackendServiceFromStatusBar();
    });
    this.refreshStatus();
    this.scheduleBackendStateRefresh();
    this.registerInterval(window.setInterval(() => this.scheduleBackendStateRefresh(), BACKEND_STATUS_POLL_MS));

    this.addRibbonIcon('mic', 'Start or stop Shining Pills recording', async () => {
      await this.toggleRecording();
    });

    this.addCommand({
      id: 'toggle-shining-pills-recording',
      name: 'Start or stop Shining Pills recording',
      callback: async () => await this.toggleRecording(),
    });

    this.addCommand({
      id: 'open-recent-shining-pills-transcriptions',
      name: 'Open recent Shining Pills transcriptions',
      callback: () => this.openRecentTranscriptionsModal(),
    });

    this.addCommand({
      id: 'retranscribe-current-shining-pills-entry',
      name: 'Retranscribe current Shining Pills entry',
      editorCheckCallback: (checking, editor) => {
        const block = findShiningPillsCodeBlockAtLine(getEditorLines(editor), editor.getCursor().line);
        if (!block) return false;

        if (!checking) {
          const activeFile = this.app.workspace.getActiveFile();
          if (!(activeFile instanceof TFile)) {
            new Notice('Shining Pills：未找到当前笔记文件。', 6000);
            return true;
          }

          void this.retranscribeShiningPillsInFile(activeFile, block.record);
        }

        return true;
      },
    });

    this.registerMarkdownCodeBlockProcessor('shining-pills', async (source, el, ctx) => {
      await this.renderShiningPillsCodeBlock(source, el, ctx);
    });

    this.addSettingTab(new ShiningPillsSettingTab(this));
  }

  onunload(): void {
    this.recording?.cancel();
    this.closeRecordingPanel();
    this.hidePersistentNotice(this.serviceStartupNotice);
    this.hidePersistentNotice(this.transcriptionNotice);
  }

  async loadSettings(): Promise<void> {
    this.settings = normalizeShiningPillsSettings(await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  openRecentTranscriptionsModal(): void {
    new RecentTranscriptionsModal(this.app, {
      loadItems: async () => await this.getRecentTranscriptions(),
      onOpenFile: async (file) => await this.app.workspace.getLeaf(true).openFile(file),
    }).open();
  }

  async getRecentTranscriptions(limit = RECENT_TRANSCRIPTIONS_LIMIT): Promise<RecentTranscriptionEntry[]> {
    const archiveFiles = listRecentShiningPillsArchiveFiles(this.app.vault.getMarkdownFiles(), this.settings.audioFolder, limit);
    return await Promise.all(archiveFiles.map(async (file) => {
      const content = await this.app.vault.cachedRead(file).catch(() => '');
      return {
        file,
        archiveDate: getArchiveDateFromPath(file.path, this.settings.audioFolder),
        record: content ? findFirstShiningPillsRecordInMarkdown(content) : null,
      } satisfies RecentTranscriptionEntry;
    }));
  }

  private async toggleRecording(): Promise<void> {
    if (this.recording) await this.stopAndProcessRecording();
    else await this.beginRecording();
  }

  private async beginRecording(): Promise<void> {
    this.maybeAutoStartServiceInBackground();

    try {
      this.recording = await startRecording(this.settings.recordingFormat);
      this.refreshStatus();
      this.openRecordingPanel();
    } catch (error) {
      new Notice(`Shining Pills：无法开始录音：${getErrorMessage(error)}`);
    }
  }

  private async stopAndProcessRecording(): Promise<void> {
    const session = this.recording;
    if (!session) return;

    this.recording = null;
    this.transcriptionInProgress = true;
    this.refreshStatus();
    this.closeRecordingPanel();
    this.showTranscriptionProgressNotice('Shining Pills：正在转录…');

    try {
      const blob = await session.stop();
      const audioData = await blobToArrayBuffer(blob);
      const audioFile = await this.saveAudioFile(audioData, session.extension);
      const absolutePath = this.resolveDesktopPath(audioFile.path);

      await this.ensureTranscriptionServiceReady();

      const result = await transcribeAudio(this.settings.serviceUrl, {
        audioPath: audioFile.path,
        audioData,
        audioFileName: audioFile.name,
        mimeType: session.mimeType,
        vaultName: this.app.vault.getName(),
        desktopAudioPath: absolutePath,
        configuredMode: this.settings.transcriptionRequestMode,
        isDesktopApp: Platform.isDesktopApp,
        preferPathForLocalService: canControlLocalService(this.settings.serviceUrl),
      });

      const shiningPills = createShiningPillsRecord({
        audioPath: audioFile.path,
        mimeType: session.mimeType,
        vaultName: this.app.vault.getName(),
        transcription: result,
      });
      const output = formatShiningPillsOutput(shiningPills);
      const archiveFile = await this.writeTranscript(shiningPills, output);
      this.finishTranscriptionNotice('Shining Pills：转写完成。', archiveFile);
    } catch (error) {
      this.failTranscriptionNotice(`Shining Pills：转写失败：${getErrorMessage(error)}`);
    }
  }

  private cancelRecording(): void {
    const session = this.recording;
    this.recording = null;
    session?.cancel();
    this.refreshStatus();
    this.closeRecordingPanel();
    new Notice('Shining Pills：已取消录音。');
  }

  private async saveAudioFile(audioData: ArrayBuffer, extension: string): Promise<TFile> {
    await ensureFolder(this.app, this.settings.audioFolder);
    const fileName = buildAudioFilename(this.settings.filePrefix, extension);
    const filePath = normalizePath(`${this.settings.audioFolder}/${fileName}`);
    return await this.app.vault.createBinary(filePath, audioData);
  }

  private resolveDesktopPath(vaultPath: string): string | null {
    const adapter = this.app.vault.adapter;
    return adapter instanceof FileSystemAdapter ? `${adapter.getBasePath()}/${vaultPath}` : null;
  }

  private async writeTranscript(record: ShiningPillsRecord, output: string): Promise<TFile> {
    const archiveFile = await this.writeTranscriptArchive(record, output);

    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view) {
      await this.app.workspace.getLeaf(true).openFile(archiveFile);
      return archiveFile;
    }

    view.editor.replaceRange(output, view.editor.getCursor());
    view.editor.focus();
    return archiveFile;
  }

  private async writeTranscriptArchive(record: ShiningPillsRecord, output: string): Promise<TFile> {
    const archivePath = getShiningPillsArchiveNotePath(record);
    await ensureFolder(this.app, getShiningPillsArchiveFolderPath(record.audioPath, record.createdAt));

    const existing = this.app.vault.getAbstractFileByPath(archivePath);
    if (existing instanceof TFile) {
      await this.app.vault.modify(existing, output);
      return existing;
    }

    if (existing) {
      throw new Error(`转写归档路径已被同名文件夹占用：${archivePath}`);
    }

    return await this.app.vault.create(archivePath, output);
  }

  private async renderShiningPillsCodeBlock(
    source: string,
    el: HTMLElement,
    ctx: MarkdownPostProcessorContext,
  ): Promise<void> {
    try {
      const record = parseShiningPillsRecord(source);
      const audioFile = this.app.vault.getAbstractFileByPath(record.audioPath);
      const noteFile = this.app.vault.getAbstractFileByPath(ctx.sourcePath);

      renderShiningPillsCard({
        el,
        record,
        audioResourcePath: audioFile instanceof TFile ? this.app.vault.getResourcePath(audioFile) : null,
        audioMissing: !(audioFile instanceof TFile),
        canRetranscribe: noteFile instanceof TFile && audioFile instanceof TFile,
        onRetranscribe: async () => {
          if (!(noteFile instanceof TFile)) {
            new Notice('Shining Pills：未找到当前笔记文件。', 6000);
            return;
          }

          await this.retranscribeShiningPillsInFile(noteFile, record);
        },
      });
    } catch (error) {
      el.empty();
      el.createDiv({
        cls: 'shining-pills-card shining-pills-card--error',
        text: `Shining Pills 渲染失败：${getErrorMessage(error)}`,
      });
    }
  }

  private async retranscribeShiningPillsInFile(noteFile: TFile, record: ShiningPillsRecord): Promise<void> {
    if (this.recording || this.transcriptionInProgress) {
      new Notice('Shining Pills：录音或转写进行中，请稍后再试。', 6000);
      return;
    }

    this.transcriptionInProgress = true;
    this.refreshStatus();
    this.showTranscriptionProgressNotice('Shining Pills：正在重新转写…');

    try {
      const updatedRecord = await this.retranscribeShiningPillsRecord(record);
      const output = formatShiningPillsOutput(updatedRecord);
      const archiveFile = await this.writeTranscriptArchive(updatedRecord, output);
      let replaced = false;

      await this.app.vault.process(noteFile, (content) => {
        const result = replaceShiningPillsEntryInMarkdown(
          content,
          record.id,
          output,
        );
        replaced = result.replaced;
        return result.content;
      });

      if (!replaced) {
        throw new Error('未能在当前笔记中定位对应的 shining-pills 数据块。');
      }

      this.finishTranscriptionNotice('Shining Pills：重新转写完成。', archiveFile);
    } catch (error) {
      this.failTranscriptionNotice(`Shining Pills：重新转写失败：${getErrorMessage(error)}`);
    }
  }

  private async retranscribeShiningPillsRecord(record: ShiningPillsRecord): Promise<ShiningPillsRecord> {
    const audioFile = this.app.vault.getAbstractFileByPath(record.audioPath);
    if (!(audioFile instanceof TFile)) {
      throw new Error(`找不到音频文件：${record.audioPath}`);
    }

    const audioData = await this.app.vault.readBinary(audioFile);
    const absolutePath = this.resolveDesktopPath(audioFile.path);
    await this.ensureTranscriptionServiceReady();

    const result = await transcribeAudio(this.settings.serviceUrl, {
      audioPath: audioFile.path,
      audioData,
      audioFileName: audioFile.name,
      mimeType: record.mimeType,
      vaultName: record.vaultName || this.app.vault.getName(),
      desktopAudioPath: absolutePath,
      configuredMode: this.settings.transcriptionRequestMode,
      isDesktopApp: Platform.isDesktopApp,
      preferPathForLocalService: canControlLocalService(this.settings.serviceUrl),
    });

    return updateShiningPillsRecord(record, result);
  }

  private refreshStatus(): void {
    if (!this.statusBarEl) return;

    const primaryLabel = this.recording
      ? '🎙️ Recording'
      : this.transcriptionInProgress
        ? '📝 Transcribing'
        : '🎙️ Shining Pills';

    this.statusBarEl.setText(`${primaryLabel} · ${getBackendStatusLabel(this.backendState)}`);
    const tooltip = getBackendStatusTooltip(this.backendState, this.backendStateError, {
      isDesktopApp: Platform.isDesktopApp,
      canControlLocalService: canControlLocalService(this.settings.serviceUrl),
      autoStartService: this.settings.autoStartService,
    });
    this.statusBarEl.setAttr('aria-label', tooltip);
    this.statusBarEl.setAttr('title', tooltip);
    this.statusBarEl.toggleClass('is-recording', Boolean(this.recording));
    this.statusBarEl.toggleClass('is-backend-ready', this.backendState === 'ready');
    this.statusBarEl.toggleClass('is-backend-busy', this.backendState === 'starting' || this.backendState === 'stopping' || this.transcriptionInProgress);
    this.statusBarEl.toggleClass('is-backend-error', this.backendState === 'error');
  }

  private scheduleBackendStateRefresh(): void {
    if (this.backendRefreshPromise) return;

    this.backendRefreshPromise = this.refreshBackendState().finally(() => {
      this.backendRefreshPromise = null;
    });
  }

  private async refreshBackendState(): Promise<void> {
    if (this.backendState === 'starting' || this.backendState === 'stopping') return;
    this.setBackendState(await isTranscriptionServiceReachable(this.settings.serviceUrl) ? 'ready' : 'stopped');
  }

  private setBackendState(state: BackendState, errorMessage: string | null = null): void {
    this.backendState = state;
    this.backendStateError = errorMessage;
    this.refreshStatus();
  }

  private async toggleBackendServiceFromStatusBar(): Promise<void> {
    if (this.recording || this.transcriptionInProgress) {
      new Notice('Shining Pills：录音或转录进行中，暂时不能切换后端服务。', 5000);
      return;
    }

    if (!Platform.isDesktopApp) {
      this.scheduleBackendStateRefresh();
      new Notice('Shining Pills：手机端只能连接可访问的转写服务，不能直接启动或停止本地 Python 服务。', 8000);
      return;
    }

    if (this.backendState === 'starting' || this.backendState === 'stopping') {
      new Notice('Shining Pills：后端服务状态切换中，请稍候。', 5000);
      return;
    }

    if (await isTranscriptionServiceReachable(this.settings.serviceUrl)) {
      await this.stopTranscriptionService();
      return;
    }

    if (!this.settings.autoStartService) {
      new Notice('Shining Pills：请先在设置中开启“自动启动本地 Python 服务”。', 8000);
      return;
    }

    if (!Platform.isDesktopApp) {
      new Notice('Shining Pills：自动启动本地服务仅支持桌面版 Obsidian。', 8000);
      return;
    }

    if (!this.settings.serviceLaunchCommand.trim()) {
      new Notice('Shining Pills：请先在设置中填写“服务启动命令”。', 8000);
      return;
    }

    await this.ensureTranscriptionServiceReady().catch(() => undefined);
  }

  private maybeAutoStartServiceInBackground(): void {
    if (!this.settings.autoStartService || !Platform.isDesktopApp) return;

    void this.ensureTranscriptionServiceReady().catch(() => undefined);
  }

  private async ensureTranscriptionServiceReady(): Promise<void> {
    if (await isTranscriptionServiceReachable(this.settings.serviceUrl)) {
      this.setBackendState('ready');
      return;
    }

    if (!Platform.isDesktopApp) {
      throw new Error('无法连接转写服务。手机端不能自动启动本地 Python 服务，请确认“本地转写服务地址”可从当前设备访问。');
    }

    if (!this.settings.autoStartService) {
      throw new Error('无法连接转写服务。请确认服务地址可访问；如果你在桌面端使用本地后端，也可以在设置中开启“自动启动本地 Python 服务”。');
    }

    if (!this.settings.serviceLaunchCommand.trim()) {
      throw new Error('已开启自动启动，但“服务启动命令”为空。');
    }

    if (!this.serviceStartupPromise) {
      this.serviceStartupPromise = this.startTranscriptionService();
      void this.serviceStartupPromise.finally(() => {
        this.serviceStartupPromise = null;
      });
    }

    await this.serviceStartupPromise;
  }

  private async startTranscriptionService(): Promise<void> {
    if (await isTranscriptionServiceReachable(this.settings.serviceUrl)) {
      this.setBackendState('ready');
      return;
    }

    try {
      this.setBackendState('starting');
      this.showServiceStartupNotice('Shining Pills：本地转写服务正在启动…');
      await launchDetachedProcess(this.settings.serviceLaunchCommand, this.settings.serviceWorkingDirectory);
      await waitForReachableService(this.settings.serviceUrl, getServiceStartupTimeoutMs(this.settings.serviceStartupTimeoutSeconds));
      this.setBackendState('ready');
      this.finishServiceStartupNotice('Shining Pills：本地转写服务已就绪。');
    } catch (error) {
      const message = `Shining Pills：本地转写服务启动失败。首次启动可能需要下载或加载模型，请把“服务启动等待时间”调大后重试。原始错误：${getErrorMessage(error)}`;
      this.setBackendState('error', message);
      this.failServiceStartupNotice(message);
      throw new Error(message);
    }
  }

  private async stopTranscriptionService(): Promise<void> {
    if (!canControlLocalService(this.settings.serviceUrl)) {
      new Notice('Shining Pills：当前服务地址不是本机 localhost/127.0.0.1，无法通过插件直接停止。', 8000);
      return;
    }

    try {
      this.setBackendState('stopping');
      this.showServiceStartupNotice('Shining Pills：正在停止本地转写服务…');

      const pids = await findListeningPidsForService(this.settings.serviceUrl);
      if (pids.length > 0) {
        await terminateProcesses(pids, 'SIGTERM');
        try {
          await waitForServiceToStop(this.settings.serviceUrl, Math.floor(SERVICE_STOP_TIMEOUT_MS / 3));
        } catch {
          await terminateProcesses(pids, 'SIGKILL');
          await waitForServiceToStop(this.settings.serviceUrl, SERVICE_STOP_TIMEOUT_MS);
        }
      } else if (await isTranscriptionServiceReachable(this.settings.serviceUrl)) {
        throw new Error('已检测到服务正在运行，但未找到监听端口的进程，无法自动停止，请手动关闭。');
      }

      this.setBackendState('stopped');
      this.finishServiceStartupNotice('Shining Pills：本地转写服务已停止。');
    } catch (error) {
      const message = `Shining Pills：停止本地转写服务失败：${getErrorMessage(error)}`;
      this.setBackendState('error', message);
      this.failServiceStartupNotice(message);
    }
  }

  private showServiceStartupNotice(message: string): void {
    this.serviceStartupNotice = this.updatePersistentNotice(this.serviceStartupNotice, message);
  }

  private finishServiceStartupNotice(message: string): void {
    this.hidePersistentNotice(this.serviceStartupNotice);
    this.serviceStartupNotice = null;
    new Notice(message, 5000);
  }

  private failServiceStartupNotice(message: string): void {
    this.hidePersistentNotice(this.serviceStartupNotice);
    this.serviceStartupNotice = null;
    new Notice(message, 8000);
  }

  private showTranscriptionProgressNotice(message: string): void {
    this.transcriptionNotice = this.updatePersistentNotice(this.transcriptionNotice, message);
  }

  private finishTranscriptionNotice(message: string, archiveFile?: TFile): void {
    this.transcriptionInProgress = false;
    this.refreshStatus();
    this.hidePersistentNotice(this.transcriptionNotice);
    this.transcriptionNotice = null;
    if (archiveFile) {
      new Notice(this.buildArchiveNoticeFragment(message, archiveFile), 8000);
      return;
    }

    new Notice(message, 5000);
  }

  private failTranscriptionNotice(message: string): void {
    this.transcriptionInProgress = false;
    this.refreshStatus();
    this.hidePersistentNotice(this.transcriptionNotice);
    this.transcriptionNotice = null;
    new Notice(message, 8000);
  }

  private updatePersistentNotice(notice: Notice | null, message: string): Notice {
    if (notice) {
      notice.setMessage(message);
      return notice;
    }

    return new Notice(message, 0);
  }

  private hidePersistentNotice(notice: Notice | null): void {
    notice?.hide();
  }

  private buildArchiveNoticeFragment(message: string, archiveFile: TFile): DocumentFragment {
    const fragment = document.createDocumentFragment();
    const wrapper = document.createElement('div');
    wrapper.className = 'shining-pills-notice';

    const titleEl = document.createElement('div');
    titleEl.textContent = message;
    wrapper.appendChild(titleEl);

    const pathEl = document.createElement('div');
    pathEl.textContent = `归档：${archiveFile.path}`;
    pathEl.style.marginTop = '4px';
    pathEl.style.fontSize = '12px';
    pathEl.style.opacity = '0.82';
    wrapper.appendChild(pathEl);

    const buttonEl = document.createElement('button');
    buttonEl.type = 'button';
    buttonEl.textContent = '打开归档';
    buttonEl.style.marginTop = '8px';
    buttonEl.addEventListener('click', () => {
      void this.app.workspace.getLeaf(true).openFile(archiveFile);
    });
    wrapper.appendChild(buttonEl);

    fragment.appendChild(wrapper);
    return fragment;
  }

  private openRecordingPanel(): void {
    this.closeRecordingPanel();

    const session = this.recording;
    if (!session) return;

    const panel = this.addChild(new RecordingPanel({
      getVisualizerSnapshot: () => session.getVisualizerSnapshot(),
      onStopRecording: async () => await this.stopAndProcessRecording(),
      onCancelRecording: () => this.cancelRecording(),
    }));

    this.recordingPanel = panel;
  }

  private closeRecordingPanel(): void {
    const panel = this.recordingPanel;
    if (!panel) return;

    this.recordingPanel = null;
    this.removeChild(panel);
  }
}

async function ensureFolder(app: App, folderPath: string): Promise<void> {
  const normalizedFolder = folderPath.trim();
  if (!normalizedFolder) return;

  const segments = normalizedFolder.split('/').filter(Boolean);
  let current = '';
  for (const segment of segments) {
    current = current ? `${current}/${segment}` : segment;
    if (!app.vault.getAbstractFileByPath(current)) await app.vault.createFolder(current);
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function getEditorLines(editor: Editor): string[] {
  const lines: string[] = [];
  for (let line = 0; line < editor.lineCount(); line += 1) {
    lines.push(editor.getLine(line));
  }
  return lines;
}

function getServiceStartupTimeoutMs(seconds: number): number {
  const normalizedSeconds = Number.isFinite(seconds) ? Math.min(600, Math.max(15, Math.floor(seconds))) : 180;
  return normalizedSeconds * 1000;
}

function getBackendStatusLabel(state: BackendState): string {
  switch (state) {
    case 'ready':
      return '后端已就绪';
    case 'starting':
      return '后端启动中';
    case 'stopping':
      return '后端停止中';
    case 'error':
      return '后端异常';
    case 'unknown':
      return '后端状态未知';
    case 'stopped':
    default:
      return '后端未启动';
  }
}

function getBackendStatusTooltip(
  state: BackendState,
  errorMessage: string | null,
  options: {
    isDesktopApp: boolean;
    canControlLocalService: boolean;
    autoStartService: boolean;
  },
): string {
  const actionHint = !options.isDesktopApp
    ? '手机端不能直接启停本地服务，请连接当前设备可访问的转写服务。'
    : state === 'ready'
      ? options.canControlLocalService
        ? '点击可停止本地转写服务。'
        : '当前地址不是 localhost/127.0.0.1，无法直接停止。'
      : state === 'starting' || state === 'stopping'
        ? '服务状态切换中，请稍候。'
        : options.autoStartService
          ? '点击可启动本地转写服务。'
          : '启用“自动启动本地 Python 服务”后可点击启动。';

  return errorMessage
    ? `Shining Pills：${getBackendStatusLabel(state)}。${actionHint} 最近错误：${errorMessage}`
    : `Shining Pills：${getBackendStatusLabel(state)}。${actionHint}`;
}

function canControlLocalService(serviceUrl: string): boolean {
  const parsedUrl = tryParseHttpUrl(serviceUrl);
  if (!parsedUrl) return false;

  const host = parsedUrl.hostname.toLowerCase();
  return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
}

async function waitForServiceToStop(serviceUrl: string, timeoutMs: number, pollIntervalMs = 500): Promise<void> {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    if (!await isTranscriptionServiceReachable(serviceUrl)) return;
    await delay(pollIntervalMs);
  }

  throw new Error(`本地转写服务在 ${Math.ceil(timeoutMs / 1000)} 秒内未停止。`);
}

async function findListeningPidsForService(serviceUrl: string): Promise<number[]> {
  const parsedUrl = tryParseHttpUrl(serviceUrl);
  if (!parsedUrl) return [];

  return await findListeningPidsByPort(getPortFromUrl(parsedUrl));
}

async function findListeningPidsByPort(port: number): Promise<number[]> {
  if (process.platform === 'win32') {
    const stdout = await runCommandAllowingNotFound('cmd.exe', ['/d', '/s', '/c', `netstat -ano | findstr :${port}`]);
    return parseNetstatPids(stdout);
  }

  const stdout = await runCommandAllowingNotFound('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN', '-t']);
  return parseNumericLines(stdout);
}

async function terminateProcesses(pids: number[], signal: 'SIGTERM' | 'SIGKILL'): Promise<void> {
  const uniquePids = [...new Set(pids)].filter((pid) => Number.isInteger(pid) && pid > 0);
  if (uniquePids.length === 0) return;

  if (process.platform === 'win32') {
    await Promise.all(uniquePids.map(async (pid) => {
      await runCommandAllowingNotFound('taskkill', ['/PID', String(pid), '/T', '/F']);
    }));
    return;
  }

  await Promise.all(uniquePids.map(async (pid) => {
    try {
      process.kill(pid, signal);
    } catch (error) {
      const errno = error as NodeJS.ErrnoException;
      if (errno.code !== 'ESRCH') throw error;
    }
  }));
}

async function runCommandAllowingNotFound(command: string, args: string[]): Promise<string> {
  const requireFn = getNodeRequire();
  if (!requireFn) throw new Error('当前环境无法访问 Node.js 运行时。');

  const { execFile } = requireFn('node:child_process') as typeof import('node:child_process');

  return await new Promise<string>((resolve, reject) => {
    execFile(command, args, { windowsHide: true, encoding: 'utf8' }, (error, stdout, stderr) => {
      if (!error) {
        resolve(stdout);
        return;
      }

      const execError = error as NodeJS.ErrnoException & { code?: string | number };
      if (execError.code === 'ENOENT') {
        resolve('');
        return;
      }

      if (typeof execError.code === 'number' && execError.code === 1 && !stdout.trim() && !stderr.trim()) {
        resolve('');
        return;
      }

      reject(new Error(stderr.trim() || execError.message));
    });
  });
}

function parseNumericLines(stdout: string): number[] {
  return [...new Set(stdout
    .split(/\r?\n/u)
    .map((line) => Number.parseInt(line.trim(), 10))
    .filter((value) => Number.isInteger(value) && value > 0))];
}

function parseNetstatPids(stdout: string): number[] {
  return [...new Set(stdout
    .split(/\r?\n/u)
    .map((line) => line.trim().split(/\s+/u).pop() ?? '')
    .map((pid) => Number.parseInt(pid, 10))
    .filter((value) => Number.isInteger(value) && value > 0))];
}

async function waitForReachableService(serviceUrl: string, timeoutMs: number, pollIntervalMs = 750): Promise<void> {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    if (await isTranscriptionServiceReachable(serviceUrl)) return;
    await delay(pollIntervalMs);
  }

  throw new Error(`本地转写服务在 ${Math.ceil(timeoutMs / 1000)} 秒内未就绪。`);
}

async function isTranscriptionServiceReachable(serviceUrl: string): Promise<boolean> {
  const parsedUrl = tryParseHttpUrl(serviceUrl);
  if (parsedUrl && await isTcpPortReachable(parsedUrl.hostname, getPortFromUrl(parsedUrl))) {
    return true;
  }

  return await probeTranscriptionService(serviceUrl);
}

async function isTcpPortReachable(host: string, port: number, timeoutMs = 1000): Promise<boolean> {
  const requireFn = getNodeRequire();
  if (!requireFn) return false;

  const net = requireFn('node:net') as typeof import('node:net');

  return await new Promise<boolean>((resolve) => {
    const socket = new net.Socket();
    let settled = false;

    const finish = (result: boolean): void => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(result);
    };

    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
    socket.connect(port, host);
  });
}

function tryParseHttpUrl(url: string): URL | null {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed : null;
  } catch {
    return null;
  }
}

function getPortFromUrl(url: URL): number {
  if (url.port) return Number.parseInt(url.port, 10);
  return url.protocol === 'https:' ? 443 : 80;
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

async function launchDetachedProcess(command: string, cwd: string): Promise<void> {
  const requireFn = getNodeRequire();
  if (!requireFn) throw new Error('当前环境无法访问 Node.js 运行时，不能自动启动本地服务。');

  const { spawn } = requireFn('node:child_process') as typeof import('node:child_process');
  const trimmedCommand = command.trim();
  const trimmedCwd = cwd.trim();

  await new Promise<void>((resolve, reject) => {
    const child = spawn(trimmedCommand, [], {
      cwd: trimmedCwd || undefined,
      detached: true,
      shell: true,
      stdio: 'ignore',
      windowsHide: true,
    });

    child.once('error', reject);
    child.once('spawn', () => {
      child.unref();
      resolve();
    });
  });
}

function getNodeRequire(): RuntimeRequire | null {
  if (typeof require === 'function') return require;

  const globalScope = globalThis as typeof globalThis & { require?: RuntimeRequire };
  return typeof globalScope.require === 'function' ? globalScope.require : null;
}

