import { requestUrl, type RequestUrlResponse } from 'obsidian';
import type { TranscriptionRequestMode } from '../settings';

interface BaseTranscriptionTransportPayload {
  audioFileName: string;
  mimeType: string;
  vaultName: string;
}

interface PathTranscriptionPayload extends BaseTranscriptionTransportPayload {
  mode: 'path';
  audioPath: string;
}

interface UploadTranscriptionPayload extends BaseTranscriptionTransportPayload {
  mode: 'upload';
  audioData: ArrayBuffer;
}

type TranscriptionTransportPayload = PathTranscriptionPayload | UploadTranscriptionPayload;

export type EffectiveTranscriptionTransportMode = 'path' | 'upload';

export interface TranscriptionInput {
  audioPath: string;
  audioFileName: string;
  mimeType: string;
  vaultName: string;
  audioData: ArrayBuffer;
  desktopAudioPath: string | null;
  configuredMode: TranscriptionRequestMode;
  isDesktopApp: boolean;
  preferPathForLocalService: boolean;
}

export interface TranscriptionResult {
  text: string;
  language?: string;
  providerId: string;
  transportMode: EffectiveTranscriptionTransportMode;
}

export interface TranscriptionProvider {
  readonly id: string;
  transcribe(input: TranscriptionInput): Promise<TranscriptionResult>;
  probe(): Promise<boolean>;
}

interface RawTranscriptionResponse {
  text?: string;
  language?: string;
  error?: string;
}

class HttpTranscriptionProvider implements TranscriptionProvider {
  readonly id = 'http-local-service';

  constructor(private readonly serviceUrl: string) {}

  async transcribe(input: TranscriptionInput): Promise<TranscriptionResult> {
    const transportMode = resolveEffectiveTranscriptionTransportMode(input.configuredMode, {
      isDesktopApp: input.isDesktopApp,
      hasDesktopAbsolutePath: Boolean(input.desktopAudioPath),
      preferPathForLocalService: input.preferPathForLocalService,
    });

    if (transportMode === 'path' && !input.desktopAudioPath) {
      throw new Error('当前转写请求模式为“发送文件路径”，但当前 vault 不是桌面文件系统目录。请改用“上传音频”或“自动选择”。');
    }

    const payload: TranscriptionTransportPayload = transportMode === 'path'
      ? {
          mode: 'path',
          audioPath: input.desktopAudioPath as string,
          audioFileName: input.audioFileName,
          mimeType: input.mimeType,
          vaultName: input.vaultName,
        }
      : {
          mode: 'upload',
          audioData: input.audioData,
          audioFileName: input.audioFileName,
          mimeType: input.mimeType,
          vaultName: input.vaultName,
        };

    const response = payload.mode === 'upload'
      ? await requestBinaryTranscription(this.serviceUrl, payload)
      : await requestPathTranscription(this.serviceUrl, payload);

    const data = getRawTranscriptionResponse(response);
    if (response.status >= 400) {
      const fallbackMessage = payload.mode === 'upload'
        ? `转写服务返回 ${response.status}。当前后端可能尚未支持音频上传模式。`
        : `转写服务返回 ${response.status}`;
      throw new Error(data?.error ?? fallbackMessage);
    }

    if (!data?.text?.trim()) {
      throw new Error('转写服务未返回 text 字段。');
    }

    return {
      text: data.text.trim(),
      language: data.language,
      providerId: this.id,
      transportMode,
    };
  }

  async probe(): Promise<boolean> {
    const url = this.serviceUrl.trim();
    if (!url) return false;

    try {
      const response = await requestUrl({ url, method: 'GET', throw: false });
      return response.status < 500;
    } catch {
      return false;
    }
  }
}

export function createTranscriptionProvider(serviceUrl: string): TranscriptionProvider {
  return new HttpTranscriptionProvider(serviceUrl);
}

export async function transcribeAudio(serviceUrl: string, input: TranscriptionInput): Promise<TranscriptionResult> {
  return await createTranscriptionProvider(serviceUrl).transcribe(input);
}

export async function probeTranscriptionService(serviceUrl: string): Promise<boolean> {
  return await createTranscriptionProvider(serviceUrl).probe();
}

export function resolveEffectiveTranscriptionTransportMode(
  configuredMode: TranscriptionRequestMode,
  options: {
    isDesktopApp: boolean;
    hasDesktopAbsolutePath: boolean;
    preferPathForLocalService: boolean;
  },
): EffectiveTranscriptionTransportMode {
  if (configuredMode === 'path') return 'path';
  if (configuredMode === 'upload') return 'upload';

  return options.isDesktopApp && options.hasDesktopAbsolutePath && options.preferPathForLocalService
    ? 'path'
    : 'upload';
}

async function requestPathTranscription(
  serviceUrl: string,
  payload: PathTranscriptionPayload,
): Promise<RequestUrlResponse> {
  return await requestUrl({
    url: serviceUrl,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      audioPath: payload.audioPath,
      audioFileName: payload.audioFileName,
      mimeType: payload.mimeType,
      vaultName: payload.vaultName,
    }),
    throw: false,
  });
}

async function requestBinaryTranscription(
  serviceUrl: string,
  payload: UploadTranscriptionPayload,
): Promise<RequestUrlResponse> {
  const url = new URL(serviceUrl);
  url.searchParams.set('mode', 'upload');
  url.searchParams.set('audioFileName', payload.audioFileName);
  url.searchParams.set('mimeType', payload.mimeType);
  url.searchParams.set('vaultName', payload.vaultName);

  return await requestUrl({
    url: url.toString(),
    method: 'POST',
    headers: {
      'Content-Type': payload.mimeType || 'application/octet-stream',
      'X-Voice-Note-Transport': 'binary',
    },
    body: payload.audioData,
    throw: false,
  });
}

function getRawTranscriptionResponse(response: RequestUrlResponse): RawTranscriptionResponse {
  if (response.json && typeof response.json === 'object') {
    return response.json as RawTranscriptionResponse;
  }

  if (response.text?.trim()) {
    try {
      return JSON.parse(response.text) as RawTranscriptionResponse;
    } catch {
      return { error: response.text.trim() };
    }
  }

  return {};
}

export async function waitForTranscriptionService(
  serviceUrl: string,
  timeoutMs: number,
  pollIntervalMs = 750,
): Promise<void> {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    if (await probeTranscriptionService(serviceUrl)) return;
    await delay(pollIntervalMs);
  }

  throw new Error(`本地转写服务在 ${Math.ceil(timeoutMs / 1000)} 秒内未就绪。`);
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

