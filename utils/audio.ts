import type { RecordingFormat } from '../settings';

export interface AudioVisualizerSnapshot {
  level: number;
  waveform: number[];
}

export interface RecordingSession {
  mimeType: string;
  extension: string;
  stop: () => Promise<Blob>;
  cancel: () => void;
  getVisualizerSnapshot: () => AudioVisualizerSnapshot;
}

type AudioContextConstructor = typeof AudioContext;

interface AudioMonitor {
  getSnapshot: () => AudioVisualizerSnapshot;
  destroy: () => Promise<void>;
}

interface RecorderFormat {
  mimeType: string;
  extension: 'webm' | 'm4a';
}

const VISUALIZER_BAR_COUNT = 32;
const VISUALIZER_IDLE_LEVEL = 0.035;

const FORMATS: RecorderFormat[] = [
  { mimeType: 'audio/webm;codecs=opus', extension: 'webm' },
  { mimeType: 'audio/webm', extension: 'webm' },
  { mimeType: 'audio/mp4', extension: 'm4a' },
];

export async function startRecording(outputFormat: RecordingFormat): Promise<RecordingSession> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('当前环境不支持麦克风录音。');
  }

  if (typeof MediaRecorder === 'undefined') {
    throw new Error('当前环境不支持 MediaRecorder。');
  }

  const wavExportSupported = Boolean(getAudioContextConstructor());
  if (outputFormat === 'wav' && !wavExportSupported) {
    throw new Error('当前环境不支持导出 WAV 格式。');
  }

  const format = pickFormat(outputFormat);
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const audioMonitor = createAudioMonitor(stream);
  const recorder = format.mimeType
    ? new MediaRecorder(stream, { mimeType: format.mimeType })
    : new MediaRecorder(stream);
  const shouldExportWav = outputFormat === 'wav' || (outputFormat === 'auto' && wavExportSupported);

  const chunks: BlobPart[] = [];
  recorder.addEventListener('dataavailable', (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  });

  recorder.start();

  return {
    mimeType: shouldExportWav ? 'audio/wav' : recorder.mimeType || format.mimeType || getMimeTypeFromExtension(format.extension),
    extension: shouldExportWav ? 'wav' : format.extension,
    getVisualizerSnapshot: () => audioMonitor.getSnapshot(),
    stop: () =>
      new Promise<Blob>((resolve, reject) => {
        recorder.addEventListener(
          'stop',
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
          { once: true },
        );

        recorder.addEventListener(
          'error',
          async (event) => {
            await audioMonitor.destroy();
            stopTracks(stream);
            reject(event.error ?? new Error('录音失败。'));
          },
          { once: true },
        );

        recorder.stop();
      }),
    cancel: () => {
      void audioMonitor.destroy();
      if (recorder.state !== 'inactive') recorder.stop();
      stopTracks(stream);
    },
  };
}

export async function blobToArrayBuffer(blob: Blob): Promise<ArrayBuffer> {
  return await blob.arrayBuffer();
}

export function buildAudioFilename(prefix: string, extension: string): string {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  return `${prefix}-${stamp}.${extension}`;
}

function pickFormat(outputFormat: RecordingFormat): RecorderFormat {
  if (outputFormat === 'webm') {
    return pickFirstSupportedFormat(['webm'], '当前环境不支持 WebM 录音。');
  }

  if (outputFormat === 'm4a') {
    return pickFirstSupportedFormat(['m4a'], '当前环境不支持 M4A / MP4 录音。');
  }

  return pickFirstSupportedFormat(['webm', 'm4a'], '当前环境没有可用的录音编码格式。');
}

function pickFirstSupportedFormat(
  extensions: RecorderFormat['extension'][],
  unsupportedMessage: string,
): RecorderFormat {
  for (const extension of extensions) {
    for (const format of FORMATS) {
      if (format.extension === extension && MediaRecorder.isTypeSupported(format.mimeType)) {
        return format;
      }
    }
  }

  throw new Error(unsupportedMessage);
}

function getMimeTypeFromExtension(extension: RecorderFormat['extension']): string {
  return extension === 'm4a' ? 'audio/mp4' : 'audio/webm';
}

function getAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof AudioContext !== 'undefined') return AudioContext;

  const browserWindow = window as typeof window & { webkitAudioContext?: AudioContextConstructor };
  return browserWindow.webkitAudioContext ?? null;
}

function createAudioMonitor(stream: MediaStream): AudioMonitor {
  const AudioContextCtor = getAudioContextConstructor();
  if (!AudioContextCtor) {
    return {
      getSnapshot: () => ({ level: 0, waveform: new Array(VISUALIZER_BAR_COUNT).fill(VISUALIZER_IDLE_LEVEL) }),
      destroy: async () => undefined,
    };
  }

  const audioContext = new AudioContextCtor();
  const source = audioContext.createMediaStreamSource(stream);
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.74;
  source.connect(analyser);
  void audioContext.resume().catch(() => undefined);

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
        smoothedWaveform[index] = next > previous
          ? previous * 0.32 + next * 0.68
          : previous * 0.82 + next * 0.18;
      }

      return {
        level: smoothedLevel,
        waveform: [...smoothedWaveform],
      };
    },
    destroy: async () => {
      if (destroyed) return;
      destroyed = true;
      source.disconnect();
      analyser.disconnect();
      await audioContext.close().catch(() => undefined);
    },
  };
}

async function convertBlobToWav(blob: Blob): Promise<Blob> {
  const AudioContextCtor = getAudioContextConstructor();
  if (!AudioContextCtor) throw new Error('当前环境不支持音频转码。');

  const audioContext = new AudioContextCtor();

  try {
    const encoded = await blob.arrayBuffer();
    const decoded = await audioContext.decodeAudioData(encoded.slice(0));
    return new Blob([encodeWav(decoded)], { type: 'audio/wav' });
  } finally {
    await audioContext.close();
  }
}

function encodeWav(audioBuffer: AudioBuffer): ArrayBuffer {
  const channels = Array.from({ length: audioBuffer.numberOfChannels }, (_, index) => audioBuffer.getChannelData(index));
  const bytesPerSample = 2;
  const dataSize = audioBuffer.length * audioBuffer.numberOfChannels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, audioBuffer.numberOfChannels, true);
  view.setUint32(24, audioBuffer.sampleRate, true);
  view.setUint32(28, audioBuffer.sampleRate * audioBuffer.numberOfChannels * bytesPerSample, true);
  view.setUint16(32, audioBuffer.numberOfChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let sampleIndex = 0; sampleIndex < audioBuffer.length; sampleIndex += 1) {
    for (const channel of channels) {
      const sample = Math.max(-1, Math.min(1, channel[sampleIndex] ?? 0));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += bytesPerSample;
    }
  }

  return buffer;
}

function writeAscii(view: DataView, offset: number, value: string): void {
  for (let index = 0; index < value.length; index += 1) {
    view.setUint8(offset + index, value.charCodeAt(index));
  }
}

function stopTracks(stream: MediaStream): void {
  stream.getTracks().forEach((track) => track.stop());
}

