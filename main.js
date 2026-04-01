"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// main.ts
var main_exports = {};
__export(main_exports, {
  default: () => ShiningPillsPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian6 = require("obsidian");

// settings-tab.ts
var import_obsidian = require("obsidian");
var ShiningPillsSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(plugin) {
    super(plugin.app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Shining Pills \u8BBE\u7F6E" });
    new import_obsidian.Setting(containerEl).setName("\u672C\u5730\u8F6C\u5199\u670D\u52A1\u5730\u5740").setDesc("\u4F8B\u5982\uFF1Ahttp://127.0.0.1:8000/transcribe\u3002\u624B\u673A\u7AEF\u8BF7\u586B\u5199\u5F53\u524D\u8BBE\u5907\u53EF\u8BBF\u95EE\u7684\u5C40\u57DF\u7F51\u6216\u8FDC\u7A0B\u670D\u52A1\u5730\u5740\u3002").addText(
      (text) => text.setPlaceholder("http://127.0.0.1:8000/transcribe").setValue(this.plugin.settings.serviceUrl).onChange(async (value) => {
        this.plugin.settings.serviceUrl = value.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8F6C\u5199\u8BF7\u6C42\u6A21\u5F0F").setDesc("\u81EA\u52A8\uFF1A\u684C\u9762\u8FDE\u63A5\u672C\u673A localhost \u670D\u52A1\u65F6\u4F18\u5148\u53D1\u9001\u6587\u4EF6\u8DEF\u5F84\uFF0C\u5176\u4F59\u60C5\u51B5\u6539\u4E3A\u4E0A\u4F20\u97F3\u9891\uFF1B\u624B\u673A\u7AEF\u5EFA\u8BAE\u4F7F\u7528\u201C\u81EA\u52A8\u201D\u6216\u201C\u4E0A\u4F20\u97F3\u9891\u201D\u3002").addDropdown(
      (dropdown) => dropdown.addOption("auto", "\u81EA\u52A8\u9009\u62E9").addOption("path", "\u53D1\u9001\u6587\u4EF6\u8DEF\u5F84").addOption("upload", "\u4E0A\u4F20\u97F3\u9891\u4E8C\u8FDB\u5236").setValue(this.plugin.settings.transcriptionRequestMode).onChange(async (value) => {
        this.plugin.settings.transcriptionRequestMode = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u81EA\u52A8\u542F\u52A8\u672C\u5730 Python \u670D\u52A1").setDesc("\u5F00\u59CB\u5F55\u97F3\u540E\u4F1A\u5728\u540E\u53F0\u63A2\u6D4B\u670D\u52A1\uFF1B\u82E5\u672A\u8FD0\u884C\u5219\u81EA\u52A8\u6267\u884C\u4E0B\u65B9\u542F\u52A8\u547D\u4EE4\u3002\u4EC5\u684C\u9762\u7248\u53EF\u7528\u3002").addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.autoStartService).onChange(async (value) => {
        this.plugin.settings.autoStartService = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u670D\u52A1\u542F\u52A8\u547D\u4EE4").setDesc("\u4F8B\u5982\uFF1Apython server.py\uFF0C\u6216 python -m uvicorn server:app --host 127.0.0.1 --port 8000\u3002\u4EC5\u684C\u9762\u7248\u81EA\u52A8\u542F\u52A8\u65F6\u4F7F\u7528\u3002").addText(
      (text) => text.setPlaceholder("python -m uvicorn server:app --host 127.0.0.1 --port 8000").setValue(this.plugin.settings.serviceLaunchCommand).onChange(async (value) => {
        this.plugin.settings.serviceLaunchCommand = value.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u670D\u52A1\u5DE5\u4F5C\u76EE\u5F55\uFF08\u53EF\u9009\uFF09").setDesc("\u5982\u679C\u540E\u7AEF\u9700\u8981\u5728\u7279\u5B9A\u76EE\u5F55\u542F\u52A8\uFF0C\u53EF\u586B\u5199\u7EDD\u5BF9\u8DEF\u5F84\uFF1B\u7559\u7A7A\u5219\u6CBF\u7528 Obsidian \u5F53\u524D\u8FDB\u7A0B\u76EE\u5F55\u3002").addText(
      (text) => text.setPlaceholder("/path/to/voice-asr-server").setValue(this.plugin.settings.serviceWorkingDirectory).onChange(async (value) => {
        this.plugin.settings.serviceWorkingDirectory = value.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u670D\u52A1\u542F\u52A8\u7B49\u5F85\u65F6\u95F4\uFF08\u79D2\uFF09").setDesc("\u81EA\u52A8\u542F\u52A8\u540E\uFF0C\u63D2\u4EF6\u6700\u591A\u7B49\u5F85\u670D\u52A1\u5C31\u7EEA\u7684\u65F6\u95F4\u3002\u9996\u6B21\u4E0B\u8F7D/\u52A0\u8F7D Whisper \u6A21\u578B\u65F6\u5EFA\u8BAE\u8BBE\u5927\u4E00\u4E9B\uFF0C\u4F8B\u5982 180~300 \u79D2\u3002").addText(
      (text) => text.setPlaceholder("180").setValue(String(this.plugin.settings.serviceStartupTimeoutSeconds)).onChange(async (value) => {
        const parsed = Number.parseInt(value.trim(), 10);
        this.plugin.settings.serviceStartupTimeoutSeconds = Number.isFinite(parsed) ? parsed : 180;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u97F3\u9891\u4FDD\u5B58\u76EE\u5F55").setDesc("\u5F55\u97F3\u6587\u4EF6\u4F1A\u4FDD\u5B58\u5230\u5E93\u4E2D\u7684\u8FD9\u4E2A\u76EE\u5F55\uFF1B\u6BCF\u6B21\u8F6C\u5199\u4E5F\u4F1A\u81EA\u52A8\u5F52\u6863\u5230\u8FD9\u4E2A\u76EE\u5F55\u4E0B\u7684 `transcription/YYYY-MM-DD/`\u3002").addText(
      (text) => text.setPlaceholder("Shining Pills/Audio").setValue(this.plugin.settings.audioFolder).onChange(async (value) => {
        this.plugin.settings.audioFolder = value.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u6587\u4EF6\u540D\u524D\u7F00").addText(
      (text) => text.setPlaceholder("shining-pills").setValue(this.plugin.settings.filePrefix).onChange(async (value) => {
        this.plugin.settings.filePrefix = value.trim() || "shining-pills";
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5F55\u97F3\u683C\u5F0F").setDesc("WAV \u65F6\u957F\u663E\u793A\u6700\u7A33\u5B9A\u4F46\u6587\u4EF6\u66F4\u5927\uFF1BWebM \u66F4\u7701\u7A7A\u95F4\uFF1BM4A \u53D6\u51B3\u4E8E\u684C\u9762\u73AF\u5883\u652F\u6301\u3002").addDropdown(
      (dropdown) => dropdown.addOption("wav", "WAV\uFF08\u63A8\u8350\uFF09").addOption("webm", "WebM").addOption("m4a", "M4A / MP4").addOption("auto", "\u81EA\u52A8\uFF08\u4F18\u5148 WAV\uFF0C\u4E0D\u53EF\u7528\u65F6\u56DE\u9000\uFF09").setValue(this.plugin.settings.recordingFormat).onChange(async (value) => {
        this.plugin.settings.recordingFormat = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8F6C\u5199\u4FDD\u5B58\u65B9\u5F0F").setDesc("\u6BCF\u6B21\u8F6C\u5199\u90FD\u4F1A\u81EA\u52A8\u6267\u884C\u4E24\u6B65\uFF1A1\uFF09\u5F52\u6863\u5230\u201C\u97F3\u9891\u4FDD\u5B58\u76EE\u5F55/transcription/YYYY-MM-DD/\u201D\uFF1B2\uFF09\u628A\u540C\u4E00\u5F20 Shining Pills \u5361\u7247\u63D2\u5165\u5F53\u524D\u6253\u5F00\u7B14\u8BB0\u7684\u5149\u6807\u5904\u3002");
    new import_obsidian.Setting(containerEl).setName("\u6700\u8FD1\u8F6C\u5199").setDesc("\u67E5\u770B Audio/transcription \u76EE\u5F55\u4E0B\u6700\u8FD1\u5F52\u6863\u7684\u8F6C\u5199\u8BB0\u5F55\uFF0C\u5E76\u5FEB\u901F\u6253\u5F00\u5BF9\u5E94 Markdown\u3002").addButton(
      (button) => button.setButtonText("\u6253\u5F00\u6700\u8FD1\u8F6C\u5199").setCta().onClick(() => this.plugin.openRecentTranscriptionsModal())
    );
  }
};

// settings.ts
var DEFAULT_SETTINGS = {
  serviceUrl: "http://127.0.0.1:8000/transcribe",
  transcriptionRequestMode: "auto",
  autoStartService: false,
  serviceLaunchCommand: "",
  serviceWorkingDirectory: "",
  serviceStartupTimeoutSeconds: 180,
  audioFolder: "Shining Pills/Audio",
  filePrefix: "shining-pills",
  recordingFormat: "wav"
};
function normalizeShiningPillsSettings(data) {
  const merged = { ...DEFAULT_SETTINGS, ...data ?? {} };
  const transcriptionRequestMode = isTranscriptionRequestMode(merged.transcriptionRequestMode) ? merged.transcriptionRequestMode : DEFAULT_SETTINGS.transcriptionRequestMode;
  return {
    serviceUrl: typeof merged.serviceUrl === "string" ? merged.serviceUrl : DEFAULT_SETTINGS.serviceUrl,
    transcriptionRequestMode,
    autoStartService: Boolean(merged.autoStartService),
    serviceLaunchCommand: typeof merged.serviceLaunchCommand === "string" ? merged.serviceLaunchCommand : DEFAULT_SETTINGS.serviceLaunchCommand,
    serviceWorkingDirectory: typeof merged.serviceWorkingDirectory === "string" ? merged.serviceWorkingDirectory : DEFAULT_SETTINGS.serviceWorkingDirectory,
    serviceStartupTimeoutSeconds: Number.isFinite(merged.serviceStartupTimeoutSeconds) ? merged.serviceStartupTimeoutSeconds : DEFAULT_SETTINGS.serviceStartupTimeoutSeconds,
    audioFolder: typeof merged.audioFolder === "string" && merged.audioFolder.trim().length > 0 ? merged.audioFolder.trim() : DEFAULT_SETTINGS.audioFolder,
    filePrefix: typeof merged.filePrefix === "string" && merged.filePrefix.trim().length > 0 ? merged.filePrefix.trim() : DEFAULT_SETTINGS.filePrefix,
    recordingFormat: isRecordingFormat(merged.recordingFormat) ? merged.recordingFormat : DEFAULT_SETTINGS.recordingFormat
  };
}
function isTranscriptionRequestMode(value) {
  return value === "auto" || value === "path" || value === "upload";
}
function isRecordingFormat(value) {
  return value === "auto" || value === "wav" || value === "webm" || value === "m4a";
}

// ui/RecentTranscriptionsModal.ts
var import_obsidian2 = require("obsidian");
var RecentTranscriptionsModal = class extends import_obsidian2.Modal {
  constructor(app, options) {
    super(app);
    this.options = options;
  }
  async onOpen() {
    this.modalEl.addClass("shining-pills-recent-modal");
    await this.renderContent();
  }
  onClose() {
    this.modalEl.removeClass("shining-pills-recent-modal");
    this.contentEl.empty();
  }
  async renderContent() {
    this.setTitle("\u6700\u8FD1\u8F6C\u5199");
    this.contentEl.empty();
    const toolbarEl = this.contentEl.createDiv({ cls: "shining-pills-recent-modal__toolbar" });
    toolbarEl.createDiv({
      cls: "shining-pills-recent-modal__hint",
      text: "\u8FD9\u91CC\u5C55\u793A Audio/transcription \u4E0B\u6700\u8FD1\u5F52\u6863\u7684 Shining Pills \u8BB0\u5F55\u3002"
    });
    const refreshButton = toolbarEl.createEl("button", {
      cls: "mod-cta shining-pills-recent-modal__refresh",
      text: "\u5237\u65B0",
      attr: { type: "button" }
    });
    const listEl = this.contentEl.createDiv({ cls: "shining-pills-recent-modal__list" });
    refreshButton.addEventListener("click", () => {
      void this.renderContent();
    });
    listEl.createDiv({ cls: "shining-pills-recent-modal__empty", text: "\u6B63\u5728\u52A0\u8F7D\u6700\u8FD1\u8F6C\u5199\u2026" });
    try {
      const items = await this.options.loadItems();
      listEl.empty();
      if (items.length === 0) {
        listEl.createDiv({ cls: "shining-pills-recent-modal__empty", text: "\u8FD8\u6CA1\u6709\u627E\u5230\u4EFB\u4F55\u5F52\u6863\u8F6C\u5199\u3002" });
        return;
      }
      for (const item of items) {
        const rowEl = listEl.createDiv({ cls: "shining-pills-recent-modal__item" });
        const infoEl = rowEl.createDiv({ cls: "shining-pills-recent-modal__info" });
        const headerEl = infoEl.createDiv({ cls: "shining-pills-recent-modal__item-header" });
        headerEl.createDiv({
          cls: "shining-pills-recent-modal__title",
          text: item.record?.audioBaseName || item.file.basename
        });
        const metaEl = infoEl.createDiv({ cls: "shining-pills-recent-modal__meta" });
        appendMeta(metaEl, item.archiveDate ?? "\u672A\u77E5\u65E5\u671F");
        appendMeta(metaEl, new Date(item.file.stat.mtime).toLocaleString());
        if (item.record?.audioFileName) appendMeta(metaEl, item.record.audioFileName);
        infoEl.createDiv({ cls: "shining-pills-recent-modal__path", text: item.file.path });
        infoEl.createDiv({
          cls: "shining-pills-recent-modal__preview",
          text: summarizeTranscript(item.record?.transcript)
        });
        const openButton = rowEl.createEl("button", {
          cls: "mod-cta shining-pills-recent-modal__open",
          text: "\u6253\u5F00",
          attr: { type: "button" }
        });
        openButton.addEventListener("click", async () => {
          try {
            await this.options.onOpenFile(item.file);
            this.close();
          } catch (error) {
            new import_obsidian2.Notice(`Shining Pills\uFF1A\u6253\u5F00\u5F52\u6863\u5931\u8D25\uFF1A${getErrorMessage(error)}`, 6e3);
          }
        });
      }
    } catch (error) {
      listEl.empty();
      listEl.createDiv({
        cls: "shining-pills-recent-modal__empty",
        text: `\u8BFB\u53D6\u6700\u8FD1\u8F6C\u5199\u5931\u8D25\uFF1A${getErrorMessage(error)}`
      });
    }
  }
};
function appendMeta(container, value) {
  if (!value.trim()) return;
  container.createSpan({ cls: "shining-pills-recent-modal__chip", text: value });
}
function summarizeTranscript(transcript) {
  const normalized = (transcript ?? "").replace(/\s+/gu, " ").trim();
  if (!normalized) return "\uFF08\u6682\u65E0\u8F6C\u5199\u9884\u89C8\uFF09";
  return normalized.length > 120 ? `${normalized.slice(0, 120)}\u2026` : normalized;
}
function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

// ui/RecordingPanel.ts
var import_obsidian3 = require("obsidian");
var RecordingPanel = class extends import_obsidian3.Component {
  constructor(options) {
    super();
    this.startedAt = Date.now();
    this.state = "recording";
    this.canvasContext = null;
    this.stopButton = null;
    this.cancelButton = null;
    this.closeButtonEl = null;
    this.animationFrameId = null;
    this.accentColor = "#8b5cf6";
    this.recordColor = "#ef4444";
    this.isDragging = false;
    this.dragPointerId = null;
    this.dragOffsetX = 0;
    this.dragOffsetY = 0;
    this.options = options;
  }
  onload() {
    this.rootEl = document.body.createDiv({ cls: "shining-pills-recording-panel" });
    this.rootEl.setAttr("role", "dialog");
    this.rootEl.setAttr("aria-label", "Shining Pills recording panel");
    this.buildPanel();
    this.initializePosition();
    this.readThemeColors();
    this.startRendering();
    this.registerDomEvent(document, "keydown", (event) => {
      if (event.key !== "Escape" || this.state !== "recording") return;
      event.preventDefault();
      this.options.onCancelRecording();
    });
    this.registerDomEvent(window, "pointermove", (event) => this.onPointerMove(event));
    this.registerDomEvent(window, "pointerup", (event) => this.onPointerUp(event));
    this.registerDomEvent(window, "pointercancel", (event) => this.onPointerUp(event));
  }
  onunload() {
    this.stopDragging();
    this.stopRendering();
    this.rootEl?.remove();
  }
  beginStopping() {
    if (this.state === "stopping") return;
    this.state = "stopping";
    this.stopRendering();
    this.stopButton?.setDisabled(true).setButtonText("\u6B63\u5728\u505C\u6B62\u2026");
    this.cancelButton?.setDisabled(true);
    if (this.closeButtonEl) this.closeButtonEl.disabled = true;
  }
  buildPanel() {
    this.headerEl = this.rootEl.createDiv({ cls: "shining-pills-recording-panel__header" });
    const titleWrapEl = this.headerEl.createDiv({ cls: "shining-pills-recording-panel__title-wrap" });
    titleWrapEl.createSpan({ cls: "shining-pills-recording-panel__dot" });
    titleWrapEl.createEl("strong", { text: "Shining Pills", cls: "shining-pills-recording-panel__title" });
    this.registerDomEvent(this.headerEl, "pointerdown", (event) => this.onPointerDown(event));
    this.closeButtonEl = this.headerEl.createEl("button", {
      cls: "shining-pills-recording-panel__icon-button",
      attr: { "aria-label": "\u53D6\u6D88\u5F55\u97F3", type: "button" }
    });
    (0, import_obsidian3.setIcon)(this.closeButtonEl, "x");
    this.registerDomEvent(this.closeButtonEl, "click", () => {
      if (this.state !== "recording") return;
      this.options.onCancelRecording();
    });
    const bodyEl = this.rootEl.createDiv({ cls: "shining-pills-recording-panel__body" });
    const statusRowEl = bodyEl.createDiv({ cls: "shining-pills-recording-panel__status-row" });
    this.statusEl = statusRowEl.createDiv({
      text: "\u6B63\u5728\u5F55\u97F3\u2026",
      cls: "shining-pills-recording-panel__status"
    });
    this.levelEl = statusRowEl.createDiv({
      text: "\u7B49\u5F85\u58F0\u97F3 \xB7 0%",
      cls: "shining-pills-recording-panel__level"
    });
    this.timerEl = bodyEl.createDiv({
      text: "00:00",
      cls: "shining-pills-recording-panel__timer"
    });
    this.canvasEl = bodyEl.createEl("canvas", { cls: "shining-pills-recording-panel__waveform" });
    this.configureCanvas();
    const meterEl = bodyEl.createDiv({ cls: "shining-pills-recording-panel__meter" });
    this.meterFillEl = meterEl.createDiv({ cls: "shining-pills-recording-panel__meter-fill" });
    this.hintEl = bodyEl.createEl("p", {
      text: "\u505C\u6B62\u540E\u4F1A\u81EA\u52A8\u4FDD\u5B58\u97F3\u9891\uFF0C\u5E76\u8BF7\u6C42\u8F6C\u5199\u670D\u52A1\u3002",
      cls: "shining-pills-recording-panel__hint"
    });
    const actionEl = this.rootEl.createDiv({ cls: "shining-pills-recording-panel__actions" });
    this.stopButton = new import_obsidian3.ButtonComponent(actionEl).setButtonText("\u505C\u6B62\u5E76\u8F6C\u5199").setCta().onClick(async () => {
      if (this.state !== "recording") return;
      this.beginStopping();
      await this.options.onStopRecording();
    });
    this.cancelButton = new import_obsidian3.ButtonComponent(actionEl).setButtonText("\u53D6\u6D88").onClick(() => {
      if (this.state !== "recording") return;
      this.options.onCancelRecording();
    });
  }
  startRendering() {
    const render = () => {
      if (this.state !== "recording") return;
      const snapshot = this.options.getVisualizerSnapshot();
      this.timerEl?.setText(formatElapsed(Date.now() - this.startedAt));
      this.setMeterLevel(snapshot.level);
      this.updateLevelFeedback(snapshot.level);
      this.drawVisualizer(snapshot);
      this.animationFrameId = window.requestAnimationFrame(render);
    };
    render();
  }
  stopRendering() {
    if (this.animationFrameId === null) return;
    window.cancelAnimationFrame(this.animationFrameId);
    this.animationFrameId = null;
  }
  configureCanvas() {
    const width = 312;
    const height = 84;
    const ratio = window.devicePixelRatio || 1;
    this.canvasEl.width = width * ratio;
    this.canvasEl.height = height * ratio;
    this.canvasEl.style.width = `${width}px`;
    this.canvasEl.style.height = `${height}px`;
    this.canvasContext = this.canvasEl.getContext("2d");
    this.canvasContext?.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  readThemeColors() {
    const styles = getComputedStyle(document.body);
    this.accentColor = styles.getPropertyValue("--interactive-accent").trim() || this.accentColor;
    this.recordColor = styles.getPropertyValue("--color-red").trim() || this.recordColor;
  }
  setMeterLevel(level) {
    this.meterFillEl?.style.setProperty("width", `${Math.round(Math.min(1, Math.max(0, level)) * 100)}%`);
  }
  updateLevelFeedback(level) {
    const percentage = Math.round(Math.min(1, Math.max(0, level)) * 100);
    const label = percentage < 8 ? "\u7B49\u5F85\u58F0\u97F3" : percentage < 22 ? "\u8F93\u5165\u8F83\u4F4E" : percentage < 58 ? "\u8F93\u5165\u7A33\u5B9A" : "\u8F93\u5165\u5F88\u5F3A";
    this.levelEl?.setText(`${label} \xB7 ${percentage}%`);
  }
  drawVisualizer(snapshot) {
    const ctx = this.canvasContext;
    if (!ctx) return;
    const width = 312;
    const height = 84;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    fillRoundedRect(ctx, 0, 0, width, height, 12);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = this.accentColor;
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    ctx.restore();
    const bars = snapshot.waveform;
    const gap = 3;
    const barWidth = (width - gap * (bars.length - 1)) / bars.length;
    const center = (bars.length - 1) / 2;
    for (let index = 0; index < bars.length; index += 1) {
      const amplitude = Math.min(1, Math.max(0.05, bars[index] ?? 0));
      const distanceFromCenter = Math.abs(index - center) / Math.max(1, center);
      const focusBoost = 1 + (1 - distanceFromCenter) * 0.18;
      const barHeight = Math.max(8, Math.pow(amplitude, 0.88) * (height - 14) * focusBoost);
      const x = index * (barWidth + gap);
      const y = (height - barHeight) / 2;
      ctx.save();
      ctx.fillStyle = amplitude > 0.72 || index % 8 === 0 ? this.recordColor : this.accentColor;
      ctx.globalAlpha = 0.22 + amplitude * 0.72;
      fillRoundedRect(ctx, x, y, barWidth, barHeight, Math.min(4, barWidth / 2));
      ctx.restore();
    }
  }
  initializePosition() {
    const rect = this.rootEl.getBoundingClientRect();
    const centeredLeft = (window.innerWidth - rect.width) / 2;
    const centeredTop = (window.innerHeight - rect.height) / 2;
    this.setPanelPosition(centeredLeft, centeredTop);
  }
  onPointerDown(event) {
    if (event.button !== 0) return;
    if (event.target?.closest("button")) return;
    const rect = this.rootEl.getBoundingClientRect();
    this.isDragging = true;
    this.dragPointerId = event.pointerId;
    this.dragOffsetX = event.clientX - rect.left;
    this.dragOffsetY = event.clientY - rect.top;
    this.rootEl.addClass("is-dragging");
    this.headerEl.addClass("is-dragging");
    event.preventDefault();
  }
  onPointerMove(event) {
    if (!this.isDragging || this.dragPointerId !== event.pointerId) return;
    this.setPanelPosition(event.clientX - this.dragOffsetX, event.clientY - this.dragOffsetY);
  }
  onPointerUp(event) {
    if (!this.isDragging || this.dragPointerId !== event.pointerId) return;
    this.stopDragging();
  }
  stopDragging() {
    this.isDragging = false;
    this.dragPointerId = null;
    this.rootEl?.removeClass("is-dragging");
    this.headerEl?.removeClass("is-dragging");
  }
  setPanelPosition(left, top) {
    const margin = 12;
    const rect = this.rootEl.getBoundingClientRect();
    const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
    const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
    const clampedLeft = Math.min(Math.max(margin, left), maxLeft);
    const clampedTop = Math.min(Math.max(margin, top), maxTop);
    this.rootEl.style.left = `${clampedLeft}px`;
    this.rootEl.style.top = `${clampedTop}px`;
    this.rootEl.style.right = "auto";
    this.rootEl.style.bottom = "auto";
  }
};
function formatElapsed(milliseconds) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1e3));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds % 3600 / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
function fillRoundedRect(ctx, x, y, width, height, radius) {
  const safeRadius = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + safeRadius, y);
  ctx.arcTo(x + width, y, x + width, y + height, safeRadius);
  ctx.arcTo(x + width, y + height, x, y + height, safeRadius);
  ctx.arcTo(x, y + height, x, y, safeRadius);
  ctx.arcTo(x, y, x + width, y, safeRadius);
  ctx.closePath();
  ctx.fill();
}

// ui/shining-pills-card.ts
var import_obsidian4 = require("obsidian");
function renderShiningPillsCard(options) {
  const { el, record } = options;
  el.empty();
  const card = el.createDiv({ cls: "shining-pills-card" });
  const header = card.createDiv({ cls: "shining-pills-card__header" });
  const titleWrap = header.createDiv({ cls: "shining-pills-card__title-wrap" });
  const iconEl = titleWrap.createDiv({ cls: "shining-pills-card__icon" });
  (0, import_obsidian4.setIcon)(iconEl, "mic");
  titleWrap.createDiv({ cls: "shining-pills-card__title", text: "Shining Pills" });
  const actionButton = header.createEl("button", {
    cls: "shining-pills-card__button",
    text: options.canRetranscribe ? "\u91CD\u65B0\u8F6C\u5199" : "\u4E0D\u53EF\u8F6C\u5199",
    attr: { type: "button" }
  });
  actionButton.disabled = !options.canRetranscribe;
  if (options.canRetranscribe) {
    actionButton.addEventListener("click", async () => {
      const idleText = "\u91CD\u65B0\u8F6C\u5199";
      actionButton.disabled = true;
      actionButton.textContent = "\u8F6C\u5199\u4E2D\u2026";
      try {
        await options.onRetranscribe();
      } finally {
        actionButton.disabled = false;
        actionButton.textContent = idleText;
      }
    });
  }
  const meta = card.createDiv({ cls: "shining-pills-card__meta" });
  appendChip(meta, new Date(record.createdAt).toLocaleString());
  appendChip(meta, record.transcriptionProvider);
  appendChip(meta, record.transportMode.toUpperCase());
  if (record.language) appendChip(meta, record.language);
  appendChip(meta, record.audioFileName);
  if (options.audioResourcePath) {
    const audio = card.createEl("audio", {
      cls: "shining-pills-card__audio",
      attr: { controls: "controls", preload: "metadata" }
    });
    audio.src = options.audioResourcePath;
  }
  if (options.audioMissing) {
    card.createDiv({
      cls: "shining-pills-card__warning",
      text: `\u97F3\u9891\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A${record.audioPath}`
    });
  }
  const transcript = card.createEl("pre", { cls: "shining-pills-card__transcript" });
  transcript.setText(record.transcript.trim() || "\uFF08\u6682\u65E0\u8F6C\u5199\u5185\u5BB9\uFF09");
}
function appendChip(container, value) {
  if (!value.trim()) return;
  container.createSpan({ cls: "shining-pills-card__chip", text: value });
}

// utils/audio.ts
var VISUALIZER_BAR_COUNT = 32;
var VISUALIZER_IDLE_LEVEL = 0.035;
var FORMATS = [
  { mimeType: "audio/webm;codecs=opus", extension: "webm" },
  { mimeType: "audio/webm", extension: "webm" },
  { mimeType: "audio/mp4", extension: "m4a" }
];
async function startRecording(outputFormat) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u9EA6\u514B\u98CE\u5F55\u97F3\u3002");
  }
  if (typeof MediaRecorder === "undefined") {
    throw new Error("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301 MediaRecorder\u3002");
  }
  const wavExportSupported = Boolean(getAudioContextConstructor());
  if (outputFormat === "wav" && !wavExportSupported) {
    throw new Error("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u5BFC\u51FA WAV \u683C\u5F0F\u3002");
  }
  const format = pickFormat(outputFormat);
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const audioMonitor = createAudioMonitor(stream);
  const recorder = format.mimeType ? new MediaRecorder(stream, { mimeType: format.mimeType }) : new MediaRecorder(stream);
  const shouldExportWav = outputFormat === "wav" || outputFormat === "auto" && wavExportSupported;
  const chunks = [];
  recorder.addEventListener("dataavailable", (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  });
  recorder.start();
  return {
    mimeType: shouldExportWav ? "audio/wav" : recorder.mimeType || format.mimeType || getMimeTypeFromExtension(format.extension),
    extension: shouldExportWav ? "wav" : format.extension,
    getVisualizerSnapshot: () => audioMonitor.getSnapshot(),
    stop: () => new Promise((resolve, reject) => {
      recorder.addEventListener(
        "stop",
        async () => {
          try {
            const rawMimeType = recorder.mimeType || format.mimeType || getMimeTypeFromExtension(format.extension);
            const rawBlob = new Blob(chunks, { type: rawMimeType });
            const outputBlob = shouldExportWav ? await convertBlobToWav(rawBlob) : rawBlob;
            resolve(outputBlob);
          } catch (error) {
            reject(error instanceof Error ? error : new Error(String(error)));
          } finally {
            await audioMonitor.destroy();
            stopTracks(stream);
          }
        },
        { once: true }
      );
      recorder.addEventListener(
        "error",
        async (event) => {
          await audioMonitor.destroy();
          stopTracks(stream);
          reject(event.error ?? new Error("\u5F55\u97F3\u5931\u8D25\u3002"));
        },
        { once: true }
      );
      recorder.stop();
    }),
    cancel: () => {
      void audioMonitor.destroy();
      if (recorder.state !== "inactive") recorder.stop();
      stopTracks(stream);
    }
  };
}
async function blobToArrayBuffer(blob) {
  return await blob.arrayBuffer();
}
function buildAudioFilename(prefix, extension) {
  const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
  return `${prefix}-${stamp}.${extension}`;
}
function pickFormat(outputFormat) {
  if (outputFormat === "webm") {
    return pickFirstSupportedFormat(["webm"], "\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301 WebM \u5F55\u97F3\u3002");
  }
  if (outputFormat === "m4a") {
    return pickFirstSupportedFormat(["m4a"], "\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301 M4A / MP4 \u5F55\u97F3\u3002");
  }
  return pickFirstSupportedFormat(["webm", "m4a"], "\u5F53\u524D\u73AF\u5883\u6CA1\u6709\u53EF\u7528\u7684\u5F55\u97F3\u7F16\u7801\u683C\u5F0F\u3002");
}
function pickFirstSupportedFormat(extensions, unsupportedMessage) {
  for (const extension of extensions) {
    for (const format of FORMATS) {
      if (format.extension === extension && MediaRecorder.isTypeSupported(format.mimeType)) {
        return format;
      }
    }
  }
  throw new Error(unsupportedMessage);
}
function getMimeTypeFromExtension(extension) {
  return extension === "m4a" ? "audio/mp4" : "audio/webm";
}
function getAudioContextConstructor() {
  if (typeof AudioContext !== "undefined") return AudioContext;
  const browserWindow = window;
  return browserWindow.webkitAudioContext ?? null;
}
function createAudioMonitor(stream) {
  const AudioContextCtor = getAudioContextConstructor();
  if (!AudioContextCtor) {
    return {
      getSnapshot: () => ({ level: 0, waveform: new Array(VISUALIZER_BAR_COUNT).fill(VISUALIZER_IDLE_LEVEL) }),
      destroy: async () => void 0
    };
  }
  const audioContext = new AudioContextCtor();
  const source = audioContext.createMediaStreamSource(stream);
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.74;
  source.connect(analyser);
  void audioContext.resume().catch(() => void 0);
  const timeDomain = new Uint8Array(analyser.fftSize);
  const smoothedWaveform = new Array(VISUALIZER_BAR_COUNT).fill(VISUALIZER_IDLE_LEVEL);
  let smoothedLevel = 0;
  let destroyed = false;
  return {
    getSnapshot: () => {
      analyser.getByteTimeDomainData(timeDomain);
      let sumSquares = 0;
      const waveform = new Array(VISUALIZER_BAR_COUNT).fill(VISUALIZER_IDLE_LEVEL);
      const bucketSize = Math.max(1, Math.floor(timeDomain.length / waveform.length));
      for (let bucketIndex = 0; bucketIndex < waveform.length; bucketIndex += 1) {
        let peak = 0;
        for (let offset = 0; offset < bucketSize; offset += 1) {
          const sampleIndex = bucketIndex * bucketSize + offset;
          const normalized = ((timeDomain[sampleIndex] ?? 128) - 128) / 128;
          const amplitude = Math.abs(normalized);
          sumSquares += normalized * normalized;
          if (amplitude > peak) peak = amplitude;
        }
        waveform[bucketIndex] = peak;
      }
      const rms = Math.sqrt(sumSquares / timeDomain.length);
      const nextLevel = Math.min(1, rms * 3.1);
      smoothedLevel = Math.max(nextLevel, smoothedLevel * 0.78);
      for (let index = 0; index < waveform.length; index += 1) {
        const previous = smoothedWaveform[index] ?? VISUALIZER_IDLE_LEVEL;
        const next = Math.max(VISUALIZER_IDLE_LEVEL, Math.min(1, waveform[index] ?? 0));
        smoothedWaveform[index] = next > previous ? previous * 0.32 + next * 0.68 : previous * 0.82 + next * 0.18;
      }
      return {
        level: smoothedLevel,
        waveform: [...smoothedWaveform]
      };
    },
    destroy: async () => {
      if (destroyed) return;
      destroyed = true;
      source.disconnect();
      analyser.disconnect();
      await audioContext.close().catch(() => void 0);
    }
  };
}
async function convertBlobToWav(blob) {
  const AudioContextCtor = getAudioContextConstructor();
  if (!AudioContextCtor) throw new Error("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u97F3\u9891\u8F6C\u7801\u3002");
  const audioContext = new AudioContextCtor();
  try {
    const encoded = await blob.arrayBuffer();
    const decoded = await audioContext.decodeAudioData(encoded.slice(0));
    return new Blob([encodeWav(decoded)], { type: "audio/wav" });
  } finally {
    await audioContext.close();
  }
}
function encodeWav(audioBuffer) {
  const channels = Array.from({ length: audioBuffer.numberOfChannels }, (_, index) => audioBuffer.getChannelData(index));
  const bytesPerSample = 2;
  const dataSize = audioBuffer.length * audioBuffer.numberOfChannels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  writeAscii(view, 0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, "WAVE");
  writeAscii(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, audioBuffer.numberOfChannels, true);
  view.setUint32(24, audioBuffer.sampleRate, true);
  view.setUint32(28, audioBuffer.sampleRate * audioBuffer.numberOfChannels * bytesPerSample, true);
  view.setUint16(32, audioBuffer.numberOfChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeAscii(view, 36, "data");
  view.setUint32(40, dataSize, true);
  let offset = 44;
  for (let sampleIndex = 0; sampleIndex < audioBuffer.length; sampleIndex += 1) {
    for (const channel of channels) {
      const sample = Math.max(-1, Math.min(1, channel[sampleIndex] ?? 0));
      view.setInt16(offset, sample < 0 ? sample * 32768 : sample * 32767, true);
      offset += bytesPerSample;
    }
  }
  return buffer;
}
function writeAscii(view, offset, value) {
  for (let index = 0; index < value.length; index += 1) {
    view.setUint8(offset + index, value.charCodeAt(index));
  }
}
function stopTracks(stream) {
  stream.getTracks().forEach((track) => track.stop());
}

// utils/archive.ts
function getShiningPillsArchiveRoot(audioFolder) {
  return normalizeVaultPath(`${audioFolder}/transcription`);
}
function getShiningPillsArchiveFolderPath(audioPath, createdAt) {
  const audioFolder = getParentFolderPath(audioPath);
  return normalizeVaultPath(`${audioFolder}/transcription/${getArchiveDateFolder(createdAt)}`);
}
function getShiningPillsArchiveNotePath(record) {
  const archiveFolder = getShiningPillsArchiveFolderPath(record.audioPath, record.createdAt);
  const fileBaseName = record.audioBaseName.trim().length > 0 ? record.audioBaseName : record.id;
  return normalizeVaultPath(`${archiveFolder}/${fileBaseName}.md`);
}
function listRecentShiningPillsArchiveFiles(files, audioFolder, limit) {
  const archiveRoot = `${getShiningPillsArchiveRoot(audioFolder)}/`;
  const normalizedLimit = Number.isFinite(limit) ? Math.max(1, Math.floor(limit)) : 8;
  return [...files].filter((file) => file.path.startsWith(archiveRoot) && file.path.toLowerCase().endsWith(".md")).sort((left, right) => right.stat.mtime - left.stat.mtime).slice(0, normalizedLimit);
}
function getArchiveDateFromPath(path, audioFolder) {
  const archiveRoot = `${getShiningPillsArchiveRoot(audioFolder)}/`;
  if (!path.startsWith(archiveRoot)) return null;
  const relativePath = path.slice(archiveRoot.length);
  const [dateFolder] = relativePath.split("/");
  return dateFolder?.trim().length ? dateFolder : null;
}
function getParentFolderPath(path) {
  const normalizedPath = normalizeVaultPath(path);
  const lastSlash = normalizedPath.lastIndexOf("/");
  return lastSlash >= 0 ? normalizedPath.slice(0, lastSlash) : "";
}
function normalizeVaultPath(path) {
  return path.replace(/\\/gu, "/").replace(/\/+/gu, "/").replace(/(^|\/)\.\//gu, "$1").replace(/\/$/u, "");
}
function getArchiveDateFolder(createdAt) {
  const isoDateMatch = createdAt.match(/^(\d{4}-\d{2}-\d{2})/u);
  if (isoDateMatch) return isoDateMatch[1];
  const parsed = new Date(createdAt);
  return Number.isNaN(parsed.getTime()) ? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) : parsed.toISOString().slice(0, 10);
}

// utils/transcribe.ts
var import_obsidian5 = require("obsidian");
var HttpTranscriptionProvider = class {
  constructor(serviceUrl) {
    this.serviceUrl = serviceUrl;
    this.id = "http-local-service";
  }
  async transcribe(input) {
    const transportMode = resolveEffectiveTranscriptionTransportMode(input.configuredMode, {
      isDesktopApp: input.isDesktopApp,
      hasDesktopAbsolutePath: Boolean(input.desktopAudioPath),
      preferPathForLocalService: input.preferPathForLocalService
    });
    if (transportMode === "path" && !input.desktopAudioPath) {
      throw new Error("\u5F53\u524D\u8F6C\u5199\u8BF7\u6C42\u6A21\u5F0F\u4E3A\u201C\u53D1\u9001\u6587\u4EF6\u8DEF\u5F84\u201D\uFF0C\u4F46\u5F53\u524D vault \u4E0D\u662F\u684C\u9762\u6587\u4EF6\u7CFB\u7EDF\u76EE\u5F55\u3002\u8BF7\u6539\u7528\u201C\u4E0A\u4F20\u97F3\u9891\u201D\u6216\u201C\u81EA\u52A8\u9009\u62E9\u201D\u3002");
    }
    const payload = transportMode === "path" ? {
      mode: "path",
      audioPath: input.desktopAudioPath,
      audioFileName: input.audioFileName,
      mimeType: input.mimeType,
      vaultName: input.vaultName
    } : {
      mode: "upload",
      audioData: input.audioData,
      audioFileName: input.audioFileName,
      mimeType: input.mimeType,
      vaultName: input.vaultName
    };
    const response = payload.mode === "upload" ? await requestBinaryTranscription(this.serviceUrl, payload) : await requestPathTranscription(this.serviceUrl, payload);
    const data = getRawTranscriptionResponse(response);
    if (response.status >= 400) {
      const fallbackMessage = payload.mode === "upload" ? `\u8F6C\u5199\u670D\u52A1\u8FD4\u56DE ${response.status}\u3002\u5F53\u524D\u540E\u7AEF\u53EF\u80FD\u5C1A\u672A\u652F\u6301\u97F3\u9891\u4E0A\u4F20\u6A21\u5F0F\u3002` : `\u8F6C\u5199\u670D\u52A1\u8FD4\u56DE ${response.status}`;
      throw new Error(data?.error ?? fallbackMessage);
    }
    if (!data?.text?.trim()) {
      throw new Error("\u8F6C\u5199\u670D\u52A1\u672A\u8FD4\u56DE text \u5B57\u6BB5\u3002");
    }
    return {
      text: data.text.trim(),
      language: data.language,
      providerId: this.id,
      transportMode
    };
  }
  async probe() {
    const url = this.serviceUrl.trim();
    if (!url) return false;
    try {
      const response = await (0, import_obsidian5.requestUrl)({ url, method: "GET", throw: false });
      return response.status < 500;
    } catch {
      return false;
    }
  }
};
function createTranscriptionProvider(serviceUrl) {
  return new HttpTranscriptionProvider(serviceUrl);
}
async function transcribeAudio(serviceUrl, input) {
  return await createTranscriptionProvider(serviceUrl).transcribe(input);
}
async function probeTranscriptionService(serviceUrl) {
  return await createTranscriptionProvider(serviceUrl).probe();
}
function resolveEffectiveTranscriptionTransportMode(configuredMode, options) {
  if (configuredMode === "path") return "path";
  if (configuredMode === "upload") return "upload";
  return options.isDesktopApp && options.hasDesktopAbsolutePath && options.preferPathForLocalService ? "path" : "upload";
}
async function requestPathTranscription(serviceUrl, payload) {
  return await (0, import_obsidian5.requestUrl)({
    url: serviceUrl,
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      audioPath: payload.audioPath,
      audioFileName: payload.audioFileName,
      mimeType: payload.mimeType,
      vaultName: payload.vaultName
    }),
    throw: false
  });
}
async function requestBinaryTranscription(serviceUrl, payload) {
  const url = new URL(serviceUrl);
  url.searchParams.set("mode", "upload");
  url.searchParams.set("audioFileName", payload.audioFileName);
  url.searchParams.set("mimeType", payload.mimeType);
  url.searchParams.set("vaultName", payload.vaultName);
  return await (0, import_obsidian5.requestUrl)({
    url: url.toString(),
    method: "POST",
    headers: {
      "Content-Type": payload.mimeType || "application/octet-stream",
      "X-Voice-Note-Transport": "binary"
    },
    body: payload.audioData,
    throw: false
  });
}
function getRawTranscriptionResponse(response) {
  if (response.json && typeof response.json === "object") {
    return response.json;
  }
  if (response.text?.trim()) {
    try {
      return JSON.parse(response.text);
    } catch {
      return { error: response.text.trim() };
    }
  }
  return {};
}

// utils/shining-pills.ts
var SHINING_PILLS_CODE_BLOCK_LANGUAGE = "shining-pills";
function createShiningPillsRecord(options) {
  const createdAt = options.createdAt ?? /* @__PURE__ */ new Date();
  const audioFileName = options.audioPath.split("/").pop() ?? options.audioPath;
  const audioBaseName = audioFileName.replace(/\.[^./]+$/u, "");
  return {
    type: "shining-pills",
    version: 1,
    id: buildShiningPillsId(audioBaseName, createdAt),
    createdAt: createdAt.toISOString(),
    audioPath: options.audioPath,
    audioFileName,
    audioBaseName,
    mimeType: options.mimeType,
    vaultName: options.vaultName,
    transcript: options.transcription.text.trim(),
    language: options.transcription.language,
    transcriptionProvider: options.transcription.providerId,
    transportMode: options.transcription.transportMode
  };
}
function formatShiningPillsOutput(record) {
  return `${serializeShiningPillsBlock(record)}

`;
}
function serializeShiningPillsBlock(record) {
  return `\`\`\`${SHINING_PILLS_CODE_BLOCK_LANGUAGE}
${JSON.stringify(record, null, 2)}
\`\`\``;
}
function parseShiningPillsRecord(source) {
  let parsed;
  try {
    parsed = JSON.parse(source);
  } catch {
    throw new Error("shining-pills \u6570\u636E\u5757\u4E0D\u662F\u5408\u6CD5\u7684 JSON\u3002");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("shining-pills \u6570\u636E\u5757\u7F3A\u5C11\u5BF9\u8C61\u7ED3\u6784\u3002");
  }
  const record = parsed;
  const audioPath = typeof record.audioPath === "string" ? record.audioPath : "";
  const audioFileName = typeof record.audioFileName === "string" && record.audioFileName.trim().length > 0 ? record.audioFileName : audioPath.split("/").pop() ?? audioPath;
  const audioBaseName = typeof record.audioBaseName === "string" && record.audioBaseName.trim().length > 0 ? record.audioBaseName : audioFileName.replace(/\.[^./]+$/u, "");
  if (record.type !== "shining-pills") {
    throw new Error("\u5F53\u524D\u4EE3\u7801\u5757\u4E0D\u662F shining-pills \u7ED3\u6784\u5316\u6570\u636E\u3002");
  }
  if (record.version !== 1) {
    throw new Error(`\u6682\u4E0D\u652F\u6301 shining-pills v${String(record.version ?? "unknown")}\u3002`);
  }
  if (!audioPath) {
    throw new Error("shining-pills \u6570\u636E\u5757\u7F3A\u5C11 audioPath\u3002");
  }
  return {
    type: "shining-pills",
    version: 1,
    id: typeof record.id === "string" && record.id.trim().length > 0 ? record.id : buildShiningPillsId(audioBaseName, /* @__PURE__ */ new Date()),
    createdAt: typeof record.createdAt === "string" && record.createdAt.trim().length > 0 ? record.createdAt : (/* @__PURE__ */ new Date()).toISOString(),
    audioPath,
    audioFileName,
    audioBaseName,
    mimeType: typeof record.mimeType === "string" && record.mimeType.trim().length > 0 ? record.mimeType : guessMimeTypeFromAudioPath(audioPath),
    vaultName: typeof record.vaultName === "string" ? record.vaultName : "",
    transcript: typeof record.transcript === "string" ? record.transcript : "",
    language: typeof record.language === "string" && record.language.trim().length > 0 ? record.language : void 0,
    transcriptionProvider: typeof record.transcriptionProvider === "string" && record.transcriptionProvider.trim().length > 0 ? record.transcriptionProvider : "unknown",
    transportMode: record.transportMode === "path" || record.transportMode === "upload" ? record.transportMode : "upload"
  };
}
function updateShiningPillsRecord(record, transcription) {
  return {
    ...record,
    transcript: transcription.text.trim(),
    language: transcription.language,
    transcriptionProvider: transcription.providerId,
    transportMode: transcription.transportMode
  };
}
function findShiningPillsCodeBlockAtLine(lines, lineNumber) {
  for (const block of iterateShiningPillsCodeBlocks(lines)) {
    if (lineNumber >= block.blockStartLine && lineNumber <= block.blockEndLine) return block;
  }
  return null;
}
function findFirstShiningPillsRecordInMarkdown(content) {
  const lines = content.split("\n");
  for (const block of iterateShiningPillsCodeBlocks(lines)) {
    return block.record;
  }
  return null;
}
function findShiningPillsCodeBlockById(lines, recordId) {
  for (const block of iterateShiningPillsCodeBlocks(lines)) {
    if (block.record.id === recordId) return block;
  }
  return null;
}
function replaceShiningPillsEntryInMarkdown(content, recordId, replacement) {
  const lines = content.split("\n");
  const block = findShiningPillsCodeBlockById(lines, recordId);
  if (!block) return { content, replaced: false };
  const range = findShiningPillsEntryRange(block.blockStartLine, block.blockEndLine, lines);
  const replacementLines = replacement.split("\n");
  return {
    content: [
      ...lines.slice(0, range.startLine),
      ...replacementLines,
      ...lines.slice(range.endLineExclusive)
    ].join("\n"),
    replaced: true
  };
}
function buildShiningPillsId(audioBaseName, createdAt) {
  const slug = audioBaseName.toLowerCase().replace(/[^a-z0-9]+/gu, "-").replace(/^-+|-+$/gu, "");
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${slug || "shining-pills"}-${createdAt.getTime().toString(36)}-${randomPart}`;
}
function* iterateShiningPillsCodeBlocks(lines) {
  for (let line = 0; line < lines.length; line += 1) {
    if (!isShiningPillsFenceStart(lines[line])) continue;
    let blockEndLine = -1;
    for (let cursor = line + 1; cursor < lines.length; cursor += 1) {
      if (isCodeFenceEnd(lines[cursor])) {
        blockEndLine = cursor;
        break;
      }
    }
    if (blockEndLine === -1) return;
    try {
      yield {
        record: parseShiningPillsRecord(lines.slice(line + 1, blockEndLine).join("\n")),
        blockStartLine: line,
        blockEndLine
      };
    } catch {
    }
    line = blockEndLine;
  }
}
function findShiningPillsEntryRange(blockStartLine, blockEndLine, lines) {
  return {
    startLine: blockStartLine,
    endLineExclusive: consumeTrailingBlankLines(lines, blockEndLine + 1)
  };
}
function isShiningPillsFenceStart(line) {
  return /^```shining-pills\s*$/u.test(line?.trim() ?? "");
}
function isCodeFenceEnd(line) {
  return /^```\s*$/u.test(line?.trim() ?? "");
}
function isBlankLine(line) {
  return !line || line.trim().length === 0;
}
function consumeTrailingBlankLines(lines, startLine) {
  let cursor = startLine;
  while (cursor < lines.length && isBlankLine(lines[cursor])) cursor += 1;
  return cursor;
}
function guessMimeTypeFromAudioPath(audioPath) {
  const extension = audioPath.split(".").pop()?.toLowerCase();
  switch (extension) {
    case "wav":
      return "audio/wav";
    case "m4a":
    case "mp4":
      return "audio/mp4";
    case "webm":
      return "audio/webm";
    case "mp3":
      return "audio/mpeg";
    default:
      return "application/octet-stream";
  }
}

// main.ts
var BACKEND_STATUS_POLL_MS = 5e3;
var RECENT_TRANSCRIPTIONS_LIMIT = 8;
var SERVICE_STOP_TIMEOUT_MS = 15e3;
var ShiningPillsPlugin = class extends import_obsidian6.Plugin {
  constructor() {
    super(...arguments);
    this.recording = null;
    this.recordingPanel = null;
    this.statusBarEl = null;
    this.serviceStartupPromise = null;
    this.serviceStartupNotice = null;
    this.transcriptionNotice = null;
    this.backendState = "unknown";
    this.backendStateError = null;
    this.transcriptionInProgress = false;
    this.backendRefreshPromise = null;
  }
  async onload() {
    await this.loadSettings();
    this.statusBarEl = this.addStatusBarItem();
    this.statusBarEl.addClass("shining-pills-status-bar");
    this.statusBarEl.addClass("is-clickable");
    this.statusBarEl.tabIndex = 0;
    this.statusBarEl.setAttr("role", "button");
    this.registerDomEvent(this.statusBarEl, "click", () => {
      void this.toggleBackendServiceFromStatusBar();
    });
    this.registerDomEvent(this.statusBarEl, "keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      void this.toggleBackendServiceFromStatusBar();
    });
    this.refreshStatus();
    this.scheduleBackendStateRefresh();
    this.registerInterval(window.setInterval(() => this.scheduleBackendStateRefresh(), BACKEND_STATUS_POLL_MS));
    this.addRibbonIcon("mic", "Start or stop Shining Pills recording", async () => {
      await this.toggleRecording();
    });
    this.addCommand({
      id: "toggle-shining-pills-recording",
      name: "Start or stop Shining Pills recording",
      callback: async () => await this.toggleRecording()
    });
    this.addCommand({
      id: "open-recent-shining-pills-transcriptions",
      name: "Open recent Shining Pills transcriptions",
      callback: () => this.openRecentTranscriptionsModal()
    });
    this.addCommand({
      id: "retranscribe-current-shining-pills-entry",
      name: "Retranscribe current Shining Pills entry",
      editorCheckCallback: (checking, editor) => {
        const block = findShiningPillsCodeBlockAtLine(getEditorLines(editor), editor.getCursor().line);
        if (!block) return false;
        if (!checking) {
          const activeFile = this.app.workspace.getActiveFile();
          if (!(activeFile instanceof import_obsidian6.TFile)) {
            new import_obsidian6.Notice("Shining Pills\uFF1A\u672A\u627E\u5230\u5F53\u524D\u7B14\u8BB0\u6587\u4EF6\u3002", 6e3);
            return true;
          }
          void this.retranscribeShiningPillsInFile(activeFile, block.record);
        }
        return true;
      }
    });
    this.registerMarkdownCodeBlockProcessor("shining-pills", async (source, el, ctx) => {
      await this.renderShiningPillsCodeBlock(source, el, ctx);
    });
    this.addSettingTab(new ShiningPillsSettingTab(this));
  }
  onunload() {
    this.recording?.cancel();
    this.closeRecordingPanel();
    this.hidePersistentNotice(this.serviceStartupNotice);
    this.hidePersistentNotice(this.transcriptionNotice);
  }
  async loadSettings() {
    this.settings = normalizeShiningPillsSettings(await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  openRecentTranscriptionsModal() {
    new RecentTranscriptionsModal(this.app, {
      loadItems: async () => await this.getRecentTranscriptions(),
      onOpenFile: async (file) => await this.app.workspace.getLeaf(true).openFile(file)
    }).open();
  }
  async getRecentTranscriptions(limit = RECENT_TRANSCRIPTIONS_LIMIT) {
    const archiveFiles = listRecentShiningPillsArchiveFiles(this.app.vault.getMarkdownFiles(), this.settings.audioFolder, limit);
    return await Promise.all(archiveFiles.map(async (file) => {
      const content = await this.app.vault.cachedRead(file).catch(() => "");
      return {
        file,
        archiveDate: getArchiveDateFromPath(file.path, this.settings.audioFolder),
        record: content ? findFirstShiningPillsRecordInMarkdown(content) : null
      };
    }));
  }
  async toggleRecording() {
    if (this.recording) await this.stopAndProcessRecording();
    else await this.beginRecording();
  }
  async beginRecording() {
    this.maybeAutoStartServiceInBackground();
    try {
      this.recording = await startRecording(this.settings.recordingFormat);
      this.refreshStatus();
      this.openRecordingPanel();
    } catch (error) {
      new import_obsidian6.Notice(`Shining Pills\uFF1A\u65E0\u6CD5\u5F00\u59CB\u5F55\u97F3\uFF1A${getErrorMessage2(error)}`);
    }
  }
  async stopAndProcessRecording() {
    const session = this.recording;
    if (!session) return;
    this.recording = null;
    this.transcriptionInProgress = true;
    this.refreshStatus();
    this.closeRecordingPanel();
    this.showTranscriptionProgressNotice("Shining Pills\uFF1A\u6B63\u5728\u8F6C\u5F55\u2026");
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
        isDesktopApp: import_obsidian6.Platform.isDesktopApp,
        preferPathForLocalService: canControlLocalService(this.settings.serviceUrl)
      });
      const shiningPills = createShiningPillsRecord({
        audioPath: audioFile.path,
        mimeType: session.mimeType,
        vaultName: this.app.vault.getName(),
        transcription: result
      });
      const output = formatShiningPillsOutput(shiningPills);
      const archiveFile = await this.writeTranscript(shiningPills, output);
      this.finishTranscriptionNotice("Shining Pills\uFF1A\u8F6C\u5199\u5B8C\u6210\u3002", archiveFile);
    } catch (error) {
      this.failTranscriptionNotice(`Shining Pills\uFF1A\u8F6C\u5199\u5931\u8D25\uFF1A${getErrorMessage2(error)}`);
    }
  }
  cancelRecording() {
    const session = this.recording;
    this.recording = null;
    session?.cancel();
    this.refreshStatus();
    this.closeRecordingPanel();
    new import_obsidian6.Notice("Shining Pills\uFF1A\u5DF2\u53D6\u6D88\u5F55\u97F3\u3002");
  }
  async saveAudioFile(audioData, extension) {
    await ensureFolder(this.app, this.settings.audioFolder);
    const fileName = buildAudioFilename(this.settings.filePrefix, extension);
    const filePath = (0, import_obsidian6.normalizePath)(`${this.settings.audioFolder}/${fileName}`);
    return await this.app.vault.createBinary(filePath, audioData);
  }
  resolveDesktopPath(vaultPath) {
    const adapter = this.app.vault.adapter;
    return adapter instanceof import_obsidian6.FileSystemAdapter ? `${adapter.getBasePath()}/${vaultPath}` : null;
  }
  async writeTranscript(record, output) {
    const archiveFile = await this.writeTranscriptArchive(record, output);
    const view = this.app.workspace.getActiveViewOfType(import_obsidian6.MarkdownView);
    if (!view) {
      await this.app.workspace.getLeaf(true).openFile(archiveFile);
      return archiveFile;
    }
    view.editor.replaceRange(output, view.editor.getCursor());
    view.editor.focus();
    return archiveFile;
  }
  async writeTranscriptArchive(record, output) {
    const archivePath = getShiningPillsArchiveNotePath(record);
    await ensureFolder(this.app, getShiningPillsArchiveFolderPath(record.audioPath, record.createdAt));
    const existing = this.app.vault.getAbstractFileByPath(archivePath);
    if (existing instanceof import_obsidian6.TFile) {
      await this.app.vault.modify(existing, output);
      return existing;
    }
    if (existing) {
      throw new Error(`\u8F6C\u5199\u5F52\u6863\u8DEF\u5F84\u5DF2\u88AB\u540C\u540D\u6587\u4EF6\u5939\u5360\u7528\uFF1A${archivePath}`);
    }
    return await this.app.vault.create(archivePath, output);
  }
  async renderShiningPillsCodeBlock(source, el, ctx) {
    try {
      const record = parseShiningPillsRecord(source);
      const audioFile = this.app.vault.getAbstractFileByPath(record.audioPath);
      const noteFile = this.app.vault.getAbstractFileByPath(ctx.sourcePath);
      renderShiningPillsCard({
        el,
        record,
        audioResourcePath: audioFile instanceof import_obsidian6.TFile ? this.app.vault.getResourcePath(audioFile) : null,
        audioMissing: !(audioFile instanceof import_obsidian6.TFile),
        canRetranscribe: noteFile instanceof import_obsidian6.TFile && audioFile instanceof import_obsidian6.TFile,
        onRetranscribe: async () => {
          if (!(noteFile instanceof import_obsidian6.TFile)) {
            new import_obsidian6.Notice("Shining Pills\uFF1A\u672A\u627E\u5230\u5F53\u524D\u7B14\u8BB0\u6587\u4EF6\u3002", 6e3);
            return;
          }
          await this.retranscribeShiningPillsInFile(noteFile, record);
        }
      });
    } catch (error) {
      el.empty();
      el.createDiv({
        cls: "shining-pills-card shining-pills-card--error",
        text: `Shining Pills \u6E32\u67D3\u5931\u8D25\uFF1A${getErrorMessage2(error)}`
      });
    }
  }
  async retranscribeShiningPillsInFile(noteFile, record) {
    if (this.recording || this.transcriptionInProgress) {
      new import_obsidian6.Notice("Shining Pills\uFF1A\u5F55\u97F3\u6216\u8F6C\u5199\u8FDB\u884C\u4E2D\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002", 6e3);
      return;
    }
    this.transcriptionInProgress = true;
    this.refreshStatus();
    this.showTranscriptionProgressNotice("Shining Pills\uFF1A\u6B63\u5728\u91CD\u65B0\u8F6C\u5199\u2026");
    try {
      const updatedRecord = await this.retranscribeShiningPillsRecord(record);
      const output = formatShiningPillsOutput(updatedRecord);
      const archiveFile = await this.writeTranscriptArchive(updatedRecord, output);
      let replaced = false;
      await this.app.vault.process(noteFile, (content) => {
        const result = replaceShiningPillsEntryInMarkdown(
          content,
          record.id,
          output
        );
        replaced = result.replaced;
        return result.content;
      });
      if (!replaced) {
        throw new Error("\u672A\u80FD\u5728\u5F53\u524D\u7B14\u8BB0\u4E2D\u5B9A\u4F4D\u5BF9\u5E94\u7684 shining-pills \u6570\u636E\u5757\u3002");
      }
      this.finishTranscriptionNotice("Shining Pills\uFF1A\u91CD\u65B0\u8F6C\u5199\u5B8C\u6210\u3002", archiveFile);
    } catch (error) {
      this.failTranscriptionNotice(`Shining Pills\uFF1A\u91CD\u65B0\u8F6C\u5199\u5931\u8D25\uFF1A${getErrorMessage2(error)}`);
    }
  }
  async retranscribeShiningPillsRecord(record) {
    const audioFile = this.app.vault.getAbstractFileByPath(record.audioPath);
    if (!(audioFile instanceof import_obsidian6.TFile)) {
      throw new Error(`\u627E\u4E0D\u5230\u97F3\u9891\u6587\u4EF6\uFF1A${record.audioPath}`);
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
      isDesktopApp: import_obsidian6.Platform.isDesktopApp,
      preferPathForLocalService: canControlLocalService(this.settings.serviceUrl)
    });
    return updateShiningPillsRecord(record, result);
  }
  refreshStatus() {
    if (!this.statusBarEl) return;
    const primaryLabel = this.recording ? "\u{1F399}\uFE0F Recording" : this.transcriptionInProgress ? "\u{1F4DD} Transcribing" : "\u{1F399}\uFE0F Shining Pills";
    this.statusBarEl.setText(`${primaryLabel} \xB7 ${getBackendStatusLabel(this.backendState)}`);
    const tooltip = getBackendStatusTooltip(this.backendState, this.backendStateError, {
      isDesktopApp: import_obsidian6.Platform.isDesktopApp,
      canControlLocalService: canControlLocalService(this.settings.serviceUrl),
      autoStartService: this.settings.autoStartService
    });
    this.statusBarEl.setAttr("aria-label", tooltip);
    this.statusBarEl.setAttr("title", tooltip);
    this.statusBarEl.toggleClass("is-recording", Boolean(this.recording));
    this.statusBarEl.toggleClass("is-backend-ready", this.backendState === "ready");
    this.statusBarEl.toggleClass("is-backend-busy", this.backendState === "starting" || this.backendState === "stopping" || this.transcriptionInProgress);
    this.statusBarEl.toggleClass("is-backend-error", this.backendState === "error");
  }
  scheduleBackendStateRefresh() {
    if (this.backendRefreshPromise) return;
    this.backendRefreshPromise = this.refreshBackendState().finally(() => {
      this.backendRefreshPromise = null;
    });
  }
  async refreshBackendState() {
    if (this.backendState === "starting" || this.backendState === "stopping") return;
    this.setBackendState(await isTranscriptionServiceReachable(this.settings.serviceUrl) ? "ready" : "stopped");
  }
  setBackendState(state, errorMessage = null) {
    this.backendState = state;
    this.backendStateError = errorMessage;
    this.refreshStatus();
  }
  async toggleBackendServiceFromStatusBar() {
    if (this.recording || this.transcriptionInProgress) {
      new import_obsidian6.Notice("Shining Pills\uFF1A\u5F55\u97F3\u6216\u8F6C\u5F55\u8FDB\u884C\u4E2D\uFF0C\u6682\u65F6\u4E0D\u80FD\u5207\u6362\u540E\u7AEF\u670D\u52A1\u3002", 5e3);
      return;
    }
    if (!import_obsidian6.Platform.isDesktopApp) {
      this.scheduleBackendStateRefresh();
      new import_obsidian6.Notice("Shining Pills\uFF1A\u624B\u673A\u7AEF\u53EA\u80FD\u8FDE\u63A5\u53EF\u8BBF\u95EE\u7684\u8F6C\u5199\u670D\u52A1\uFF0C\u4E0D\u80FD\u76F4\u63A5\u542F\u52A8\u6216\u505C\u6B62\u672C\u5730 Python \u670D\u52A1\u3002", 8e3);
      return;
    }
    if (this.backendState === "starting" || this.backendState === "stopping") {
      new import_obsidian6.Notice("Shining Pills\uFF1A\u540E\u7AEF\u670D\u52A1\u72B6\u6001\u5207\u6362\u4E2D\uFF0C\u8BF7\u7A0D\u5019\u3002", 5e3);
      return;
    }
    if (await isTranscriptionServiceReachable(this.settings.serviceUrl)) {
      await this.stopTranscriptionService();
      return;
    }
    if (!this.settings.autoStartService) {
      new import_obsidian6.Notice("Shining Pills\uFF1A\u8BF7\u5148\u5728\u8BBE\u7F6E\u4E2D\u5F00\u542F\u201C\u81EA\u52A8\u542F\u52A8\u672C\u5730 Python \u670D\u52A1\u201D\u3002", 8e3);
      return;
    }
    if (!import_obsidian6.Platform.isDesktopApp) {
      new import_obsidian6.Notice("Shining Pills\uFF1A\u81EA\u52A8\u542F\u52A8\u672C\u5730\u670D\u52A1\u4EC5\u652F\u6301\u684C\u9762\u7248 Obsidian\u3002", 8e3);
      return;
    }
    if (!this.settings.serviceLaunchCommand.trim()) {
      new import_obsidian6.Notice("Shining Pills\uFF1A\u8BF7\u5148\u5728\u8BBE\u7F6E\u4E2D\u586B\u5199\u201C\u670D\u52A1\u542F\u52A8\u547D\u4EE4\u201D\u3002", 8e3);
      return;
    }
    await this.ensureTranscriptionServiceReady().catch(() => void 0);
  }
  maybeAutoStartServiceInBackground() {
    if (!this.settings.autoStartService || !import_obsidian6.Platform.isDesktopApp) return;
    void this.ensureTranscriptionServiceReady().catch(() => void 0);
  }
  async ensureTranscriptionServiceReady() {
    if (await isTranscriptionServiceReachable(this.settings.serviceUrl)) {
      this.setBackendState("ready");
      return;
    }
    if (!import_obsidian6.Platform.isDesktopApp) {
      throw new Error("\u65E0\u6CD5\u8FDE\u63A5\u8F6C\u5199\u670D\u52A1\u3002\u624B\u673A\u7AEF\u4E0D\u80FD\u81EA\u52A8\u542F\u52A8\u672C\u5730 Python \u670D\u52A1\uFF0C\u8BF7\u786E\u8BA4\u201C\u672C\u5730\u8F6C\u5199\u670D\u52A1\u5730\u5740\u201D\u53EF\u4ECE\u5F53\u524D\u8BBE\u5907\u8BBF\u95EE\u3002");
    }
    if (!this.settings.autoStartService) {
      throw new Error("\u65E0\u6CD5\u8FDE\u63A5\u8F6C\u5199\u670D\u52A1\u3002\u8BF7\u786E\u8BA4\u670D\u52A1\u5730\u5740\u53EF\u8BBF\u95EE\uFF1B\u5982\u679C\u4F60\u5728\u684C\u9762\u7AEF\u4F7F\u7528\u672C\u5730\u540E\u7AEF\uFF0C\u4E5F\u53EF\u4EE5\u5728\u8BBE\u7F6E\u4E2D\u5F00\u542F\u201C\u81EA\u52A8\u542F\u52A8\u672C\u5730 Python \u670D\u52A1\u201D\u3002");
    }
    if (!this.settings.serviceLaunchCommand.trim()) {
      throw new Error("\u5DF2\u5F00\u542F\u81EA\u52A8\u542F\u52A8\uFF0C\u4F46\u201C\u670D\u52A1\u542F\u52A8\u547D\u4EE4\u201D\u4E3A\u7A7A\u3002");
    }
    if (!this.serviceStartupPromise) {
      this.serviceStartupPromise = this.startTranscriptionService();
      void this.serviceStartupPromise.finally(() => {
        this.serviceStartupPromise = null;
      });
    }
    await this.serviceStartupPromise;
  }
  async startTranscriptionService() {
    if (await isTranscriptionServiceReachable(this.settings.serviceUrl)) {
      this.setBackendState("ready");
      return;
    }
    try {
      this.setBackendState("starting");
      this.showServiceStartupNotice("Shining Pills\uFF1A\u672C\u5730\u8F6C\u5199\u670D\u52A1\u6B63\u5728\u542F\u52A8\u2026");
      await launchDetachedProcess(this.settings.serviceLaunchCommand, this.settings.serviceWorkingDirectory);
      await waitForReachableService(this.settings.serviceUrl, getServiceStartupTimeoutMs(this.settings.serviceStartupTimeoutSeconds));
      this.setBackendState("ready");
      this.finishServiceStartupNotice("Shining Pills\uFF1A\u672C\u5730\u8F6C\u5199\u670D\u52A1\u5DF2\u5C31\u7EEA\u3002");
    } catch (error) {
      const message = `Shining Pills\uFF1A\u672C\u5730\u8F6C\u5199\u670D\u52A1\u542F\u52A8\u5931\u8D25\u3002\u9996\u6B21\u542F\u52A8\u53EF\u80FD\u9700\u8981\u4E0B\u8F7D\u6216\u52A0\u8F7D\u6A21\u578B\uFF0C\u8BF7\u628A\u201C\u670D\u52A1\u542F\u52A8\u7B49\u5F85\u65F6\u95F4\u201D\u8C03\u5927\u540E\u91CD\u8BD5\u3002\u539F\u59CB\u9519\u8BEF\uFF1A${getErrorMessage2(error)}`;
      this.setBackendState("error", message);
      this.failServiceStartupNotice(message);
      throw new Error(message);
    }
  }
  async stopTranscriptionService() {
    if (!canControlLocalService(this.settings.serviceUrl)) {
      new import_obsidian6.Notice("Shining Pills\uFF1A\u5F53\u524D\u670D\u52A1\u5730\u5740\u4E0D\u662F\u672C\u673A localhost/127.0.0.1\uFF0C\u65E0\u6CD5\u901A\u8FC7\u63D2\u4EF6\u76F4\u63A5\u505C\u6B62\u3002", 8e3);
      return;
    }
    try {
      this.setBackendState("stopping");
      this.showServiceStartupNotice("Shining Pills\uFF1A\u6B63\u5728\u505C\u6B62\u672C\u5730\u8F6C\u5199\u670D\u52A1\u2026");
      const pids = await findListeningPidsForService(this.settings.serviceUrl);
      if (pids.length > 0) {
        await terminateProcesses(pids, "SIGTERM");
        try {
          await waitForServiceToStop(this.settings.serviceUrl, Math.floor(SERVICE_STOP_TIMEOUT_MS / 3));
        } catch {
          await terminateProcesses(pids, "SIGKILL");
          await waitForServiceToStop(this.settings.serviceUrl, SERVICE_STOP_TIMEOUT_MS);
        }
      } else if (await isTranscriptionServiceReachable(this.settings.serviceUrl)) {
        throw new Error("\u5DF2\u68C0\u6D4B\u5230\u670D\u52A1\u6B63\u5728\u8FD0\u884C\uFF0C\u4F46\u672A\u627E\u5230\u76D1\u542C\u7AEF\u53E3\u7684\u8FDB\u7A0B\uFF0C\u65E0\u6CD5\u81EA\u52A8\u505C\u6B62\uFF0C\u8BF7\u624B\u52A8\u5173\u95ED\u3002");
      }
      this.setBackendState("stopped");
      this.finishServiceStartupNotice("Shining Pills\uFF1A\u672C\u5730\u8F6C\u5199\u670D\u52A1\u5DF2\u505C\u6B62\u3002");
    } catch (error) {
      const message = `Shining Pills\uFF1A\u505C\u6B62\u672C\u5730\u8F6C\u5199\u670D\u52A1\u5931\u8D25\uFF1A${getErrorMessage2(error)}`;
      this.setBackendState("error", message);
      this.failServiceStartupNotice(message);
    }
  }
  showServiceStartupNotice(message) {
    this.serviceStartupNotice = this.updatePersistentNotice(this.serviceStartupNotice, message);
  }
  finishServiceStartupNotice(message) {
    this.hidePersistentNotice(this.serviceStartupNotice);
    this.serviceStartupNotice = null;
    new import_obsidian6.Notice(message, 5e3);
  }
  failServiceStartupNotice(message) {
    this.hidePersistentNotice(this.serviceStartupNotice);
    this.serviceStartupNotice = null;
    new import_obsidian6.Notice(message, 8e3);
  }
  showTranscriptionProgressNotice(message) {
    this.transcriptionNotice = this.updatePersistentNotice(this.transcriptionNotice, message);
  }
  finishTranscriptionNotice(message, archiveFile) {
    this.transcriptionInProgress = false;
    this.refreshStatus();
    this.hidePersistentNotice(this.transcriptionNotice);
    this.transcriptionNotice = null;
    if (archiveFile) {
      new import_obsidian6.Notice(this.buildArchiveNoticeFragment(message, archiveFile), 8e3);
      return;
    }
    new import_obsidian6.Notice(message, 5e3);
  }
  failTranscriptionNotice(message) {
    this.transcriptionInProgress = false;
    this.refreshStatus();
    this.hidePersistentNotice(this.transcriptionNotice);
    this.transcriptionNotice = null;
    new import_obsidian6.Notice(message, 8e3);
  }
  updatePersistentNotice(notice, message) {
    if (notice) {
      notice.setMessage(message);
      return notice;
    }
    return new import_obsidian6.Notice(message, 0);
  }
  hidePersistentNotice(notice) {
    notice?.hide();
  }
  buildArchiveNoticeFragment(message, archiveFile) {
    const fragment = document.createDocumentFragment();
    const wrapper = document.createElement("div");
    wrapper.className = "shining-pills-notice";
    const titleEl = document.createElement("div");
    titleEl.textContent = message;
    wrapper.appendChild(titleEl);
    const pathEl = document.createElement("div");
    pathEl.textContent = `\u5F52\u6863\uFF1A${archiveFile.path}`;
    pathEl.style.marginTop = "4px";
    pathEl.style.fontSize = "12px";
    pathEl.style.opacity = "0.82";
    wrapper.appendChild(pathEl);
    const buttonEl = document.createElement("button");
    buttonEl.type = "button";
    buttonEl.textContent = "\u6253\u5F00\u5F52\u6863";
    buttonEl.style.marginTop = "8px";
    buttonEl.addEventListener("click", () => {
      void this.app.workspace.getLeaf(true).openFile(archiveFile);
    });
    wrapper.appendChild(buttonEl);
    fragment.appendChild(wrapper);
    return fragment;
  }
  openRecordingPanel() {
    this.closeRecordingPanel();
    const session = this.recording;
    if (!session) return;
    const panel = this.addChild(new RecordingPanel({
      getVisualizerSnapshot: () => session.getVisualizerSnapshot(),
      onStopRecording: async () => await this.stopAndProcessRecording(),
      onCancelRecording: () => this.cancelRecording()
    }));
    this.recordingPanel = panel;
  }
  closeRecordingPanel() {
    const panel = this.recordingPanel;
    if (!panel) return;
    this.recordingPanel = null;
    this.removeChild(panel);
  }
};
async function ensureFolder(app, folderPath) {
  const normalizedFolder = folderPath.trim();
  if (!normalizedFolder) return;
  const segments = normalizedFolder.split("/").filter(Boolean);
  let current = "";
  for (const segment of segments) {
    current = current ? `${current}/${segment}` : segment;
    if (!app.vault.getAbstractFileByPath(current)) await app.vault.createFolder(current);
  }
}
function getErrorMessage2(error) {
  return error instanceof Error ? error.message : String(error);
}
function getEditorLines(editor) {
  const lines = [];
  for (let line = 0; line < editor.lineCount(); line += 1) {
    lines.push(editor.getLine(line));
  }
  return lines;
}
function getServiceStartupTimeoutMs(seconds) {
  const normalizedSeconds = Number.isFinite(seconds) ? Math.min(600, Math.max(15, Math.floor(seconds))) : 180;
  return normalizedSeconds * 1e3;
}
function getBackendStatusLabel(state) {
  switch (state) {
    case "ready":
      return "\u540E\u7AEF\u5DF2\u5C31\u7EEA";
    case "starting":
      return "\u540E\u7AEF\u542F\u52A8\u4E2D";
    case "stopping":
      return "\u540E\u7AEF\u505C\u6B62\u4E2D";
    case "error":
      return "\u540E\u7AEF\u5F02\u5E38";
    case "unknown":
      return "\u540E\u7AEF\u72B6\u6001\u672A\u77E5";
    case "stopped":
    default:
      return "\u540E\u7AEF\u672A\u542F\u52A8";
  }
}
function getBackendStatusTooltip(state, errorMessage, options) {
  const actionHint = !options.isDesktopApp ? "\u624B\u673A\u7AEF\u4E0D\u80FD\u76F4\u63A5\u542F\u505C\u672C\u5730\u670D\u52A1\uFF0C\u8BF7\u8FDE\u63A5\u5F53\u524D\u8BBE\u5907\u53EF\u8BBF\u95EE\u7684\u8F6C\u5199\u670D\u52A1\u3002" : state === "ready" ? options.canControlLocalService ? "\u70B9\u51FB\u53EF\u505C\u6B62\u672C\u5730\u8F6C\u5199\u670D\u52A1\u3002" : "\u5F53\u524D\u5730\u5740\u4E0D\u662F localhost/127.0.0.1\uFF0C\u65E0\u6CD5\u76F4\u63A5\u505C\u6B62\u3002" : state === "starting" || state === "stopping" ? "\u670D\u52A1\u72B6\u6001\u5207\u6362\u4E2D\uFF0C\u8BF7\u7A0D\u5019\u3002" : options.autoStartService ? "\u70B9\u51FB\u53EF\u542F\u52A8\u672C\u5730\u8F6C\u5199\u670D\u52A1\u3002" : "\u542F\u7528\u201C\u81EA\u52A8\u542F\u52A8\u672C\u5730 Python \u670D\u52A1\u201D\u540E\u53EF\u70B9\u51FB\u542F\u52A8\u3002";
  return errorMessage ? `Shining Pills\uFF1A${getBackendStatusLabel(state)}\u3002${actionHint} \u6700\u8FD1\u9519\u8BEF\uFF1A${errorMessage}` : `Shining Pills\uFF1A${getBackendStatusLabel(state)}\u3002${actionHint}`;
}
function canControlLocalService(serviceUrl) {
  const parsedUrl = tryParseHttpUrl(serviceUrl);
  if (!parsedUrl) return false;
  const host = parsedUrl.hostname.toLowerCase();
  return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
}
async function waitForServiceToStop(serviceUrl, timeoutMs, pollIntervalMs = 500) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    if (!await isTranscriptionServiceReachable(serviceUrl)) return;
    await delay(pollIntervalMs);
  }
  throw new Error(`\u672C\u5730\u8F6C\u5199\u670D\u52A1\u5728 ${Math.ceil(timeoutMs / 1e3)} \u79D2\u5185\u672A\u505C\u6B62\u3002`);
}
async function findListeningPidsForService(serviceUrl) {
  const parsedUrl = tryParseHttpUrl(serviceUrl);
  if (!parsedUrl) return [];
  return await findListeningPidsByPort(getPortFromUrl(parsedUrl));
}
async function findListeningPidsByPort(port) {
  if (process.platform === "win32") {
    const stdout2 = await runCommandAllowingNotFound("cmd.exe", ["/d", "/s", "/c", `netstat -ano | findstr :${port}`]);
    return parseNetstatPids(stdout2);
  }
  const stdout = await runCommandAllowingNotFound("lsof", ["-nP", `-iTCP:${port}`, "-sTCP:LISTEN", "-t"]);
  return parseNumericLines(stdout);
}
async function terminateProcesses(pids, signal) {
  const uniquePids = [...new Set(pids)].filter((pid) => Number.isInteger(pid) && pid > 0);
  if (uniquePids.length === 0) return;
  if (process.platform === "win32") {
    await Promise.all(uniquePids.map(async (pid) => {
      await runCommandAllowingNotFound("taskkill", ["/PID", String(pid), "/T", "/F"]);
    }));
    return;
  }
  await Promise.all(uniquePids.map(async (pid) => {
    try {
      process.kill(pid, signal);
    } catch (error) {
      const errno = error;
      if (errno.code !== "ESRCH") throw error;
    }
  }));
}
async function runCommandAllowingNotFound(command, args) {
  const requireFn = getNodeRequire();
  if (!requireFn) throw new Error("\u5F53\u524D\u73AF\u5883\u65E0\u6CD5\u8BBF\u95EE Node.js \u8FD0\u884C\u65F6\u3002");
  const { execFile } = requireFn("node:child_process");
  return await new Promise((resolve, reject) => {
    execFile(command, args, { windowsHide: true, encoding: "utf8" }, (error, stdout, stderr) => {
      if (!error) {
        resolve(stdout);
        return;
      }
      const execError = error;
      if (execError.code === "ENOENT") {
        resolve("");
        return;
      }
      if (typeof execError.code === "number" && execError.code === 1 && !stdout.trim() && !stderr.trim()) {
        resolve("");
        return;
      }
      reject(new Error(stderr.trim() || execError.message));
    });
  });
}
function parseNumericLines(stdout) {
  return [...new Set(stdout.split(/\r?\n/u).map((line) => Number.parseInt(line.trim(), 10)).filter((value) => Number.isInteger(value) && value > 0))];
}
function parseNetstatPids(stdout) {
  return [...new Set(stdout.split(/\r?\n/u).map((line) => line.trim().split(/\s+/u).pop() ?? "").map((pid) => Number.parseInt(pid, 10)).filter((value) => Number.isInteger(value) && value > 0))];
}
async function waitForReachableService(serviceUrl, timeoutMs, pollIntervalMs = 750) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    if (await isTranscriptionServiceReachable(serviceUrl)) return;
    await delay(pollIntervalMs);
  }
  throw new Error(`\u672C\u5730\u8F6C\u5199\u670D\u52A1\u5728 ${Math.ceil(timeoutMs / 1e3)} \u79D2\u5185\u672A\u5C31\u7EEA\u3002`);
}
async function isTranscriptionServiceReachable(serviceUrl) {
  const parsedUrl = tryParseHttpUrl(serviceUrl);
  if (parsedUrl && await isTcpPortReachable(parsedUrl.hostname, getPortFromUrl(parsedUrl))) {
    return true;
  }
  return await probeTranscriptionService(serviceUrl);
}
async function isTcpPortReachable(host, port, timeoutMs = 1e3) {
  const requireFn = getNodeRequire();
  if (!requireFn) return false;
  const net = requireFn("node:net");
  return await new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(timeoutMs);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
    socket.connect(port, host);
  });
}
function tryParseHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed : null;
  } catch {
    return null;
  }
}
function getPortFromUrl(url) {
  if (url.port) return Number.parseInt(url.port, 10);
  return url.protocol === "https:" ? 443 : 80;
}
function delay(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}
async function launchDetachedProcess(command, cwd) {
  const requireFn = getNodeRequire();
  if (!requireFn) throw new Error("\u5F53\u524D\u73AF\u5883\u65E0\u6CD5\u8BBF\u95EE Node.js \u8FD0\u884C\u65F6\uFF0C\u4E0D\u80FD\u81EA\u52A8\u542F\u52A8\u672C\u5730\u670D\u52A1\u3002");
  const { spawn } = requireFn("node:child_process");
  const trimmedCommand = command.trim();
  const trimmedCwd = cwd.trim();
  await new Promise((resolve, reject) => {
    const child = spawn(trimmedCommand, [], {
      cwd: trimmedCwd || void 0,
      detached: true,
      shell: true,
      stdio: "ignore",
      windowsHide: true
    });
    child.once("error", reject);
    child.once("spawn", () => {
      child.unref();
      resolve();
    });
  });
}
function getNodeRequire() {
  if (typeof require === "function") return require;
  const globalScope = globalThis;
  return typeof globalScope.require === "function" ? globalScope.require : null;
}
