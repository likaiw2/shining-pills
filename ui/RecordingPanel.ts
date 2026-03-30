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
    this.rootEl = document.body.createDiv({ cls: 'voice-note-recording-panel' });
    this.rootEl.setAttr('role', 'dialog');
    this.rootEl.setAttr('aria-label', 'Voice Note recording panel');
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
    this.headerEl = this.rootEl.createDiv({ cls: 'voice-note-recording-panel__header' });
    const titleWrapEl = this.headerEl.createDiv({ cls: 'voice-note-recording-panel__title-wrap' });
    titleWrapEl.createSpan({ cls: 'voice-note-recording-panel__dot' });
    titleWrapEl.createEl('strong', { text: 'Voice Note', cls: 'voice-note-recording-panel__title' });

    this.registerDomEvent(this.headerEl, 'pointerdown', (event) => this.onPointerDown(event));

    this.closeButtonEl = this.headerEl.createEl('button', {
      cls: 'voice-note-recording-panel__icon-button',
      attr: { 'aria-label': '取消录音', type: 'button' },
    });
    setIcon(this.closeButtonEl, 'x');
    this.registerDomEvent(this.closeButtonEl, 'click', () => {
      if (this.state !== 'recording') return;
      this.options.onCancelRecording();
    });

    const bodyEl = this.rootEl.createDiv({ cls: 'voice-note-recording-panel__body' });
    this.statusEl = bodyEl.createDiv({
      text: '正在录音…',
      cls: 'voice-note-recording-panel__status',
    });
    this.timerEl = bodyEl.createDiv({
      text: '00:00',
      cls: 'voice-note-recording-panel__timer',
    });

    this.canvasEl = bodyEl.createEl('canvas', { cls: 'voice-note-recording-panel__waveform' });
    this.configureCanvas();

    const meterEl = bodyEl.createDiv({ cls: 'voice-note-recording-panel__meter' });
    this.meterFillEl = meterEl.createDiv({ cls: 'voice-note-recording-panel__meter-fill' });

    this.hintEl = bodyEl.createEl('p', {
      text: '停止后会自动保存音频，并请求本地转写服务。',
      cls: 'voice-note-recording-panel__hint',
    });

    const actionEl = this.rootEl.createDiv({ cls: 'voice-note-recording-panel__actions' });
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
    const width = 280;
    const height = 72;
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

  private drawVisualizer(snapshot: AudioVisualizerSnapshot): void {
    const ctx = this.canvasContext;
    if (!ctx) return;

    const width = 280;
    const height = 72;
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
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