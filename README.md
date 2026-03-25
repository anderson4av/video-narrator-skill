# Video Narrator Skill

🎬 智能影视解说视频生成工具 - OpenClaw Skill

将长视频自动转换为带有AI解说配音的短视频，支持完整的5步工作流程：视频预处理、ASR字幕提取、AI场景分析、智能解说稿生成、TTS语音合成。

## 功能特性

- ✅ **视频预处理** - 自动/手动去除片头片尾
- ✅ **ASR字幕提取** - Groq Whisper语音识别
- ✅ **AI场景分析** - 自动识别剧情场景
- ✅ **智能解说稿** - 生成引人入胜的讲解文案
- ✅ **TTS语音合成** - 10种音色可选，支持试听

## 安装

```bash
# 克隆仓库
git clone https://github.com/YOUR_USERNAME/video-narrator-skill.git
cd video-narrator-skill

# 安装到系统路径
chmod +x video-narrator.js
sudo ln -s $(pwd)/video-narrator.js /usr/local/bin/video-narrator
```

## 前置要求

- Node.js >= 18.0
- 后端服务运行中: `http://localhost:3001`
- FFmpeg 已安装
- API Keys:
  - Groq API Key (用于字幕识别)
  - Kimi/OpenAI API Key (用于文案生成)

## 使用方法

### 快速开始

```bash
# 配置 API Key
video-narrator config groq-api-key gsk_xxx
video-narrator config kimi-api-key sk-xxx

# 制作解说视频
video-narrator create /path/to/video.mp4
```

### 分步操作

```bash
# 查看所有项目
video-narrator list

# 查看项目详情
video-narrator status proj-xxx

# 试听音色
video-narrator preview 云健
video-narrator preview 晓晓 -20%
```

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

## 技术架构

- 前端: Next.js + React + Tailwind CSS
- 后端: Node.js + Express
- ASR: Groq Whisper API
- AI 文案: Moonshot (Kimi) / OpenAI
- TTS: Microsoft Edge TTS

## 许可证

MIT

## 作者

Anderson
