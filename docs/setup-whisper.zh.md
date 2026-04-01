# Shining Pills 的本地 Whisper / Faster-Whisper 部署指南

[English](setup-whisper.md) | **简体中文**

这份文档会带你搭一个能和 Shining Pills 直接配合使用的 **本地 HTTP 转写服务**。

如果你按下面的默认步骤操作，插件中的 `serviceUrl` 通常填写为：

`http://127.0.0.1:8000/transcribe`

## 这份教程能得到什么

- 一个本地 `FastAPI` 服务
- 一个基于 `faster-whisper` 的转写后端
- 同时支持 Shining Pills 的两种请求模式：
  - `path`
  - `upload`
- 支持 `GET /transcribe` 健康检查

## 开始前准备

- 建议使用 Python `3.10+`
- 第一次配置时，建议先把服务跑在 **和 Obsidian 相同的桌面设备** 上
- 当前插件发布版仍然是 **桌面端专用**，不过这个后端示例本身也支持 `upload` 模式

## 1. 创建后端目录

```bash
mkdir shining-pills-whisper-server
cd shining-pills-whisper-server
python3 -m venv .venv
source .venv/bin/activate
```

如果你是 Windows PowerShell，请使用：

```powershell
.venv\Scripts\Activate.ps1
```

## 2. 安装依赖

```bash
pip install fastapi uvicorn faster-whisper
```

如果你的环境在安装 `faster-whisper` 时提示额外运行时依赖，请按它自己的安装说明补齐。

## 3. 创建 `server.py`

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

## 4. 启动服务

```bash
WHISPER_MODEL=small WHISPER_DEVICE=cpu .venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8000
```

说明：

- 第一次启动可能会下载模型，因此会比较慢
- 如果你想要更高精度，可以尝试 `medium` 或 `large-v3`，但启动和转写速度也会更慢
- 对 CPU 机器来说，`small` 是一个比较稳妥的起点

## 5. 检查服务是否可访问

在浏览器里打开：

`http://127.0.0.1:8000/transcribe`

如果看到类似下面的 JSON，就说明服务已经起来了：

```json
{"status":"ok"}
```

这时你在 Shining Pills 设置中的 `serviceUrl` 就可以填写：

`http://127.0.0.1:8000/transcribe`

## 6. 配置 Shining Pills

如果后端运行在**同一台桌面设备**上，推荐这样设置：

- **Service URL**：`http://127.0.0.1:8000/transcribe`
- **转写请求模式**：`Auto` 或 `Path`
- **自动启动本地 Python 服务**：可选
- **服务启动命令**：
  `.venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8000`
- **服务工作目录**：`server.py` 所在目录

如果后端运行在**另一台机器**上，推荐这样设置：

- **Service URL**：`http://<server-ip>:8000/transcribe`
- **转写请求模式**：`Upload`

## Shining Pills 和后端的通信方式

### Path 模式

Shining Pills 会发送一个 `POST` JSON 请求，大致如下：

```json
{
  "audioPath": "/absolute/path/to/your/vault/Shining Pills/Audio/example.wav",
  "audioFileName": "example.wav",
  "mimeType": "audio/wav",
  "vaultName": "MyVault"
}
```

只有在后端能读取这个绝对路径时，`path` 模式才适合使用。

### Upload 模式

Shining Pills 会发送：

- 原始音频二进制作为请求体
- `mode=upload`、`audioFileName`、`mimeType`、`vaultName` 等查询参数
- 请求头 `X-Voice-Note-Transport: binary`

如果后端是远程机器，或者不能访问 Obsidian 本地文件路径，就应该使用这个模式。

## 常见问题

### 插件提示无法连接服务

- 确认 `GET http://127.0.0.1:8000/transcribe` 能正常返回 JSON
- 确认服务进程还在运行
- 确认插件中填写的端口和 `uvicorn` 启动端口一致

### Path 模式提示找不到音频文件

- 说明后端看不到和 Obsidian 相同的绝对路径
- 改用 `Upload` 模式，或者把后端放到同一台机器上运行

### 启动特别慢

- 很可能是第一次启动正在下载模型
- 先用 `WHISPER_MODEL=small`
- 如果你开启了插件自动启动服务，可以把启动等待时间调大一些

### 转写结果很弱或为空

- 检查麦克风输入音量
- 尝试更大的模型
- 尽量靠近麦克风并减少环境噪音
