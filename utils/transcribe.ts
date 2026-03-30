import { requestUrl } from 'obsidian';

export interface TranscriptionPayload {
  audioPath: string;
  audioFileName: string;
  mimeType: string;
  vaultName: string;
}

export interface TranscriptionResult {
  text: string;
  language?: string;
}

interface RawTranscriptionResponse {
  text?: string;
  language?: string;
  error?: string;
}

export async function transcribeAudio(
  serviceUrl: string,
  payload: TranscriptionPayload,
): Promise<TranscriptionResult> {
  const response = await requestUrl({
    url: serviceUrl,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = response.json as RawTranscriptionResponse;
  if (response.status >= 400) {
    throw new Error(data?.error ?? `转写服务返回 ${response.status}`);
  }

  if (!data?.text?.trim()) {
    throw new Error('转写服务未返回 text 字段。');
  }

  return {
    text: data.text.trim(),
    language: data.language,
  };
}

export async function probeTranscriptionService(serviceUrl: string): Promise<boolean> {
  const url = serviceUrl.trim();
  if (!url) return false;

  try {
    await requestUrl({ url, method: 'GET' });
    return true;
  } catch {
    return false;
  }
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

