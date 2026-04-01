import { PluginSettingTab, Setting } from 'obsidian';
import type ShiningPillsPlugin from './main';
import { type RecordingFormat, type TranscriptionRequestMode } from './settings';

export class ShiningPillsSettingTab extends PluginSettingTab {
  plugin: ShiningPillsPlugin;

  constructor(plugin: ShiningPillsPlugin) {
    super(plugin.app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl('h2', { text: 'Shining Pills 设置' });

    new Setting(containerEl)
      .setName('本地转写服务地址')
      .setDesc('例如：http://127.0.0.1:8000/transcribe。手机端请填写当前设备可访问的局域网或远程服务地址。')
      .addText((text) =>
        text.setPlaceholder('http://127.0.0.1:8000/transcribe').setValue(this.plugin.settings.serviceUrl).onChange(async (value) => {
          this.plugin.settings.serviceUrl = value.trim();
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName('转写请求模式')
      .setDesc('自动：桌面连接本机 localhost 服务时优先发送文件路径，其余情况改为上传音频；手机端建议使用“自动”或“上传音频”。')
      .addDropdown((dropdown) =>
        dropdown
          .addOption('auto', '自动选择')
          .addOption('path', '发送文件路径')
          .addOption('upload', '上传音频二进制')
          .setValue(this.plugin.settings.transcriptionRequestMode)
          .onChange(async (value) => {
            this.plugin.settings.transcriptionRequestMode = value as TranscriptionRequestMode;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName('自动启动本地 Python 服务')
      .setDesc('开始录音后会在后台探测服务；若未运行则自动执行下方启动命令。仅桌面版可用。')
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.autoStartService).onChange(async (value) => {
          this.plugin.settings.autoStartService = value;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName('服务启动命令')
      .setDesc('例如：python server.py，或 python -m uvicorn server:app --host 127.0.0.1 --port 8000。仅桌面版自动启动时使用。')
      .addText((text) =>
        text
          .setPlaceholder('python -m uvicorn server:app --host 127.0.0.1 --port 8000')
          .setValue(this.plugin.settings.serviceLaunchCommand)
          .onChange(async (value) => {
            this.plugin.settings.serviceLaunchCommand = value.trim();
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName('服务工作目录（可选）')
      .setDesc('如果后端需要在特定目录启动，可填写绝对路径；留空则沿用 Obsidian 当前进程目录。')
      .addText((text) =>
        text.setPlaceholder('/path/to/voice-asr-server').setValue(this.plugin.settings.serviceWorkingDirectory).onChange(async (value) => {
          this.plugin.settings.serviceWorkingDirectory = value.trim();
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName('服务启动等待时间（秒）')
      .setDesc('自动启动后，插件最多等待服务就绪的时间。首次下载/加载 Whisper 模型时建议设大一些，例如 180~300 秒。')
      .addText((text) =>
        text.setPlaceholder('180').setValue(String(this.plugin.settings.serviceStartupTimeoutSeconds)).onChange(async (value) => {
          const parsed = Number.parseInt(value.trim(), 10);
          this.plugin.settings.serviceStartupTimeoutSeconds = Number.isFinite(parsed) ? parsed : 180;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName('音频保存目录')
      .setDesc('录音文件会保存到库中的这个目录；每次转写也会自动归档到这个目录下的 `transcription/YYYY-MM-DD/`。')
      .addText((text) =>
        text.setPlaceholder('Shining Pills/Audio').setValue(this.plugin.settings.audioFolder).onChange(async (value) => {
          this.plugin.settings.audioFolder = value.trim();
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName('文件名前缀')
      .addText((text) =>
        text.setPlaceholder('shining-pills').setValue(this.plugin.settings.filePrefix).onChange(async (value) => {
          this.plugin.settings.filePrefix = value.trim() || 'shining-pills';
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName('录音格式')
      .setDesc('WAV 时长显示最稳定但文件更大；WebM 更省空间；M4A 取决于桌面环境支持。')
      .addDropdown((dropdown) =>
        dropdown
          .addOption('wav', 'WAV（推荐）')
          .addOption('webm', 'WebM')
          .addOption('m4a', 'M4A / MP4')
          .addOption('auto', '自动（优先 WAV，不可用时回退）')
          .setValue(this.plugin.settings.recordingFormat)
          .onChange(async (value) => {
            this.plugin.settings.recordingFormat = value as RecordingFormat;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName('转写保存方式')
      .setDesc('每次转写都会自动执行两步：1）归档到“音频保存目录/transcription/YYYY-MM-DD/”；2）把同一张 Shining Pills 卡片插入当前打开笔记的光标处。');

    new Setting(containerEl)
      .setName('最近转写')
      .setDesc('查看 Audio/transcription 目录下最近归档的转写记录，并快速打开对应 Markdown。')
      .addButton((button) =>
        button
          .setButtonText('打开最近转写')
          .setCta()
          .onClick(() => this.plugin.openRecentTranscriptionsModal()),
      );
  }
}

