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
  default: () => VoiceNotePlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian4 = require("obsidian");

// settings-tab.ts
var import_obsidian = require("obsidian");
var VoiceNoteSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(plugin) {
    super(plugin.app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Voice Note \u8BBE\u7F6E" });
    new import_obsidian.Setting(containerEl).setName("\u672C\u5730\u8F6C\u5199\u670D\u52A1\u5730\u5740").setDesc("\u4F8B\u5982\uFF1Ahttp://127.0.0.1:8000/transcribe").addText(
      (text) => text.setPlaceholder("http://127.0.0.1:8000/transcribe").setValue(this.plugin.settings.serviceUrl).onChange(async (value) => {
        this.plugin.settings.serviceUrl = value.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u81EA\u52A8\u542F\u52A8\u672C\u5730 Python \u670D\u52A1").setDesc("\u5F00\u59CB\u5F55\u97F3\u540E\u4F1A\u5728\u540E\u53F0\u63A2\u6D4B\u670D\u52A1\uFF1B\u82E5\u672A\u8FD0\u884C\u5219\u81EA\u52A8\u6267\u884C\u4E0B\u65B9\u542F\u52A8\u547D\u4EE4\u3002\u4EC5\u684C\u9762\u7248\u53EF\u7528\u3002").addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.autoStartService).onChange(async (value) => {
        this.plugin.settings.autoStartService = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u670D\u52A1\u542F\u52A8\u547D\u4EE4").setDesc("\u4F8B\u5982\uFF1Apython server.py\uFF0C\u6216 python -m uvicorn server:app --host 127.0.0.1 --port 8000").addText(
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
    new import_obsidian.Setting(containerEl).setName("\u97F3\u9891\u4FDD\u5B58\u76EE\u5F55").setDesc("\u5F55\u97F3\u6587\u4EF6\u4F1A\u4FDD\u5B58\u5230\u5E93\u4E2D\u7684\u8FD9\u4E2A\u76EE\u5F55\u3002").addText(
      (text) => text.setPlaceholder("Voice Notes/Audio").setValue(this.plugin.settings.audioFolder).onChange(async (value) => {
        this.plugin.settings.audioFolder = value.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8F6C\u5199\u7B14\u8BB0\u76EE\u5F55").setDesc("\u5F53\u8F93\u51FA\u76EE\u6807\u662F\u201C\u65B0\u7B14\u8BB0\u201D\u65F6\u4F7F\u7528\u3002").addText(
      (text) => text.setPlaceholder("Voice Notes/Transcripts").setValue(this.plugin.settings.transcriptFolder).onChange(async (value) => {
        this.plugin.settings.transcriptFolder = value.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u6587\u4EF6\u540D\u524D\u7F00").addText(
      (text) => text.setPlaceholder("voice-note").setValue(this.plugin.settings.filePrefix).onChange(async (value) => {
        this.plugin.settings.filePrefix = value.trim() || "voice-note";
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5F55\u97F3\u683C\u5F0F").setDesc("WAV \u65F6\u957F\u663E\u793A\u6700\u7A33\u5B9A\u4F46\u6587\u4EF6\u66F4\u5927\uFF1BWebM \u66F4\u7701\u7A7A\u95F4\uFF1BM4A \u53D6\u51B3\u4E8E\u684C\u9762\u73AF\u5883\u652F\u6301\u3002").addDropdown(
      (dropdown) => dropdown.addOption("wav", "WAV\uFF08\u63A8\u8350\uFF09").addOption("webm", "WebM").addOption("m4a", "M4A / MP4").addOption("auto", "\u81EA\u52A8\uFF08\u4F18\u5148 WAV\uFF0C\u4E0D\u53EF\u7528\u65F6\u56DE\u9000\uFF09").setValue(this.plugin.settings.recordingFormat).onChange(async (value) => {
        this.plugin.settings.recordingFormat = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8F6C\u5199\u8F93\u51FA\u4F4D\u7F6E").addDropdown(
      (dropdown) => dropdown.addOption("cursor", "\u63D2\u5165\u5F53\u524D\u5149\u6807").addOption("new-note", "\u65B0\u5EFA\u8F6C\u5199\u7B14\u8BB0").setValue(this.plugin.settings.transcriptionTarget).onChange(async (value) => {
        this.plugin.settings.transcriptionTarget = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u9644\u5E26\u65F6\u95F4\u6233").addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.includeTimestamp).onChange(async (value) => {
        this.plugin.settings.includeTimestamp = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u63D2\u5165\u97F3\u9891\u5185\u94FE").setDesc("\u4F1A\u5728\u8F6C\u5199\u6587\u672C\u4E0A\u65B9\u63D2\u5165 ![[path/to/audio.ext]]\u3002").addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.includeAudioLink).onChange(async (value) => {
        this.plugin.settings.includeAudioLink = value;
        await this.plugin.saveSettings();
      })
    );
  }
};

// settings.ts
var DEFAULT_SETTINGS = {
  serviceUrl: "http://127.0.0.1:8000/transcribe",
  autoStartService: false,
  serviceLaunchCommand: "",
  serviceWorkingDirectory: "",
  serviceStartupTimeoutSeconds: 180,
  audioFolder: "Voice Notes/Audio",
  transcriptFolder: "Voice Notes/Transcripts",
  filePrefix: "voice-note",
  recordingFormat: "wav",
  transcriptionTarget: "cursor",
  includeTimestamp: true,
  includeAudioLink: true
};
function formatTranscriptionOutput(text, audioPath, settings) {
  const lines = [];
  if (settings.includeTimestamp) {
    lines.push(`> [!voice-note] ${(/* @__PURE__ */ new Date()).toLocaleString()}`);
  }
  if (settings.includeAudioLink) {
    lines.push(`![[${audioPath}]]`);
  }
  lines.push(text.trim());
  return `${lines.join("\n")}

`;
}

// ui/RecordingPanel.ts
var import_obsidian2 = require("obsidian");
var RecordingPanel = class extends import_obsidian2.Component {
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
    this.rootEl = document.body.createDiv({ cls: "voice-note-recording-panel" });
    this.rootEl.setAttr("role", "dialog");
    this.rootEl.setAttr("aria-label", "Voice Note recording panel");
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
    this.headerEl = this.rootEl.createDiv({ cls: "voice-note-recording-panel__header" });
    const titleWrapEl = this.headerEl.createDiv({ cls: "voice-note-recording-panel__title-wrap" });
    titleWrapEl.createSpan({ cls: "voice-note-recording-panel__dot" });
    titleWrapEl.createEl("strong", { text: "Voice Note", cls: "voice-note-recording-panel__title" });
    this.registerDomEvent(this.headerEl, "pointerdown", (event) => this.onPointerDown(event));
    this.closeButtonEl = this.headerEl.createEl("button", {
      cls: "voice-note-recording-panel__icon-button",
      attr: { "aria-label": "\u53D6\u6D88\u5F55\u97F3", type: "button" }
    });
    (0, import_obsidian2.setIcon)(this.closeButtonEl, "x");
    this.registerDomEvent(this.closeButtonEl, "click", () => {
      if (this.state !== "recording") return;
      this.options.onCancelRecording();
    });
    const bodyEl = this.rootEl.createDiv({ cls: "voice-note-recording-panel__body" });
    this.statusEl = bodyEl.createDiv({
      text: "\u6B63\u5728\u5F55\u97F3\u2026",
      cls: "voice-note-recording-panel__status"
    });
    this.timerEl = bodyEl.createDiv({
      text: "00:00",
      cls: "voice-note-recording-panel__timer"
    });
    this.canvasEl = bodyEl.createEl("canvas", { cls: "voice-note-recording-panel__waveform" });
    this.configureCanvas();
    const meterEl = bodyEl.createDiv({ cls: "voice-note-recording-panel__meter" });
    this.meterFillEl = meterEl.createDiv({ cls: "voice-note-recording-panel__meter-fill" });
    this.hintEl = bodyEl.createEl("p", {
      text: "\u505C\u6B62\u540E\u4F1A\u81EA\u52A8\u4FDD\u5B58\u97F3\u9891\uFF0C\u5E76\u8BF7\u6C42\u672C\u5730\u8F6C\u5199\u670D\u52A1\u3002",
      cls: "voice-note-recording-panel__hint"
    });
    const actionEl = this.rootEl.createDiv({ cls: "voice-note-recording-panel__actions" });
    this.stopButton = new import_obsidian2.ButtonComponent(actionEl).setButtonText("\u505C\u6B62\u5E76\u8F6C\u5199").setCta().onClick(async () => {
      if (this.state !== "recording") return;
      this.beginStopping();
      await this.options.onStopRecording();
    });
    this.cancelButton = new import_obsidian2.ButtonComponent(actionEl).setButtonText("\u53D6\u6D88").onClick(() => {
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
    const width = 280;
    const height = 72;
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
  drawVisualizer(snapshot) {
    const ctx = this.canvasContext;
    if (!ctx) return;
    const width = 280;
    const height = 72;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.fillRect(0, 0, width, height);
    const bars = snapshot.waveform;
    const gap = 4;
    const barWidth = (width - gap * (bars.length - 1)) / bars.length;
    for (let index = 0; index < bars.length; index += 1) {
      const amplitude = Math.min(1, Math.max(0.06, bars[index] ?? 0));
      const barHeight = Math.max(6, amplitude * (height - 8));
      const x = index * (barWidth + gap);
      const y = (height - barHeight) / 2;
      ctx.fillStyle = index % 6 === 0 ? this.recordColor : this.accentColor;
      ctx.fillRect(x, y, barWidth, barHeight);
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

// utils/audio.ts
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
      getSnapshot: () => ({ level: 0, waveform: new Array(28).fill(0) }),
      destroy: async () => void 0
    };
  }
  const audioContext = new AudioContextCtor();
  const source = audioContext.createMediaStreamSource(stream);
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.82;
  source.connect(analyser);
  void audioContext.resume().catch(() => void 0);
  const timeDomain = new Uint8Array(analyser.fftSize);
  let destroyed = false;
  return {
    getSnapshot: () => {
      analyser.getByteTimeDomainData(timeDomain);
      let sumSquares = 0;
      const waveform = new Array(28).fill(0);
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
      return {
        level: Math.min(1, rms * 2.8),
        waveform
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

// utils/transcribe.ts
var import_obsidian3 = require("obsidian");
async function transcribeAudio(serviceUrl, payload) {
  const response = await (0, import_obsidian3.requestUrl)({
    url: serviceUrl,
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  const data = response.json;
  if (response.status >= 400) {
    throw new Error(data?.error ?? `\u8F6C\u5199\u670D\u52A1\u8FD4\u56DE ${response.status}`);
  }
  if (!data?.text?.trim()) {
    throw new Error("\u8F6C\u5199\u670D\u52A1\u672A\u8FD4\u56DE text \u5B57\u6BB5\u3002");
  }
  return {
    text: data.text.trim(),
    language: data.language
  };
}
async function probeTranscriptionService(serviceUrl) {
  const url = serviceUrl.trim();
  if (!url) return false;
  try {
    await (0, import_obsidian3.requestUrl)({ url, method: "GET" });
    return true;
  } catch {
    return false;
  }
}

// main.ts
var BACKEND_STATUS_POLL_MS = 5e3;
var SERVICE_STOP_TIMEOUT_MS = 15e3;
var VoiceNotePlugin = class extends import_obsidian4.Plugin {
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
    this.statusBarEl.addClass("voice-note-status-bar");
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
    this.addRibbonIcon("mic", "Start or stop voice note recording", async () => {
      await this.toggleRecording();
    });
    this.addCommand({
      id: "toggle-voice-note-recording",
      name: "Start or stop voice note recording",
      callback: async () => await this.toggleRecording()
    });
    this.addSettingTab(new VoiceNoteSettingTab(this));
  }
  onunload() {
    this.recording?.cancel();
    this.closeRecordingPanel();
    this.hidePersistentNotice(this.serviceStartupNotice);
    this.hidePersistentNotice(this.transcriptionNotice);
  }
  async loadSettings() {
    this.settings = { ...DEFAULT_SETTINGS, ...await this.loadData() };
  }
  async saveSettings() {
    await this.saveData(this.settings);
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
      new import_obsidian4.Notice(`Voice Note\uFF1A\u65E0\u6CD5\u5F00\u59CB\u5F55\u97F3\uFF1A${getErrorMessage(error)}`);
    }
  }
  async stopAndProcessRecording() {
    const session = this.recording;
    if (!session) return;
    this.recording = null;
    this.transcriptionInProgress = true;
    this.refreshStatus();
    this.closeRecordingPanel();
    this.showTranscriptionProgressNotice("Voice Note\uFF1A\u6B63\u5728\u8F6C\u5F55\u2026");
    try {
      const blob = await session.stop();
      const audioFile = await this.saveAudioFile(blob, session.extension);
      const absolutePath = this.resolveDesktopPath(audioFile.path);
      if (!absolutePath) throw new Error("\u5F53\u524D vault \u4E0D\u662F\u684C\u9762\u6587\u4EF6\u7CFB\u7EDF\u76EE\u5F55\u3002");
      await this.ensureTranscriptionServiceReady();
      const result = await transcribeAudio(this.settings.serviceUrl, {
        audioPath: absolutePath,
        audioFileName: audioFile.name,
        mimeType: session.mimeType,
        vaultName: this.app.vault.getName()
      });
      const output = formatTranscriptionOutput(result.text, audioFile.path, this.settings);
      await this.writeTranscript(output, audioFile.basename);
      this.finishTranscriptionNotice("Voice Note\uFF1A\u8F6C\u5199\u5B8C\u6210\u3002");
    } catch (error) {
      this.failTranscriptionNotice(`Voice Note\uFF1A\u8F6C\u5199\u5931\u8D25\uFF1A${getErrorMessage(error)}`);
    }
  }
  cancelRecording() {
    const session = this.recording;
    this.recording = null;
    session?.cancel();
    this.refreshStatus();
    this.closeRecordingPanel();
    new import_obsidian4.Notice("Voice Note\uFF1A\u5DF2\u53D6\u6D88\u5F55\u97F3\u3002");
  }
  async saveAudioFile(blob, extension) {
    await ensureFolder(this.app, this.settings.audioFolder);
    const fileName = buildAudioFilename(this.settings.filePrefix, extension);
    const filePath = (0, import_obsidian4.normalizePath)(`${this.settings.audioFolder}/${fileName}`);
    return await this.app.vault.createBinary(filePath, await blobToArrayBuffer(blob));
  }
  resolveDesktopPath(vaultPath) {
    const adapter = this.app.vault.adapter;
    return adapter instanceof import_obsidian4.FileSystemAdapter ? `${adapter.getBasePath()}/${vaultPath}` : null;
  }
  async writeTranscript(output, baseName) {
    if (this.settings.transcriptionTarget === "new-note") {
      await ensureFolder(this.app, this.settings.transcriptFolder);
      const path = (0, import_obsidian4.normalizePath)(`${this.settings.transcriptFolder}/${baseName}.md`);
      const file = await this.app.vault.create(path, output);
      await this.app.workspace.getLeaf(true).openFile(file);
      return;
    }
    const view = this.app.workspace.getActiveViewOfType(import_obsidian4.MarkdownView);
    if (!view) throw new Error("\u6CA1\u6709\u6253\u5F00\u4E2D\u7684 Markdown \u7F16\u8F91\u5668\u3002");
    view.editor.replaceRange(output, view.editor.getCursor());
    view.editor.focus();
  }
  refreshStatus() {
    if (!this.statusBarEl) return;
    const primaryLabel = this.recording ? "\u{1F399}\uFE0F Recording" : this.transcriptionInProgress ? "\u{1F4DD} Transcribing" : "\u{1F399}\uFE0F Voice Note";
    this.statusBarEl.setText(`${primaryLabel} \xB7 ${getBackendStatusLabel(this.backendState)}`);
    this.statusBarEl.setAttr("aria-label", getBackendStatusTooltip(this.backendState, this.backendStateError));
    this.statusBarEl.setAttr("title", getBackendStatusTooltip(this.backendState, this.backendStateError));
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
      new import_obsidian4.Notice("Voice Note\uFF1A\u5F55\u97F3\u6216\u8F6C\u5F55\u8FDB\u884C\u4E2D\uFF0C\u6682\u65F6\u4E0D\u80FD\u5207\u6362\u540E\u7AEF\u670D\u52A1\u3002", 5e3);
      return;
    }
    if (this.backendState === "starting" || this.backendState === "stopping") {
      new import_obsidian4.Notice("Voice Note\uFF1A\u540E\u7AEF\u670D\u52A1\u72B6\u6001\u5207\u6362\u4E2D\uFF0C\u8BF7\u7A0D\u5019\u3002", 5e3);
      return;
    }
    if (await isTranscriptionServiceReachable(this.settings.serviceUrl)) {
      await this.stopTranscriptionService();
      return;
    }
    if (!this.settings.autoStartService) {
      new import_obsidian4.Notice("Voice Note\uFF1A\u8BF7\u5148\u5728\u8BBE\u7F6E\u4E2D\u5F00\u542F\u201C\u81EA\u52A8\u542F\u52A8\u672C\u5730 Python \u670D\u52A1\u201D\u3002", 8e3);
      return;
    }
    if (!import_obsidian4.Platform.isDesktopApp) {
      new import_obsidian4.Notice("Voice Note\uFF1A\u81EA\u52A8\u542F\u52A8\u672C\u5730\u670D\u52A1\u4EC5\u652F\u6301\u684C\u9762\u7248 Obsidian\u3002", 8e3);
      return;
    }
    if (!this.settings.serviceLaunchCommand.trim()) {
      new import_obsidian4.Notice("Voice Note\uFF1A\u8BF7\u5148\u5728\u8BBE\u7F6E\u4E2D\u586B\u5199\u201C\u670D\u52A1\u542F\u52A8\u547D\u4EE4\u201D\u3002", 8e3);
      return;
    }
    await this.ensureTranscriptionServiceReady().catch(() => void 0);
  }
  maybeAutoStartServiceInBackground() {
    if (!this.settings.autoStartService) return;
    void this.ensureTranscriptionServiceReady().catch(() => void 0);
  }
  async ensureTranscriptionServiceReady() {
    if (await isTranscriptionServiceReachable(this.settings.serviceUrl)) {
      this.setBackendState("ready");
      return;
    }
    if (!this.settings.autoStartService) {
      throw new Error("\u65E0\u6CD5\u8FDE\u63A5\u8F6C\u5199\u670D\u52A1\u3002\u8BF7\u5148\u624B\u52A8\u542F\u52A8\u672C\u5730\u540E\u7AEF\uFF0C\u6216\u5728\u8BBE\u7F6E\u4E2D\u5F00\u542F\u201C\u81EA\u52A8\u542F\u52A8\u672C\u5730 Python \u670D\u52A1\u201D\u3002");
    }
    if (!import_obsidian4.Platform.isDesktopApp) {
      throw new Error("\u81EA\u52A8\u542F\u52A8\u672C\u5730 Python \u670D\u52A1\u4EC5\u652F\u6301\u684C\u9762\u7248 Obsidian\u3002");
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
      this.showServiceStartupNotice("Voice Note\uFF1A\u672C\u5730\u8F6C\u5199\u670D\u52A1\u6B63\u5728\u542F\u52A8\u2026");
      await launchDetachedProcess(this.settings.serviceLaunchCommand, this.settings.serviceWorkingDirectory);
      await waitForReachableService(this.settings.serviceUrl, getServiceStartupTimeoutMs(this.settings.serviceStartupTimeoutSeconds));
      this.setBackendState("ready");
      this.finishServiceStartupNotice("Voice Note\uFF1A\u672C\u5730\u8F6C\u5199\u670D\u52A1\u5DF2\u5C31\u7EEA\u3002");
    } catch (error) {
      const message = `Voice Note\uFF1A\u672C\u5730\u8F6C\u5199\u670D\u52A1\u542F\u52A8\u5931\u8D25\u3002\u9996\u6B21\u542F\u52A8\u53EF\u80FD\u9700\u8981\u4E0B\u8F7D\u6216\u52A0\u8F7D\u6A21\u578B\uFF0C\u8BF7\u628A\u201C\u670D\u52A1\u542F\u52A8\u7B49\u5F85\u65F6\u95F4\u201D\u8C03\u5927\u540E\u91CD\u8BD5\u3002\u539F\u59CB\u9519\u8BEF\uFF1A${getErrorMessage(error)}`;
      this.setBackendState("error", message);
      this.failServiceStartupNotice(message);
      throw new Error(message);
    }
  }
  async stopTranscriptionService() {
    if (!canControlLocalService(this.settings.serviceUrl)) {
      new import_obsidian4.Notice("Voice Note\uFF1A\u5F53\u524D\u670D\u52A1\u5730\u5740\u4E0D\u662F\u672C\u673A localhost/127.0.0.1\uFF0C\u65E0\u6CD5\u901A\u8FC7\u63D2\u4EF6\u76F4\u63A5\u505C\u6B62\u3002", 8e3);
      return;
    }
    try {
      this.setBackendState("stopping");
      this.showServiceStartupNotice("Voice Note\uFF1A\u6B63\u5728\u505C\u6B62\u672C\u5730\u8F6C\u5199\u670D\u52A1\u2026");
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
      this.finishServiceStartupNotice("Voice Note\uFF1A\u672C\u5730\u8F6C\u5199\u670D\u52A1\u5DF2\u505C\u6B62\u3002");
    } catch (error) {
      const message = `Voice Note\uFF1A\u505C\u6B62\u672C\u5730\u8F6C\u5199\u670D\u52A1\u5931\u8D25\uFF1A${getErrorMessage(error)}`;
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
    new import_obsidian4.Notice(message, 5e3);
  }
  failServiceStartupNotice(message) {
    this.hidePersistentNotice(this.serviceStartupNotice);
    this.serviceStartupNotice = null;
    new import_obsidian4.Notice(message, 8e3);
  }
  showTranscriptionProgressNotice(message) {
    this.transcriptionNotice = this.updatePersistentNotice(this.transcriptionNotice, message);
  }
  finishTranscriptionNotice(message) {
    this.transcriptionInProgress = false;
    this.refreshStatus();
    this.hidePersistentNotice(this.transcriptionNotice);
    this.transcriptionNotice = null;
    new import_obsidian4.Notice(message, 5e3);
  }
  failTranscriptionNotice(message) {
    this.transcriptionInProgress = false;
    this.refreshStatus();
    this.hidePersistentNotice(this.transcriptionNotice);
    this.transcriptionNotice = null;
    new import_obsidian4.Notice(message, 8e3);
  }
  updatePersistentNotice(notice, message) {
    if (notice) {
      notice.setMessage(message);
      return notice;
    }
    return new import_obsidian4.Notice(message, 0);
  }
  hidePersistentNotice(notice) {
    notice?.hide();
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
  const segments = (0, import_obsidian4.normalizePath)(folderPath).split("/").filter(Boolean);
  let current = "";
  for (const segment of segments) {
    current = current ? `${current}/${segment}` : segment;
    if (!app.vault.getAbstractFileByPath(current)) await app.vault.createFolder(current);
  }
}
function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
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
function getBackendStatusTooltip(state, errorMessage) {
  const actionHint = state === "ready" ? "\u70B9\u51FB\u53EF\u505C\u6B62\u672C\u5730\u8F6C\u5199\u670D\u52A1\u3002" : state === "starting" || state === "stopping" ? "\u670D\u52A1\u72B6\u6001\u5207\u6362\u4E2D\uFF0C\u8BF7\u7A0D\u5019\u3002" : "\u70B9\u51FB\u53EF\u542F\u52A8\u672C\u5730\u8F6C\u5199\u670D\u52A1\u3002";
  return errorMessage ? `Voice Note\uFF1A${getBackendStatusLabel(state)}\u3002${actionHint} \u6700\u8FD1\u9519\u8BEF\uFF1A${errorMessage}` : `Voice Note\uFF1A${getBackendStatusLabel(state)}\u3002${actionHint}`;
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
