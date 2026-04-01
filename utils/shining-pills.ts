import type { EffectiveTranscriptionTransportMode, TranscriptionResult } from './transcribe';

export const SHINING_PILLS_CODE_BLOCK_LANGUAGE = 'shining-pills';

export interface ShiningPillsRecord {
  type: 'shining-pills';
  version: 1;
  id: string;
  createdAt: string;
  audioPath: string;
  audioFileName: string;
  audioBaseName: string;
  mimeType: string;
  vaultName: string;
  transcript: string;
  language?: string;
  transcriptionProvider: string;
  transportMode: EffectiveTranscriptionTransportMode;
}

export interface ShiningPillsCodeBlockLocation {
  record: ShiningPillsRecord;
  blockStartLine: number;
  blockEndLine: number;
}

interface ShiningPillsLineRange {
  startLine: number;
  endLineExclusive: number;
}

export interface CreateShiningPillsRecordOptions {
  audioPath: string;
  mimeType: string;
  vaultName: string;
  transcription: TranscriptionResult;
  createdAt?: Date;
}

export function createShiningPillsRecord(options: CreateShiningPillsRecordOptions): ShiningPillsRecord {
  const createdAt = options.createdAt ?? new Date();
  const audioFileName = options.audioPath.split('/').pop() ?? options.audioPath;
  const audioBaseName = audioFileName.replace(/\.[^./]+$/u, '');

  return {
    type: 'shining-pills',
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
    transportMode: options.transcription.transportMode,
  };
}

export function formatShiningPillsOutput(record: ShiningPillsRecord): string {
  return `${serializeShiningPillsBlock(record)}\n\n`;
}

export function serializeShiningPillsBlock(record: ShiningPillsRecord): string {
  return `\`\`\`${SHINING_PILLS_CODE_BLOCK_LANGUAGE}\n${JSON.stringify(record, null, 2)}\n\`\`\``;
}

export function parseShiningPillsRecord(source: string): ShiningPillsRecord {
  let parsed: unknown;

  try {
    parsed = JSON.parse(source);
  } catch {
    throw new Error('shining-pills 数据块不是合法的 JSON。');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('shining-pills 数据块缺少对象结构。');
  }

  const record = parsed as Partial<ShiningPillsRecord> & Record<string, unknown>;
  const audioPath = typeof record.audioPath === 'string' ? record.audioPath : '';
  const audioFileName = typeof record.audioFileName === 'string' && record.audioFileName.trim().length > 0
    ? record.audioFileName
    : audioPath.split('/').pop() ?? audioPath;
  const audioBaseName = typeof record.audioBaseName === 'string' && record.audioBaseName.trim().length > 0
    ? record.audioBaseName
    : audioFileName.replace(/\.[^./]+$/u, '');

  if (record.type !== 'shining-pills') {
    throw new Error('当前代码块不是 shining-pills 结构化数据。');
  }

  if (record.version !== 1) {
    throw new Error(`暂不支持 shining-pills v${String(record.version ?? 'unknown')}。`);
  }

  if (!audioPath) {
    throw new Error('shining-pills 数据块缺少 audioPath。');
  }

  return {
    type: 'shining-pills',
    version: 1,
    id: typeof record.id === 'string' && record.id.trim().length > 0
      ? record.id
      : buildShiningPillsId(audioBaseName, new Date()),
    createdAt: typeof record.createdAt === 'string' && record.createdAt.trim().length > 0
      ? record.createdAt
      : new Date().toISOString(),
    audioPath,
    audioFileName,
    audioBaseName,
    mimeType: typeof record.mimeType === 'string' && record.mimeType.trim().length > 0
      ? record.mimeType
      : guessMimeTypeFromAudioPath(audioPath),
    vaultName: typeof record.vaultName === 'string' ? record.vaultName : '',
    transcript: typeof record.transcript === 'string' ? record.transcript : '',
    language: typeof record.language === 'string' && record.language.trim().length > 0 ? record.language : undefined,
    transcriptionProvider: typeof record.transcriptionProvider === 'string' && record.transcriptionProvider.trim().length > 0
      ? record.transcriptionProvider
      : 'unknown',
    transportMode: record.transportMode === 'path' || record.transportMode === 'upload'
      ? record.transportMode
      : 'upload',
  };
}

export function updateShiningPillsRecord(record: ShiningPillsRecord, transcription: TranscriptionResult): ShiningPillsRecord {
  return {
    ...record,
    transcript: transcription.text.trim(),
    language: transcription.language,
    transcriptionProvider: transcription.providerId,
    transportMode: transcription.transportMode,
  };
}

export function findShiningPillsCodeBlockAtLine(lines: string[], lineNumber: number): ShiningPillsCodeBlockLocation | null {
  for (const block of iterateShiningPillsCodeBlocks(lines)) {
    if (lineNumber >= block.blockStartLine && lineNumber <= block.blockEndLine) return block;
  }

  return null;
}

export function findFirstShiningPillsRecordInMarkdown(content: string): ShiningPillsRecord | null {
  const lines = content.split('\n');
  for (const block of iterateShiningPillsCodeBlocks(lines)) {
    return block.record;
  }

  return null;
}

function findShiningPillsCodeBlockById(lines: string[], recordId: string): ShiningPillsCodeBlockLocation | null {
  for (const block of iterateShiningPillsCodeBlocks(lines)) {
    if (block.record.id === recordId) return block;
  }

  return null;
}

export function replaceShiningPillsEntryInMarkdown(content: string, recordId: string, replacement: string): {
  content: string;
  replaced: boolean;
} {
  const lines = content.split('\n');
  const block = findShiningPillsCodeBlockById(lines, recordId);
  if (!block) return { content, replaced: false };

  const range = findShiningPillsEntryRange(block.blockStartLine, block.blockEndLine, lines);
  const replacementLines = replacement.split('\n');
  return {
    content: [
      ...lines.slice(0, range.startLine),
      ...replacementLines,
      ...lines.slice(range.endLineExclusive),
    ].join('\n'),
    replaced: true,
  };
}

function buildShiningPillsId(audioBaseName: string, createdAt: Date): string {
  const slug = audioBaseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, '-')
    .replace(/^-+|-+$/gu, '');
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${slug || 'shining-pills'}-${createdAt.getTime().toString(36)}-${randomPart}`;
}

function *iterateShiningPillsCodeBlocks(lines: string[]): Generator<ShiningPillsCodeBlockLocation> {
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
        record: parseShiningPillsRecord(lines.slice(line + 1, blockEndLine).join('\n')),
        blockStartLine: line,
        blockEndLine,
      };
    } catch {
      // Ignore malformed blocks and continue scanning.
    }

    line = blockEndLine;
  }
}

function findShiningPillsEntryRange(
  blockStartLine: number,
  blockEndLine: number,
  lines: string[],
): ShiningPillsLineRange {
  return {
    startLine: blockStartLine,
    endLineExclusive: consumeTrailingBlankLines(lines, blockEndLine + 1),
  };
}

function isShiningPillsFenceStart(line: string | undefined): boolean {
  return /^```shining-pills\s*$/u.test(line?.trim() ?? '');
}

function isCodeFenceEnd(line: string | undefined): boolean {
  return /^```\s*$/u.test(line?.trim() ?? '');
}

function isBlankLine(line: string | undefined): boolean {
  return !line || line.trim().length === 0;
}

function consumeTrailingBlankLines(lines: string[], startLine: number): number {
  let cursor = startLine;
  while (cursor < lines.length && isBlankLine(lines[cursor])) cursor += 1;
  return cursor;
}

function guessMimeTypeFromAudioPath(audioPath: string): string {
  const extension = audioPath.split('.').pop()?.toLowerCase();
  switch (extension) {
    case 'wav':
      return 'audio/wav';
    case 'm4a':
    case 'mp4':
      return 'audio/mp4';
    case 'webm':
      return 'audio/webm';
    case 'mp3':
      return 'audio/mpeg';
    default:
      return 'application/octet-stream';
  }
}