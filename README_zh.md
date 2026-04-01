# Shining Pills

[English](README.md) | **简体中文**

Shining Pills 是一个面向 Obsidian 的语音记录与本地转写插件。

它会在你的 vault 中保存录音，把音频发送到你自己配置的 HTTP 转写服务，将结果插入当前笔记，并额外归档一份按日期整理的 Markdown 记录，方便后续回顾。

> **当前仅支持桌面端**
>
> 目前发布版本仅支持 **Obsidian Desktop**。移动端适配已经在计划中，但当前版本请按桌面端专用插件使用。

## 适合什么场景

- 在 Obsidian 中快速记录灵感、会议纪要和临时想法
- 一边写笔记，一边把语音转成文本并插入当前文档
- 在 vault 内保留一份按日期归档的转写记录
- 使用本地 Whisper / Faster-Whisper / 其他 ASR 服务，尽量保持私有化处理流程

## 核心功能

- 一键开始 / 停止录音
- 带实时波形与输入电平反馈的悬浮录音面板
- 音频保存到 vault 内可配置目录
- 通过本地 HTTP 服务自动转写
- 自动归档到 `Audio/transcription/YYYY-MM-DD/`
- 在当前笔记光标处插入 `shining-pills` 结构化卡片
- 转写完成 Notice 可直接打开归档笔记
- 提供“最近转写”列表，快速重新打开最近归档
- 桌面端支持自动启动本地后端服务

## 工作方式

1. 在 Obsidian 中开始录音。
2. Shining Pills 把音频保存到 vault。
3. 插件把音频发送到你配置的转写服务。
4. 转写结果会同时写入两个位置：
   - 当前笔记的光标处
   - `Audio/transcription/YYYY-MM-DD/` 下的归档笔记

## 安装

### 社区插件市场

在插件通过 Obsidian 社区插件审核后，可以在 **Settings → Community plugins** 中搜索 `Shining Pills` 安装。

### 手动安装

把下面这些文件放到：

`<your-vault>/.obsidian/plugins/shining-pills/`

- `manifest.json`
- `main.js`
- `styles.css`

然后在 Obsidian 中启用 **Shining Pills**。

## 快速开始

1. 安装并启用插件。
2. 部署一个本地转写服务。
   - 教程：[`Whisper / Faster-Whisper 本地部署指南`](docs/setup-whisper.zh.md)
3. 在设置中填写 `serviceUrl`。
   - 同一台电脑：`http://127.0.0.1:8000/transcribe`
   - 局域网中的另一台机器：`http://<server-ip>:8000/transcribe`
4. 如果你希望桌面端自动拉起服务，再配置启动命令和工作目录。
5. 通过左侧 Ribbon 图标或命令面板开始录音。
6. 停止录音并等待转写完成。

## 后端兼容性

Shining Pills **不内置** 语音识别模型。

你需要自行提供兼容的 HTTP 转写服务，例如：

- Whisper
- Faster-Whisper
- FunASR
- 或你自己的转写服务

插件支持两种传输方式：

- `path`：把桌面端的绝对文件路径发给后端
- `upload`：把音频二进制直接上传给后端

如果后端与 Obsidian 运行在**同一台电脑**，并且后端能读取相同文件路径，通常推荐 `auto` 或 `path`。

如果后端运行在**另一台机器**上，或者无法访问本地绝对路径，请使用 `upload`。

## 隐私说明

- 音频会先保存在你的本地 vault 中
- 插件只会把录音发送到你配置的 `serviceUrl`
- 数据是否离开本机，完全取决于你填写的服务地址
- 如果你使用 localhost 本地服务，整个转写流程可以保持在本地完成

## 当前限制

- 当前版本仅支持桌面端
- 必须先准备可用的转写服务
- 启动速度取决于后端与模型大小
- 不同后端在语言支持、速度和音频格式兼容性上会有差异

## 后续计划

- 尽快补齐移动端支持
- 更完善的最近转写管理能力
- 阅读模式下更丰富的卡片交互
- 提供更多可直接复用的本地 ASR 示例

## 开发

安装依赖：

```bash
npm install
```

开发构建：

```bash
npm run dev
```

类型检查：

```bash
npm run check
```

运行测试：

```bash
npm test
```

生产构建：

```bash
npm run build
```

## License

MIT
