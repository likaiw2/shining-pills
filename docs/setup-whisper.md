# Local Whisper / Faster-Whisper setup for Shining Pills

**English** | [简体中文](setup-whisper.zh.md)

This guide helps you set up a **local HTTP transcription service** that works with Shining Pills.

If you follow the steps below, your plugin `serviceUrl` will usually be:

`http://127.0.0.1:8000/transcribe`

## What this guide provides

- A local `FastAPI` server
- A `faster-whisper` backend
- Support for both request modes used by Shining Pills:
  - `path` mode
  - `upload` mode
- A health check on `GET /transcribe`

## Before you start

- Recommended: Python `3.10+`
- Recommended for first setup: start on the **same desktop machine** where Obsidian runs
- Current plugin release is **desktop only**, even though the backend example supports upload mode as well

## 1. Create a small backend folder

```bash
mkdir shining-pills-whisper-server
cd shining-pills-whisper-server
python3 -m venv .venv
source .venv/bin/activate
```

On Windows PowerShell, use:

```powershell
.venv\Scripts\Activate.ps1
```

## 2. Install dependencies

```bash
pip install fastapi uvicorn faster-whisper
```

If `faster-whisper` asks for additional runtime libraries in your environment, follow its installation notes.

## 3. Create `server.py`

```python
from __future__ import annotations

import mimetypes
import os
import tempfile
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel
from faster_whisper import WhisperModel

app = FastAPI(title="Shining Pills Whisper Server")
model = WhisperModel(
    os.getenv("WHISPER_MODEL", "small"),
    device=os.getenv("WHISPER_DEVICE", "cpu"),
    compute_type=os.getenv("WHISPER_COMPUTE_TYPE", "int8"),
)


class PathPayload(BaseModel):
    audioPath: str
    audioFileName: str | None = None
    mimeType: str | None = None
    vaultName: str | None = None


@app.get("/transcribe")
async def probe() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/transcribe")
async def transcribe(request: Request) -> dict[str, str]:
    mode = request.query_params.get("mode")
    transport = request.headers.get("X-Voice-Note-Transport", "")

    if mode == "upload" or transport.lower() == "binary":
        audio = await request.body()
        if not audio:
            raise HTTPException(status_code=400, detail="Empty audio body")

        mime_type = request.query_params.get("mimeType") or "application/octet-stream"
        suffix = mimetypes.guess_extension(mime_type) or ".bin"

        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp:
            temp.write(audio)
            temp_path = temp.name

        try:
            return transcribe_file(temp_path)
        finally:
            Path(temp_path).unlink(missing_ok=True)

    payload = PathPayload.model_validate(await request.json())
    audio_path = Path(payload.audioPath)
    if not audio_path.exists():
        raise HTTPException(status_code=404, detail=f"Audio file not found: {audio_path}")

    return transcribe_file(str(audio_path))


def transcribe_file(audio_path: str) -> dict[str, str]:
    segments, info = model.transcribe(audio_path, vad_filter=True)
    text = "".join(segment.text for segment in segments).strip()
    if not text:
        raise HTTPException(status_code=422, detail="No speech detected")

    return {
        "text": text,
        "language": info.language or "",
    }
```

## 4. Start the server

```bash
WHISPER_MODEL=small WHISPER_DEVICE=cpu .venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8000
```

Notes:

- The first startup may download the model and take a while.
- If you want higher accuracy, try `medium` or `large-v3`, but startup and transcription will be slower.
- For CPU-only machines, `small` is a good first choice.

## 5. Verify that the server is reachable

Open this URL in a browser:

`http://127.0.0.1:8000/transcribe`

You should get a small JSON response such as:

```json
{"status":"ok"}
```

At this point, your Shining Pills `serviceUrl` is:

`http://127.0.0.1:8000/transcribe`

## 6. Configure Shining Pills

Recommended settings when the backend runs on the **same desktop machine**:

- **Service URL**: `http://127.0.0.1:8000/transcribe`
- **Transcription request mode**: `Auto` or `Path`
- **Auto-start local Python service**: optional
- **Service launch command**:
  `.venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8000`
- **Service working directory**: the folder where `server.py` lives

If the backend runs on **another machine**, use:

- **Service URL**: `http://<server-ip>:8000/transcribe`
- **Transcription request mode**: `Upload`

## How Shining Pills talks to the backend

### Path mode

Shining Pills sends a `POST` JSON body like this:

```json
{
  "audioPath": "/absolute/path/to/your/vault/Shining Pills/Audio/example.wav",
  "audioFileName": "example.wav",
  "mimeType": "audio/wav",
  "vaultName": "MyVault"
}
```

Use this mode only when the backend can read the same absolute file path.

### Upload mode

Shining Pills sends:

- raw audio bytes in the request body
- query params including `mode=upload`, `audioFileName`, `mimeType`, `vaultName`
- header `X-Voice-Note-Transport: binary`

Use this mode when the backend is remote or cannot access Obsidian's local file path.

## Troubleshooting

### The plugin says it cannot reach the service

- Make sure `GET http://127.0.0.1:8000/transcribe` returns JSON
- Confirm the server is still running
- Confirm the port in the URL matches the port used by `uvicorn`

### Path mode fails with “audio file not found”

- The backend cannot see the same absolute file path
- Switch Shining Pills to `Upload` mode, or run the backend on the same machine

### Startup is very slow

- The model may be downloading on first launch
- Try `WHISPER_MODEL=small` first
- Increase the plugin's service startup timeout if you use auto-start

### The transcript is empty or weak

- Check your microphone level
- Try a larger model
- Speak closer to the microphone or reduce background noise
