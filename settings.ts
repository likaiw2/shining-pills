export type RecordingFormat = 'auto' | 'wav' | 'webm' | 'm4a';
export type TranscriptionRequestMode = 'auto' | 'path' | 'upload';

export interface ShiningPillsSettings {
  serviceUrl: string;
  transcriptionRequestMode: TranscriptionRequestMode;
  autoStartService: boolean;
  serviceLaunchCommand: string;
  serviceWorkingDirectory: string;
  serviceStartupTimeoutSeconds: number;
  audioFolder: string;
  filePrefix: string;
  recordingFormat: RecordingFormat;
}

export const DEFAULT_SETTINGS: ShiningPillsSettings = {
  serviceUrl: 'http://127.0.0.1:8000/transcribe',
  transcriptionRequestMode: 'auto',
  autoStartService: false,
  serviceLaunchCommand: '',
  serviceWorkingDirectory: '',
  serviceStartupTimeoutSeconds: 180,
  audioFolder: 'Shining Pills/Audio',
  filePrefix: 'shining-pills',
  recordingFormat: 'wav',
};

export function normalizeShiningPillsSettings(
  data: Partial<ShiningPillsSettings> | null | undefined,
): ShiningPillsSettings {
  const merged = { ...DEFAULT_SETTINGS, ...(data ?? {}) };
  const transcriptionRequestMode = isTranscriptionRequestMode(merged.transcriptionRequestMode)
    ? merged.transcriptionRequestMode
    : DEFAULT_SETTINGS.transcriptionRequestMode;

  return {
    serviceUrl: typeof merged.serviceUrl === 'string' ? merged.serviceUrl : DEFAULT_SETTINGS.serviceUrl,
    transcriptionRequestMode,
    autoStartService: Boolean(merged.autoStartService),
    serviceLaunchCommand: typeof merged.serviceLaunchCommand === 'string'
      ? merged.serviceLaunchCommand
      : DEFAULT_SETTINGS.serviceLaunchCommand,
    serviceWorkingDirectory: typeof merged.serviceWorkingDirectory === 'string'
      ? merged.serviceWorkingDirectory
      : DEFAULT_SETTINGS.serviceWorkingDirectory,
    serviceStartupTimeoutSeconds: Number.isFinite(merged.serviceStartupTimeoutSeconds)
      ? merged.serviceStartupTimeoutSeconds
      : DEFAULT_SETTINGS.serviceStartupTimeoutSeconds,
    audioFolder: typeof merged.audioFolder === 'string' && merged.audioFolder.trim().length > 0
      ? merged.audioFolder.trim()
      : DEFAULT_SETTINGS.audioFolder,
    filePrefix: typeof merged.filePrefix === 'string' && merged.filePrefix.trim().length > 0
      ? merged.filePrefix.trim()
      : DEFAULT_SETTINGS.filePrefix,
    recordingFormat: isRecordingFormat(merged.recordingFormat)
      ? merged.recordingFormat
      : DEFAULT_SETTINGS.recordingFormat,
  };
}

function isTranscriptionRequestMode(value: unknown): value is TranscriptionRequestMode {
  return value === 'auto' || value === 'path' || value === 'upload';
}

function isRecordingFormat(value: unknown): value is RecordingFormat {
  return value === 'auto' || value === 'wav' || value === 'webm' || value === 'm4a';
}

