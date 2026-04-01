import type { ShiningPillsRecord } from './shining-pills';

export interface ArchiveFileLike {
  path: string;
  stat: {
    mtime: number;
  };
}

export function getShiningPillsArchiveRoot(audioFolder: string): string {
  return normalizeVaultPath(`${audioFolder}/transcription`);
}

export function getShiningPillsArchiveFolderPath(audioPath: string, createdAt: string): string {
  const audioFolder = getParentFolderPath(audioPath);
  return normalizeVaultPath(`${audioFolder}/transcription/${getArchiveDateFolder(createdAt)}`);
}

export function getShiningPillsArchiveNotePath(record: Pick<ShiningPillsRecord, 'audioPath' | 'createdAt' | 'audioBaseName' | 'id'>): string {
  const archiveFolder = getShiningPillsArchiveFolderPath(record.audioPath, record.createdAt);
  const fileBaseName = record.audioBaseName.trim().length > 0 ? record.audioBaseName : record.id;
  return normalizeVaultPath(`${archiveFolder}/${fileBaseName}.md`);
}

export function listRecentShiningPillsArchiveFiles<T extends ArchiveFileLike>(
  files: readonly T[],
  audioFolder: string,
  limit: number,
): T[] {
  const archiveRoot = `${getShiningPillsArchiveRoot(audioFolder)}/`;
  const normalizedLimit = Number.isFinite(limit) ? Math.max(1, Math.floor(limit)) : 8;

  return [...files]
    .filter((file) => file.path.startsWith(archiveRoot) && file.path.toLowerCase().endsWith('.md'))
    .sort((left, right) => right.stat.mtime - left.stat.mtime)
    .slice(0, normalizedLimit);
}

export function getArchiveDateFromPath(path: string, audioFolder: string): string | null {
  const archiveRoot = `${getShiningPillsArchiveRoot(audioFolder)}/`;
  if (!path.startsWith(archiveRoot)) return null;

  const relativePath = path.slice(archiveRoot.length);
  const [dateFolder] = relativePath.split('/');
  return dateFolder?.trim().length ? dateFolder : null;
}

function getParentFolderPath(path: string): string {
  const normalizedPath = normalizeVaultPath(path);
  const lastSlash = normalizedPath.lastIndexOf('/');
  return lastSlash >= 0 ? normalizedPath.slice(0, lastSlash) : '';
}

function normalizeVaultPath(path: string): string {
  return path.replace(/\\/gu, '/').replace(/\/+/gu, '/').replace(/(^|\/)\.\//gu, '$1').replace(/\/$/u, '');
}

function getArchiveDateFolder(createdAt: string): string {
  const isoDateMatch = createdAt.match(/^(\d{4}-\d{2}-\d{2})/u);
  if (isoDateMatch) return isoDateMatch[1];

  const parsed = new Date(createdAt);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString().slice(0, 10) : parsed.toISOString().slice(0, 10);
}