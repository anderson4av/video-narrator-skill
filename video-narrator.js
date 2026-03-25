#!/usr/bin/env node
/**
 * Video Narrator Skill - 主脚本
 * 封装后端 API，提供命令行接口
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const API_BASE = 'http://localhost:3001/api/v2';
const CONFIG_DIR = path.join(process.env.HOME, '.config', 'video-narrator');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

// 确保配置目录存在
if (!fs.existsSync(CONFIG_DIR)) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
}

// 读取配置
function loadConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  } catch {
    return { groqApiKey: '', kimiApiKey: '' };
  }
}

// 保存配置
function saveConfig(config) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

// API 调用辅助函数
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  return response.json();
}

// 检查服务状态
async function checkHealth() {
  try {
    const result = await apiCall('/projects');
    return result.success;
  } catch {
    return false;
  }
}

// 命令处理
const commands = {
  // 配置 API Key
  async config(type, key) {
    const config = loadConfig();
    if (type === 'groq-api-key') {
      config.groqApiKey = key;
      console.log('✅ Groq API Key 已保存');
    } else if (type === 'kimi-api-key') {
      config.kimiApiKey = key;
      console.log('✅ Kimi API Key 已保存');
    } else {
      console.log('用法: config [groq-api-key|kimi-api-key] <key>');
      return;
    }
    saveConfig(config);
  },

  // 列出所有项目
  async list() {
    const result = await apiCall('/projects');
    if (!result.success) {
      console.error('❌ 获取项目列表失败:', result.error);
      return;
    }

    console.log('\n📋 项目列表:\n');
    console.log('ID'.padEnd(20), '状态'.padEnd(12), '步骤', '更新时间');
    console.log('-'.repeat(70));
    
    const projects = result.data || [];
    if (projects.length === 0) {
      console.log('暂无项目');
      return;
    }

    projects.forEach(p => {
      const date = new Date(p.updatedAt).toLocaleString('zh-CN');
      console.log(
        p.id.substring(0, 20).padEnd(20),
        p.status.padEnd(12),
        `步骤${p.step}`,
        date
      );
    });
  },

  // 查看项目详情
  async status(projectId) {
    const result = await apiCall(`/projects/${projectId}`);
    if (!result.success) {
      console.error('❌ 获取项目失败:', result.error);
      return;
    }

    const p = result.data;
    console.log('\n📊 项目详情:\n');
    console.log(`ID: ${p.id}`);
    console.log(`状态: ${p.status}`);
    console.log(`当前步骤: ${p.step}/5`);
    console.log(`创建时间: ${new Date(p.createdAt).toLocaleString('zh-CN')}`);
    console.log(`更新时间: ${new Date(p.updatedAt).toLocaleString('zh-CN')}`);
    
    if (p.videoInfo) {
      console.log(`\n视频信息:`);
      console.log(`  时长: ${p.videoInfo.durationFormatted}`);
      console.log(`  分辨率: ${p.videoInfo.resolution}`);
    }
    
    if (p.subtitles) {
      console.log(`\n字幕: ✅ 已提取 (${p.subtitles.segments?.length || 0} 段)`);
    }
    
    if (p.scenes?.length > 0) {
      console.log(`\n场景: ${p.scenes.length} 个`);
      p.scenes.forEach(s => {
        console.log(`  ${s.sceneNumber}. ${s.title}`);
      });
    }
    
    if (p.script?.length > 0) {
      console.log(`\n解说稿: ${p.script.length} 段`);
    }
  },

  // 完整工作流
  async create(videoPath, options = {}) {
    const config = loadConfig();
    
    if (!fs.existsSync(videoPath)) {
      console.error(`❌ 视频文件不存在: ${videoPath}`);
      return;
    }

    console.log('🎬 开始制作影视解说视频...\n');

    // 步骤1: 上传视频
    console.log('步骤 1/5: 上传视频...');
    const formData = new FormData();
    const fileBuffer = fs.readFileSync(videoPath);
    const blob = new Blob([fileBuffer]);
    formData.append('video', blob, path.basename(videoPath));

    const uploadRes = await fetch(`${API_BASE}/projects/upload`, {
      method: 'POST',
      body: formData,
    }).then(r => r.json());

    if (!uploadRes.success) {
      console.error('❌ 上传失败:', uploadRes.error);
      return;
    }

    const projectId = uploadRes.data.projectId;
    console.log(`✅ 上传成功, 项目ID: ${projectId}\n`);

    // 步骤2: 预处理
    console.log('步骤 2/5: 视频预处理...');
    const preprocessRes = await apiCall(`/projects/${projectId}/preprocess`, {
      method: 'POST',
      body: JSON.stringify({ useAI: true }),
    });

    if (!preprocessRes.success) {
      console.error('❌ 预处理失败:', preprocessRes.error);
      return;
    }
    console.log(`✅ 预处理完成, 时长: ${preprocessRes.data.trimmedDuration}s\n`);

    // 步骤3: 提取字幕
    console.log('步骤 3/5: 提取字幕 (ASR)...');
    if (!config.groqApiKey) {
      console.error('❌ 请先配置 Groq API Key: video-narrator config groq-api-key <key>');
      return;
    }

    const subtitleRes = await apiCall(`/projects/${projectId}/subtitles`, {
      method: 'POST',
      body: JSON.stringify({ 
        apiKey: config.groqApiKey, 
        language: options.language || 'zh' 
      }),
    });

    if (!subtitleRes.success) {
      console.error('❌ 字幕提取失败:', subtitleRes.error);
      return;
    }
    console.log(`✅ 字幕提取完成, ${subtitleRes.data.segments?.length || 0} 段\n`);

    // 步骤4: 场景分析
    console.log('步骤 4/5: AI 场景分析...');
    if (!config.kimiApiKey) {
      console.error('❌ 请先配置 Kimi API Key: video-narrator config kimi-api-key <key>');
      return;
    }

    const sceneRes = await apiCall(`/projects/${projectId}/analyze-scenes`, {
      method: 'POST',
      body: JSON.stringify({ 
        aiProvider: 'moonshot',
        apiKey: config.kimiApiKey 
      }),
    });

    if (!sceneRes.success) {
      console.error('❌ 场景分析失败:', sceneRes.error);
      return;
    }
    console.log(`✅ 场景分析完成, ${sceneRes.data.length} 个场景\n`);

    // 步骤5: 生成解说稿
    console.log('步骤 5/5: 生成解说稿...');
    const scriptRes = await apiCall(`/projects/${projectId}/generate-script`, {
      method: 'POST',
      body: JSON.stringify({ 
        aiProvider: 'moonshot',
        apiKey: config.kimiApiKey,
        style: options.style || 'engaging'
      }),
    });

    if (!scriptRes.success) {
      console.error('❌ 解说稿生成失败:', scriptRes.error);
      return;
    }
    console.log(`✅ 解说稿生成完成, ${scriptRes.data.length} 段\n`);

    console.log('='.repeat(50));
    console.log('✨ 影视解说视频制作完成!');
    console.log(`项目ID: ${projectId}`);
    console.log(`查看详情: video-narrator status ${projectId}`);
    console.log('='.repeat(50));
  },

  // 试听音色
  async preview(voiceName, speed = '+0%') {
    // 音色名称映射
    const voiceMap = {
      '云健': 'zh-CN-YunjianNeural',
      '晓晓': 'zh-CN-XiaoxiaoNeural',
      '云希': 'zh-CN-YunxiNeural',
      '晓伊': 'zh-CN-XiaoyiNeural',
      '云扬': 'zh-CN-YunyangNeural',
      '晓萌': 'zh-CN-XiaomengNeural',
      '晓晨': 'zh-CN-XiaochenNeural',
      'Guy': 'en-US-GuyNeural',
      'Jenny': 'en-US-JennyNeural',
      '晓曼': 'zh-HK-HiuMaanNeural',
    };

    const voiceId = voiceMap[voiceName] || voiceName;
    
    console.log(`🎵 正在生成 ${voiceName} 的试听音频...`);
    
    const result = await apiCall('/tts/preview', {
      method: 'POST',
      body: JSON.stringify({ voiceId, speed }),
    });

    if (result.success) {
      const audioUrl = `http://localhost:3001${result.data.audioUrl}`;
      console.log(`✅ 试听音频已生成:`);
      console.log(`   ${audioUrl}`);
      console.log(`\n你可以直接点击链接试听，或使用播放器打开。`);
    } else {
      console.error('❌ 生成失败:', result.error);
    }
  },

  // 帮助
  help() {
    console.log(`
🎬 Video Narrator Skill - 智能影视解说视频生成工具

用法:
  video-narrator <command> [options]

命令:
  create <video-path>     创建新项目并执行完整工作流
  list                    列出所有项目
  status <project-id>     查看项目详情
  preview <voice> [speed] 试听音色 (如: "晓晓" "+0%")
  config <type> <key>     配置 API Key

示例:
  # 制作解说视频
  video-narrator create /path/to/movie.mp4

  # 试听音色
  video-narrator preview 云健
  video-narrator preview 晓晓 -20%

  # 配置 API Key
  video-narrator config groq-api-key gsk_xxx
  video-narrator config kimi-api-key sk-xxx
`);
  }
};

// 主函数
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === 'help' || command === '--help') {
    commands.help();
    return;
  }

  // 检查服务状态
  if (command !== 'help' && command !== 'config') {
    const healthy = await checkHealth();
    if (!healthy) {
      console.error('❌ 后端服务未启动');
      console.error('请确保服务运行在 http://localhost:3001');
      process.exit(1);
    }
  }

  if (commands[command]) {
    try {
      await commands[command](...args.slice(1));
    } catch (error) {
      console.error('❌ 执行错误:', error.message);
      process.exit(1);
    }
  } else {
    console.error(`❌ 未知命令: ${command}`);
    console.error('使用 "video-narrator help" 查看帮助');
    process.exit(1);
  }
}

main();
