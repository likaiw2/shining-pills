import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_SETTINGS, normalizeShiningPillsSettings } from '../settings';
import {
  getArchiveDateFromPath,
  getShiningPillsArchiveNotePath,
  listRecentShiningPillsArchiveFiles,
} from '../utils/archive';
import {
  findFirstShiningPillsRecordInMarkdown,
  findShiningPillsCodeBlockAtLine,
  formatShiningPillsOutput,
  parseShiningPillsRecord,
  replaceShiningPillsEntryInMarkdown,
  serializeShiningPillsBlock,
  type ShiningPillsRecord,
} from '../utils/shining-pills';

const baseRecord: ShiningPillsRecord = {
  type: 'shining-pills',
  version: 1,
  id: 'shining-pills-fixed-id',
  createdAt: '2026-04-01T12:34:56.000Z',
  audioPath: 'Shining Pills/Audio/sample.wav',
  audioFileName: 'sample.wav',
  audioBaseName: 'sample',
  mimeType: 'audio/wav',
  vaultName: 'Test Vault',
  transcript: 'hello world',
  language: 'zh',
  transcriptionProvider: 'http-local-service',
  transportMode: 'upload',
};

test('parseShiningPillsRecord fills derived and fallback fields', () => {
  const record = parseShiningPillsRecord(JSON.stringify({
    type: 'shining-pills',
    version: 1,
    audioPath: 'Shining Pills/Audio/demo.mp3',
    transcript: 'demo text',
  }));

  assert.equal(record.audioFileName, 'demo.mp3');
  assert.equal(record.audioBaseName, 'demo');
  assert.equal(record.mimeType, 'audio/mpeg');
  assert.equal(record.transcriptionProvider, 'unknown');
  assert.equal(record.transportMode, 'upload');
  assert.equal(record.transcript, 'demo text');
  assert.match(record.id, /^demo-/u);
  assert.ok(Number.isFinite(Date.parse(record.createdAt)));
});

test('findShiningPillsCodeBlockAtLine ignores malformed blocks and finds valid ones', () => {
  const validBlockLines = serializeShiningPillsBlock(baseRecord).split('\n');
  const lines = [
    'Before',
    '```shining-pills',
    '{not valid json',
    '```',
    '',
    ...validBlockLines,
    'After',
  ];

  assert.equal(findShiningPillsCodeBlockAtLine(lines, 2), null);

  const block = findShiningPillsCodeBlockAtLine(lines, 7);
  assert.ok(block);
  assert.equal(block.record.id, baseRecord.id);
  assert.equal(block.blockStartLine, 5);
});

test('findFirstShiningPillsRecordInMarkdown returns the first valid structured block', () => {
  const content = [
    'Before',
    '',
    '```shining-pills',
    '{broken json',
    '```',
    '',
    formatShiningPillsOutput(baseRecord).trim(),
    '',
    'After',
  ].join('\n');

  const record = findFirstShiningPillsRecordInMarkdown(content);
  assert.ok(record);
  assert.equal(record.id, baseRecord.id);
  assert.equal(record.audioFileName, baseRecord.audioFileName);
});

test('formatShiningPillsOutput returns only the structured block', () => {
  const output = formatShiningPillsOutput(baseRecord);

  assert.match(output, /```shining-pills/u);
  assert.match(output, /"transcript": "hello world"/u);
  assert.doesNotMatch(output, /<!-- shining-pills:/u);
  assert.doesNotMatch(output, /!\[\[/u);
  assert.match(output, /```\n\n$/u);
});

test('replaceShiningPillsEntryInMarkdown replaces the matching structured block entry', () => {
  const original = `Intro\n\n${formatShiningPillsOutput(baseRecord)}Tail\n`;
  const replacement = formatShiningPillsOutput(
    {
      ...baseRecord,
      transcript: 'updated transcript',
      transcriptionProvider: 'mock-provider',
    },
  );

  const result = replaceShiningPillsEntryInMarkdown(original, baseRecord.id, replacement);

  assert.equal(result.replaced, true);
  assert.match(result.content, /Intro/u);
  assert.match(result.content, /Tail/u);
  assert.match(result.content, /updated transcript/u);
  assert.doesNotMatch(result.content, /hello world/u);
  assert.equal(countOccurrences(result.content, '```shining-pills'), 1);
});

test('replaceShiningPillsEntryInMarkdown replaces only the targeted block when multiple cards exist', () => {
  const anotherRecord = {
    ...baseRecord,
    id: 'shining-pills-other-id',
    transcript: 'keep me',
  };
  const content = [
    'Before',
    '',
    ...formatShiningPillsOutput(anotherRecord).trimEnd().split('\n'),
    '',
    ...formatShiningPillsOutput(baseRecord).trimEnd().split('\n'),
    '',
    'After',
  ].join('\n');

  const replacement = formatShiningPillsOutput(
    {
      ...baseRecord,
      transcript: 'replacement from block',
    },
  );

  const result = replaceShiningPillsEntryInMarkdown(content, baseRecord.id, replacement);

  assert.equal(result.replaced, true);
  assert.match(result.content, /replacement from block/u);
  assert.doesNotMatch(result.content, /hello world/u);
  assert.match(result.content, /keep me/u);
  assert.match(result.content, /Before\n\n```shining-pills/u);
  assert.match(result.content, /replacement from block[\s\S]*After/u);
});

test('normalizeShiningPillsSettings drops legacy template fields and keeps supported defaults', () => {
  const settings = normalizeShiningPillsSettings({
    ...DEFAULT_SETTINGS,
    transcriptionRequestMode: 'invalid-mode' as never,
    transcriptionTemplate: '{{transcript}}',
    includeStructuredDataBlock: false,
    transcriptionTarget: 'new-note',
    transcriptFolder: 'Shining Pills/Transcripts',
  } as Partial<typeof DEFAULT_SETTINGS>);

  assert.equal(settings.transcriptionRequestMode, DEFAULT_SETTINGS.transcriptionRequestMode);
  assert.equal(settings.audioFolder, DEFAULT_SETTINGS.audioFolder);
  assert.equal('transcriptionTemplate' in (settings as unknown as Record<string, unknown>), false);
  assert.equal('includeStructuredDataBlock' in (settings as unknown as Record<string, unknown>), false);
  assert.equal('transcriptionTarget' in (settings as unknown as Record<string, unknown>), false);
});

test('getShiningPillsArchiveNotePath builds the daily archive path from the audio file', () => {
  assert.equal(
    getShiningPillsArchiveNotePath(baseRecord),
    'Shining Pills/Audio/transcription/2026-04-01/sample.md',
  );
});

test('listRecentShiningPillsArchiveFiles keeps only archive markdown files and sorts by mtime desc', () => {
  const files = [
    { path: 'Shining Pills/Audio/transcription/2026-04-01/older.md', stat: { mtime: 100 } },
    { path: 'Shining Pills/Audio/transcription/2026-04-02/newer.md', stat: { mtime: 300 } },
    { path: 'Shining Pills/Audio/transcription/2026-04-03/skip.txt', stat: { mtime: 400 } },
    { path: 'Elsewhere/transcription/2026-04-04/outside.md', stat: { mtime: 500 } },
    { path: 'Shining Pills/Audio/transcription/2026-04-02/middle.md', stat: { mtime: 200 } },
  ];

  const recent = listRecentShiningPillsArchiveFiles(files, 'Shining Pills/Audio', 2);
  assert.deepEqual(recent.map((file) => file.path), [
    'Shining Pills/Audio/transcription/2026-04-02/newer.md',
    'Shining Pills/Audio/transcription/2026-04-02/middle.md',
  ]);
  assert.equal(
    getArchiveDateFromPath('Shining Pills/Audio/transcription/2026-04-02/newer.md', 'Shining Pills/Audio'),
    '2026-04-02',
  );
});

function countOccurrences(content: string, needle: string): number {
  return content.split(needle).length - 1;
}