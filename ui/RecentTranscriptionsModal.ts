import { App, Modal, Notice, TFile } from 'obsidian';
import type { ShiningPillsRecord } from '../utils/shining-pills';

export interface RecentTranscriptionEntry {
  file: TFile;
  archiveDate: string | null;
  record: ShiningPillsRecord | null;
}

interface RecentTranscriptionsModalOptions {
  loadItems: () => Promise<RecentTranscriptionEntry[]>;
  onOpenFile: (file: TFile) => Promise<void>;
}

export class RecentTranscriptionsModal extends Modal {
  private readonly options: RecentTranscriptionsModalOptions;

  constructor(app: App, options: RecentTranscriptionsModalOptions) {
    super(app);
    this.options = options;
  }

  async onOpen(): Promise<void> {
    this.modalEl.addClass('shining-pills-recent-modal');
    await this.renderContent();
  }

  onClose(): void {
    this.modalEl.removeClass('shining-pills-recent-modal');
    this.contentEl.empty();
  }

  private async renderContent(): Promise<void> {
    this.setTitle('最近转写');
    this.contentEl.empty();

    const toolbarEl = this.contentEl.createDiv({ cls: 'shining-pills-recent-modal__toolbar' });
    toolbarEl.createDiv({
      cls: 'shining-pills-recent-modal__hint',
      text: '这里展示 Audio/transcription 下最近归档的 Shining Pills 记录。',
    });

    const refreshButton = toolbarEl.createEl('button', {
      cls: 'mod-cta shining-pills-recent-modal__refresh',
      text: '刷新',
      attr: { type: 'button' },
    });

    const listEl = this.contentEl.createDiv({ cls: 'shining-pills-recent-modal__list' });
    refreshButton.addEventListener('click', () => {
      void this.renderContent();
    });

    listEl.createDiv({ cls: 'shining-pills-recent-modal__empty', text: '正在加载最近转写…' });

    try {
      const items = await this.options.loadItems();
      listEl.empty();

      if (items.length === 0) {
        listEl.createDiv({ cls: 'shining-pills-recent-modal__empty', text: '还没有找到任何归档转写。' });
        return;
      }

      for (const item of items) {
        const rowEl = listEl.createDiv({ cls: 'shining-pills-recent-modal__item' });
        const infoEl = rowEl.createDiv({ cls: 'shining-pills-recent-modal__info' });
        const headerEl = infoEl.createDiv({ cls: 'shining-pills-recent-modal__item-header' });
        headerEl.createDiv({
          cls: 'shining-pills-recent-modal__title',
          text: item.record?.audioBaseName || item.file.basename,
        });

        const metaEl = infoEl.createDiv({ cls: 'shining-pills-recent-modal__meta' });
        appendMeta(metaEl, item.archiveDate ?? '未知日期');
        appendMeta(metaEl, new Date(item.file.stat.mtime).toLocaleString());
        if (item.record?.audioFileName) appendMeta(metaEl, item.record.audioFileName);

        infoEl.createDiv({ cls: 'shining-pills-recent-modal__path', text: item.file.path });
        infoEl.createDiv({
          cls: 'shining-pills-recent-modal__preview',
          text: summarizeTranscript(item.record?.transcript),
        });

        const openButton = rowEl.createEl('button', {
          cls: 'mod-cta shining-pills-recent-modal__open',
          text: '打开',
          attr: { type: 'button' },
        });
        openButton.addEventListener('click', async () => {
          try {
            await this.options.onOpenFile(item.file);
            this.close();
          } catch (error) {
            new Notice(`Shining Pills：打开归档失败：${getErrorMessage(error)}`, 6000);
          }
        });
      }
    } catch (error) {
      listEl.empty();
      listEl.createDiv({
        cls: 'shining-pills-recent-modal__empty',
        text: `读取最近转写失败：${getErrorMessage(error)}`,
      });
    }
  }
}

function appendMeta(container: HTMLElement, value: string): void {
  if (!value.trim()) return;
  container.createSpan({ cls: 'shining-pills-recent-modal__chip', text: value });
}

function summarizeTranscript(transcript: string | undefined): string {
  const normalized = (transcript ?? '').replace(/\s+/gu, ' ').trim();
  if (!normalized) return '（暂无转写预览）';
  return normalized.length > 120 ? `${normalized.slice(0, 120)}…` : normalized;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}