# Shining Pills

Shining Pills 是一个 **Obsidian 桌面端语音记录与转写插件**。

它可以帮助你在 Obsidian 里快速录音、调用本地转写服务生成文本，并把结果同时：

- 归档到 `Audio/transcription/YYYY-MM-DD/`
- 插入当前笔记的光标位置
- 保存为统一的 `shining-pills` 结构化卡片

## 当前平台支持

> **目前仅支持桌面端（Desktop）。**
>
> 插件依赖桌面环境中的录音与本地文件路径能力，**暂不支持 Obsidian Mobile**。
> 我会尽快推进移动端适配，但当前发布版本请按 **桌面端专用插件** 使用。

## 适合什么场景

- 快速语音记录灵感、待办、会议摘要
- 录音后立即在当前笔记里看到转写结果
- 保留一份按日期归档的 Markdown 备份，便于回溯和整理
- 配合本地 Whisper / Faster-Whisper / 其他 ASR 服务完成私有化转写

## 核心功能

- 一键开始 / 停止录音
- 录音悬浮面板，带实时波形与电平反馈
- 音频文件保存到 vault 内指定目录
- 调用本地 HTTP 转写服务完成语音识别
- 转写结果自动归档到 `Audio/transcription/YYYY-MM-DD/`
- 同步插入当前笔记光标处
- 使用统一的 `shining-pills` 结构化代码块保存数据
- 转写完成 Notice 支持直接打开归档
- 提供“最近转写”列表，快速打开最近归档记录

## 工作方式

一次完整流程如下：

1. 在 Obsidian 中开始录音
2. 插件将音频保存到 vault
3. 插件调用你配置好的本地转写服务
4. 转写完成后生成结构化卡片
5. 结果会同时写入：
   - 当前笔记光标处
   - `Audio/transcription/YYYY-MM-DD/` 下的归档 Markdown

## 依赖说明

Shining Pills **不内置语音识别模型**。

你需要自行准备一个可访问的本地转写服务，例如基于：

- Whisper
- Faster-Whisper
- FunASR
- 或你自己的 HTTP ASR 服务

## 本地服务接口约定

插件默认会向 `serviceUrl` 发送 `POST` 请求。

常见请求体示例：

```json
{
  "audioPath": "/absolute/path/to/vault/Shining Pills/Audio/shining-pills-2026-03-29T08-10-11-000Z.wav",
  "audioFileName": "shining-pills-2026-03-29T08-10-11-000Z.wav",
  "mimeType": "audio/wav",
  "vaultName": "MyVault"
}
```

成功返回示例：

```json
{
  "text": "今天下午三点和产品同步一下需求。",
  "language": "zh"
}
```

失败返回示例：

```json
{
  "error": "ASR model is not ready"
}
```

建议状态码：

- `200`：成功
- `4xx / 5xx`：失败

## 安装

### 社区插件市场（未来）

插件完成审核上架后，可以直接在 Obsidian 社区插件市场搜索 `Shining Pills` 安装。

### 手动安装

把以下文件放入：

`<your-vault>/.obsidian/plugins/shining-pills/`

需要的文件：

- `manifest.json`
- `main.js`
- `styles.css`

然后在 Obsidian 的社区插件设置中启用 `Shining Pills`。

## 快速开始

1. 安装并启用插件
2. 在设置中配置转写服务地址
3. 如有需要，配置本地服务自动启动命令
4. 点击左侧 Ribbon 麦克风按钮开始录音
5. 停止后等待转写完成
6. 在当前笔记和归档目录中查看结果

## 当前限制

- **当前仅支持桌面端**
- 需要用户自行准备可用的本地转写服务
- 不同后端对音频格式、启动速度和语言支持可能不同
- 首次加载模型时，转写服务可能需要更长启动时间

## 隐私说明

- 音频默认保存到你的本地 vault
- 插件只会把录音发送到你配置的转写服务地址
- 是否离开本机，取决于你填写的 `serviceUrl`
- 如果你使用本地服务，语音数据可以保持在本地环境内处理

## 计划中的后续方向

- 移动端适配
- 更完善的最近转写管理能力
- 更丰富的转写卡片交互
- 更多本地 ASR 后端适配方案

## 开发

安装依赖：

```bash
npm install
```

开发监听：

```bash
npm run dev
```

类型检查：

```bash
npm run check
```

测试：

```bash
npm test
```

构建：

```bash
npm run build
```

## License

MIT
