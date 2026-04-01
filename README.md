# Shining Pills

一个面向桌面端的 Obsidian 语音输入插件：

- 点击 Ribbon 麦克风按钮开始/结束录音
- 录音文件保存到当前 vault
- 将音频绝对路径发送给本地转写服务
- 把转写结果归档到 `Audio/transcription/YYYY-MM-DD/`，并同步插入当前笔记光标处

## 当前已实现

- 桌面端录音（`MediaRecorder`）
- 音频文件保存（`Vault.createBinary`）
- 调用本地 HTTP 转写服务（`requestUrl`）
- 自动归档转写卡片 + 插入当前编辑器
- 插件设置页

## 本地服务请求格式

插件会向 `serviceUrl` 发送 `POST` JSON：

```json
{
  "audioPath": "/absolute/path/to/vault/Shining Pills/Audio/shining-pills-2026-03-29T08-10-11-000Z.webm",
  "audioFileName": "shining-pills-2026-03-29T08-10-11-000Z.webm",
  "mimeType": "audio/webm;codecs=opus",
  "vaultName": "MyVault"
}
```

## 本地服务返回格式

成功时返回：

```json
{
  "text": "今天下午三点和产品同步一下需求。",
  "language": "zh"
}
```

失败时建议返回：

```json
{
  "error": "ASR model is not ready"
}
```

HTTP 状态码建议：

- `200`: 成功
- `4xx/5xx`: 失败

## 开发

安装依赖：

```bash
npm install
```

构建：

```bash
npm run build
```

开发监听：

```bash
npm run dev
```

类型检查：

```bash
npm run check
```

## 安装到 Obsidian

把以下文件复制到：

`<your-vault>/.obsidian/plugins/shining-pills/`

需要的文件：

- `manifest.json`
- `main.js`
- `styles.css`

## 后续可增强方向

- 增加录音倒计时 / 波形 UI
- 支持按住说话 / 全局热键
- 支持把音频二进制直接上传给本地服务
- 支持 Whisper / Faster-Whisper / FunASR 等后端
- 适配移动端（需替换桌面文件路径方案）

