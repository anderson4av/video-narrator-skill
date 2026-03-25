---
name: video-narrator
description: 智能影视解说视频生成工具 - 支持视频预处理、ASR字幕提取、AI场景分析、TTS配音合成完整流程
version: 2.0.0
metadata:
  openclaw:
    homepage: https://github.com/anderson/video-narrator
    requires:
      bins:
        - ffmpeg
      anyBins:
        - node
        - npm
---

# Video Narrator Skill

🎬 **智能影视解说视频生成工具**

将长视频自动转换为带有AI解说配音的短视频，支持完整的5步工作流程。

## 功能特性

1. **视频预处理** - 自动/手动去除片头片尾
2. **ASR字幕提取** - Groq Whisper语音识别
3. **AI场景分析** - 自动识别剧情场景
4. **智能解说稿** - 生成引人入胜的讲解文案
5. **TTS语音合成** - 10种音色可选，支持试听

## 前置要求

- 后端服务运行中: `http://localhost:3001`
- 需要配置 API Key (Groq 用于 ASR, Kimi/OpenAI 用于文案生成)

## 使用方法

### 快速开始

```bash
# 启动完整工作流
@video-narrator 帮我制作一个影视解说视频
```

### 分步操作

```bash
# 步骤1: 上传并预处理视频
@video-narrator 上传视频 /path/to/video.mp4

# 步骤2: 提取字幕
@video-narrator 提取字幕 --project proj-xxx --apikey gsk_xxx

# 步骤3: 分析场景并生成解说稿
@video-narrator 生成解说稿 --project proj-xxx --apikey sk-kimi-xxx

# 步骤4: 配置TTS并生成音频
@video-narrator 生成配音 --project proj-xxx --voice "云健" --speed "+0%"

# 步骤5: 合成最终视频
@video-narrator 合成视频 --project proj-xxx
```

### 查看项目状态

```bash
@video-narrator 查看项目 proj-xxx
@video-narrator 列出所有项目
```

### 音色试听

```bash
@video-narrator 试听音色 --voice "晓晓" --speed "-20%"
```

## API Key 配置

首次使用需要配置 API Key：

```bash
# 配置 Groq API Key (用于字幕识别)
@video-narrator 配置 groq-api-key gsk_xxx

# 配置 Kimi API Key (用于文案生成)
@video-narrator 配置 kimi-api-key sk-xxx
```

Key 将保存在 `~/.config/video-narrator/config.json`

## 可用音色

| 名称 | 性别 | 语言 | 描述 |
|------|------|------|------|
| 云健 | 男 | 中文 | 成熟稳重 |
| 晓晓 | 女 | 中文 | 温柔甜美 |
| 云希 | 男 | 中文 | 年轻活力 |
| 晓伊 | 女 | 中文 | 活泼可爱 |
| 云扬 | 男 | 中文 | 新闻播报 |
| 晓萌 | 女 | 中文 | 亲切自然 |
| 晓晨 | 女 | 中文 | 成熟知性 |
| Guy | 男 | 英文 | 美式男声 |
| Jenny | 女 | 英文 | 美式女声 |
| 晓曼 | 女 | 粤语 | 粤语女声 |

## 文件输出

生成的文件保存在后端服务器的 `output/` 目录：
- 预处理视频: `output/preprocessed/`
- 字幕文件: `output/subtitles/`
- 音频片段: `output/audio/`
- 最终视频: `output/final/`

## 故障排除

### 服务未启动
```bash
# 启动后端服务
cd /path/to/video-narrator/backend && node src/index.js
```

### API Key 无效
检查 key 格式：
- Groq: `gsk_` 开头
- Kimi: `sk-` 开头

### 视频处理失败
确保：
- 视频文件存在且可读取
- 视频格式为 MP4/MOV/WEBM
- 文件大小不超过 2GB
