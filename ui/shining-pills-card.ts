import { setIcon } from 'obsidian';
import type { ShiningPillsRecord } from '../utils/shining-pills';

interface RenderShiningPillsCardOptions {
  el: HTMLElement;
  record: ShiningPillsRecord;
  audioResourcePath: string | null;
  audioMissing: boolean;
  canRetranscribe: boolean;
  onRetranscribe: () => Promise<void>;
}

export function renderShiningPillsCard(options: RenderShiningPillsCardOptions): void {
  const { el, record } = options;
  el.empty();

  const card = el.createDiv({ cls: 'shining-pills-card' });
  const header = card.createDiv({ cls: 'shining-pills-card__header' });
  const titleWrap = header.createDiv({ cls: 'shining-pills-card__title-wrap' });
  const iconEl = titleWrap.createDiv({ cls: 'shining-pills-card__icon' });
  setIcon(iconEl, 'mic');
  titleWrap.createDiv({ cls: 'shining-pills-card__title', text: 'Shining Pills' });

  const actionButton = header.createEl('button', {
    cls: 'shining-pills-card__button',
    text: options.canRetranscribe ? '重新转写' : '不可转写',
    attr: { type: 'button' },
  });
  actionButton.disabled = !options.canRetranscribe;

  if (options.canRetranscribe) {
    actionButton.addEventListener('click', async () => {
      const idleText = '重新转写';
      actionButton.disabled = true;
      actionButton.textContent = '转写中…';
      try {
        await options.onRetranscribe();
      } finally {
        actionButton.disabled = false;
        actionButton.textContent = idleText;
      }
    });
  }

  const meta = card.createDiv({ cls: 'shining-pills-card__meta' });
  appendChip(meta, new Date(record.createdAt).toLocaleString());
  appendChip(meta, record.transcriptionProvider);
  appendChip(meta, record.transportMode.toUpperCase());
  if (record.language) appendChip(meta, record.language);
  appendChip(meta, record.audioFileName);

  if (options.audioResourcePath) {
    const audio = card.createEl('audio', {
      cls: 'shining-pills-card__audio',
      attr: { controls: 'controls', preload: 'metadata' },
    });
    audio.src = options.audioResourcePath;
  }

  if (options.audioMissing) {
    card.createDiv({
      cls: 'shining-pills-card__warning',
      text: `音频文件不存在：${record.audioPath}`,
    });
  }

  const transcript = card.createEl('pre', { cls: 'shining-pills-card__transcript' });
  transcript.setText(record.transcript.trim() || '（暂无转写内容）');
}

function appendChip(container: HTMLElement, value: string): void {
  if (!value.trim()) return;
  container.createSpan({ cls: 'shining-pills-card__chip', text: value });
}