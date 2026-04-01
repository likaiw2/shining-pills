import { ButtonComponent, Component, setIcon } from 'obsidian';
import type { AudioVisualizerSnapshot } from '../utils/audio';

interface RecordingPanelOptions {
  getVisualizerSnapshot: () => AudioVisualizerSnapshot;
  onStopRecording: () => Promise<void>;
  onCancelRecording: () => void;
}

type RecordingPanelState = 'recording' | 'stopping';

export class RecordingPanel extends Component {
  private readonly options: RecordingPanelOptions;
  private readonly startedAt = Date.now();
  private state: RecordingPanelState = 'recording';
  private rootEl!: HTMLElement;
  private headerEl!: HTMLElement;
  private timerEl!: HTMLElement;
  private statusEl!: HTMLElement;
  private levelEl!: HTMLElement;
  private hintEl!: HTMLElement;
  private meterFillEl!: HTMLElement;
  private canvasEl!: HTMLCanvasElement;
  private canvasContext: CanvasRenderingContext2D | null = null;
  private stopButton: ButtonComponent | null = null;
  private cancelButton: ButtonComponent | null = null;
  private closeButtonEl: HTMLButtonElement | null = null;
  private animationFrameId: number | null = null;
  private accentColor = '#8b5cf6';
  private recordColor = '#ef4444';
  private isDragging = false;
  private dragPointerId: number | null = null;
  private dragOffsetX = 0;
  private dragOffsetY = 0;

  constructor(options: RecordingPanelOptions) {
    super();
    this.options = options;
  }

  onload(): void {
    this.rootEl = document.body.createDiv({ cls: 'shining-pills-recording-panel' });
    this.rootEl.setAttr('role', 'dialog');
    this.rootEl.setAttr('aria-label', 'Shining Pills recording panel');
    this.buildPanel();
    this.initializePosition();
    this.readThemeColors();
    this.startRendering();

    this.registerDomEvent(document, 'keydown', (event) => {
      if (event.key !== 'Escape' || this.state !== 'recording') return;
      event.preventDefault();
      this.options.onCancelRecording();
    });

    this.registerDomEvent(window, 'pointermove', (event) => this.onPointerMove(event));
    this.registerDomEvent(window, 'pointerup', (event) => this.onPointerUp(event));
    this.registerDomEvent(window, 'pointercancel', (event) => this.onPointerUp(event));
  }

  onunload(): void {
    this.stopDragging();
    this.stopRendering();
    this.rootEl?.remove();
  }

  beginStopping(): void {
    if (this.state === 'stopping') return;

    this.state = 'stopping';
    this.stopRendering();
    this.stopButton?.setDisabled(true).setButtonText('正在停止…');
    this.cancelButton?.setDisabled(true);
    if (this.closeButtonEl) this.closeButtonEl.disabled = true;
  }

  private buildPanel(): void {
    this.headerEl = this.rootEl.createDiv({ cls: 'shining-pills-recording-panel__header' });
    const titleWrapEl = this.headerEl.createDiv({ cls: 'shining-pills-recording-panel__title-wrap' });
    titleWrapEl.createSpan({ cls: 'shining-pills-recording-panel__dot' });
    titleWrapEl.createEl('strong', { text: 'Shining Pills', cls: 'shining-pills-recording-panel__title' });

    this.registerDomEvent(this.headerEl, 'pointerdown', (event) => this.onPointerDown(event));

    this.closeButtonEl = this.headerEl.createEl('button', {
      cls: 'shining-pills-recording-panel__icon-button',
      attr: { 'aria-label': '取消录音', type: 'button' },
    });
    setIcon(this.closeButtonEl, 'x');
    this.registerDomEvent(this.closeButtonEl, 'click', () => {
      if (this.state !== 'recording') return;
      this.options.onCancelRecording();
    });

    const bodyEl = this.rootEl.createDiv({ cls: 'shining-pills-recording-panel__body' });
    const statusRowEl = bodyEl.createDiv({ cls: 'shining-pills-recording-panel__status-row' });
    this.statusEl = statusRowEl.createDiv({
      text: '正在录音…',
      cls: 'shining-pills-recording-panel__status',
    });
    this.levelEl = statusRowEl.createDiv({
      text: '等待声音 · 0%',
      cls: 'shining-pills-recording-panel__level',
    });
    this.timerEl = bodyEl.createDiv({
      text: '00:00',
      cls: 'shining-pills-recording-panel__timer',
    });

    this.canvasEl = bodyEl.createEl('canvas', { cls: 'shining-pills-recording-panel__waveform' });
    this.configureCanvas();

    const meterEl = bodyEl.createDiv({ cls: 'shining-pills-recording-panel__meter' });
    this.meterFillEl = meterEl.createDiv({ cls: 'shining-pills-recording-panel__meter-fill' });

    this.hintEl = bodyEl.createEl('p', {
      text: '停止后会自动保存音频，并请求转写服务。',
      cls: 'shining-pills-recording-panel__hint',
    });

    const actionEl = this.rootEl.createDiv({ cls: 'shining-pills-recording-panel__actions' });
    this.stopButton = new ButtonComponent(actionEl)
      .setButtonText('停止并转写')
      .setCta()
      .onClick(async () => {
        if (this.state !== 'recording') return;
        this.beginStopping();
        await this.options.onStopRecording();
      });

    this.cancelButton = new ButtonComponent(actionEl)
      .setButtonText('取消')
      .onClick(() => {
        if (this.state !== 'recording') return;
        this.options.onCancelRecording();
      });
  }

  private startRendering(): void {
    const render = (): void => {
      if (this.state !== 'recording') return;

      const snapshot = this.options.getVisualizerSnapshot();
      this.timerEl?.setText(formatElapsed(Date.now() - this.startedAt));
      this.setMeterLevel(snapshot.level);
      this.updateLevelFeedback(snapshot.level);
      this.drawVisualizer(snapshot);
      this.animationFrameId = window.requestAnimationFrame(render);
    };

    render();
  }

  private stopRendering(): void {
    if (this.animationFrameId === null) return;
    window.cancelAnimationFrame(this.animationFrameId);
    this.animationFrameId = null;
  }

  private configureCanvas(): void {
    const width = 312;
    const height = 84;
    const ratio = window.devicePixelRatio || 1;
    this.canvasEl.width = width * ratio;
    this.canvasEl.height = height * ratio;
    this.canvasEl.style.width = `${width}px`;
    this.canvasEl.style.height = `${height}px`;

    this.canvasContext = this.canvasEl.getContext('2d');
    this.canvasContext?.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  private readThemeColors(): void {
    const styles = getComputedStyle(document.body);
    this.accentColor = styles.getPropertyValue('--interactive-accent').trim() || this.accentColor;
    this.recordColor = styles.getPropertyValue('--color-red').trim() || this.recordColor;
  }

  private setMeterLevel(level: number): void {
    this.meterFillEl?.style.setProperty('width', `${Math.round(Math.min(1, Math.max(0, level)) * 100)}%`);
  }

  private updateLevelFeedback(level: number): void {
    const percentage = Math.round(Math.min(1, Math.max(0, level)) * 100);
    const label = percentage < 8
      ? '等待声音'
      : percentage < 22
        ? '输入较低'
        : percentage < 58
          ? '输入稳定'
          : '输入很强';
    this.levelEl?.setText(`${label} · ${percentage}%`);
  }

  private drawVisualizer(snapshot: AudioVisualizerSnapshot): void {
    const ctx = this.canvasContext;
    if (!ctx) return;

    const width = 312;
    const height = 84;
    ctx.clearRect(0, 0, width, height);

    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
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

  private initializePosition(): void {
    const rect = this.rootEl.getBoundingClientRect();
    const centeredLeft = (window.innerWidth - rect.width) / 2;
    const centeredTop = (window.innerHeight - rect.height) / 2;
    this.setPanelPosition(centeredLeft, centeredTop);
  }

  private onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement | null)?.closest('button')) return;

    const rect = this.rootEl.getBoundingClientRect();
    this.isDragging = true;
    this.dragPointerId = event.pointerId;
    this.dragOffsetX = event.clientX - rect.left;
    this.dragOffsetY = event.clientY - rect.top;
    this.rootEl.addClass('is-dragging');
    this.headerEl.addClass('is-dragging');
    event.preventDefault();
  }

  private onPointerMove(event: PointerEvent): void {
    if (!this.isDragging || this.dragPointerId !== event.pointerId) return;

    this.setPanelPosition(event.clientX - this.dragOffsetX, event.clientY - this.dragOffsetY);
  }

  private onPointerUp(event: PointerEvent): void {
    if (!this.isDragging || this.dragPointerId !== event.pointerId) return;
    this.stopDragging();
  }

  private stopDragging(): void {
    this.isDragging = false;
    this.dragPointerId = null;
    this.rootEl?.removeClass('is-dragging');
    this.headerEl?.removeClass('is-dragging');
  }

  private setPanelPosition(left: number, top: number): void {
    const margin = 12;
    const rect = this.rootEl.getBoundingClientRect();
    const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
    const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
    const clampedLeft = Math.min(Math.max(margin, left), maxLeft);
    const clampedTop = Math.min(Math.max(margin, top), maxTop);

    this.rootEl.style.left = `${clampedLeft}px`;
    this.rootEl.style.top = `${clampedTop}px`;
    this.rootEl.style.right = 'auto';
    this.rootEl.style.bottom = 'auto';
  }
}

function formatElapsed(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function fillRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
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