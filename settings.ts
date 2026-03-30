export type TranscriptionTarget = 'cursor' | 'new-note';
export type RecordingFormat = 'auto' | 'wav' | 'webm' | 'm4a';

export interface VoiceNoteSettings {
  serviceUrl: string;
  autoStartService: boolean;
  serviceLaunchCommand: string;
  serviceWorkingDirectory: string;
  serviceStartupTimeoutSeconds: number;
  audioFolder: string;
  transcriptFolder: string;
  filePrefix: string;
  recordingFormat: RecordingFormat;
  transcriptionTarget: TranscriptionTarget;
  includeTimestamp: boolean;
  includeAudioLink: boolean;
}

export const DEFAULT_SETTINGS: VoiceNoteSettings = {
  serviceUrl: 'http://127.0.0.1:8000/transcribe',
  autoStartService: false,
  serviceLaunchCommand: '',
  serviceWorkingDirectory: '',
  serviceStartupTimeoutSeconds: 180,
  audioFolder: 'Voice Notes/Audio',
  transcriptFolder: 'Voice Notes/Transcripts',
  filePrefix: 'voice-note',
  recordingFormat: 'wav',
  transcriptionTarget: 'cursor',
  includeTimestamp: true,
  includeAudioLink: true,
};

export function formatTranscriptionOutput(
  text: string,
  audioPath: string,
  settings: VoiceNoteSettings,
): string {
  const lines: string[] = [];

  if (settings.includeTimestamp) {
    lines.push(`> [!voice-note] ${new Date().toLocaleString()}`);
  }

  if (settings.includeAudioLink) {
    lines.push(`![[${audioPath}]]`);
  }

  lines.push(text.trim());
  return `${lines.join('\n')}\n\n`;
}

