# Shining Pills

**English** | [简体中文](README_zh.md)

Shining Pills is an Obsidian plugin for fast voice capture and local transcription workflows.

It records audio inside your vault, sends the recording to your own HTTP transcription service, inserts the transcript into the current note, and archives a dated Markdown copy for later review.

> **Desktop only for now**
>
> Shining Pills currently supports **Obsidian Desktop only**. Mobile support is planned, but the current public release should be treated as desktop-only.

## Why use it

- Capture ideas, meeting notes, and quick thoughts without leaving Obsidian
- Keep a dated transcription archive in your vault
- Insert the same result directly into the note you are editing
- Use your own local Whisper / Faster-Whisper / ASR backend for a privacy-friendly workflow

## Features

- One-click start / stop recording
- Floating recording panel with live waveform and input level feedback
- Audio saved into a configurable folder inside the vault
- Automatic transcription through a local HTTP service
- Dated Markdown archive under `Audio/transcription/YYYY-MM-DD/`
- Structured `shining-pills` card inserted into the current note
- Completion notice with a shortcut to open the archived note
- “Recent transcriptions” list for quickly reopening the latest archives
- Optional auto-start of a local backend service on desktop

## How it works

1. Start recording in Obsidian.
2. Shining Pills saves the audio file into your vault.
3. The plugin sends the recording to your configured transcription service.
4. The transcript is written in two places:
   - the current note at the cursor position
   - a dated archive note under `Audio/transcription/YYYY-MM-DD/`

## Installation

### Community Plugins

After the plugin is approved in the Obsidian Community Plugins directory, search for `Shining Pills` in **Settings → Community plugins**.

### Manual installation

Copy these files into:

`<your-vault>/.obsidian/plugins/shining-pills/`

- `manifest.json`
- `main.js`
- `styles.css`

Then enable **Shining Pills** in Obsidian.

## Quick start

1. Install and enable the plugin.
2. Deploy a local transcription service.
   - Setup guide: [Local Whisper / Faster-Whisper setup](docs/setup-whisper.md)
3. Set `serviceUrl` in the plugin settings.
   - Same machine example: `http://127.0.0.1:8000/transcribe`
   - Another machine on your LAN: `http://<server-ip>:8000/transcribe`
4. If you want desktop auto-start, also configure the launch command and working directory.
5. Start recording from the ribbon icon or command palette.
6. Stop recording and wait for transcription to finish.

## Service compatibility

Shining Pills does **not** bundle any speech-to-text model.

You need to provide your own compatible HTTP endpoint, for example with:

- Whisper
- Faster-Whisper
- FunASR
- or your own transcription service

The plugin supports two transport modes:

- `path`: sends the desktop absolute file path to the backend
- `upload`: uploads audio bytes directly to the backend

If your backend runs on the **same desktop machine** and can read the same files, `auto` or `path` is usually best.

If your backend runs on **another machine** or cannot read Obsidian's local file path, use `upload`.

## Privacy

- Audio is saved in your local vault first
- Recordings are only sent to the `serviceUrl` you configure
- Whether data leaves your machine depends entirely on that service URL
- If you use a localhost backend, transcription can stay fully local

## Current limitations

- Desktop only in the current release
- A working transcription service is required
- Startup time depends on the backend and model size
- Different backends may vary in language support, speed, and audio format handling

## Roadmap

- Mobile support as soon as the workflow is stable there
- Better recent-transcription management
- Richer card interactions in reading view
- More ready-to-use local ASR backend examples

## Development

Install dependencies:

```bash
npm install
```

Run the development build:

```bash
npm run dev
```

Type-check:

```bash
npm run check
```

Run tests:

```bash
npm test
```

Build for production:

```bash
npm run build
```

## License

MIT
