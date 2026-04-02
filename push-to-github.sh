#!/bin/bash
# 推送到 GitHub 的脚本

set -e

REPO_NAME="video-narrator-skill"
REPO_DESC="智能影视解说视频生成工具 - OpenClaw Skill"

echo "🚀 Video Narrator Skill - GitHub 推送脚本"
echo ""

# 检查是否在正确的目录
cd /home/focus/.openclaw/workspaces/itmanager_agent/.agents/skills/video-narrator

# 检查 git 状态
echo "📋 当前 Git 状态:"
git status --short
echo ""

# 获取 GitHub 用户名
echo -n "请输入你的 GitHub 用户名: "
read GITHUB_USER

if [ -z "$GITHUB_USER" ]; then
    echo "❌ 用户名不能为空"
    exit 1
fi

# 检查是否已配置远程仓库
if git remote get-url origin 2>/dev/null; then
    echo "⚠️  远程仓库已配置，跳过创建步骤"
else
    echo ""
    echo "📦 创建 GitHub 仓库..."
    
    # 使用 gh CLI 创建仓库
    if command -v gh >/dev/null 2>&1; then
        echo "使用 GitHub CLI 创建仓库..."
        gh repo create "$REPO_NAME" --public --description "$REPO_DESC" --source=. --remote=origin --push
    else
        echo "GitHub CLI 未安装，使用手动方式..."
        echo ""
        echo "请在浏览器中创建仓库:"
        echo "https://github.com/new"
        echo ""
        echo "仓库名称: $REPO_NAME"
        echo "描述: $REPO_DESC"
        echo "选择: Public"
        echo ""
        echo -n "创建完成后，按回车继续..."
        read
        
        # 添加远程仓库
        git remote add origin "https://github.com/$GITHUB_USER/$REPO_NAME.git"
    fi
fi

# 确保分支名为 main
git branch -M main 2>/dev/null || true

# 推送到 GitHub
echo ""
echo "📤 推送到 GitHub..."
git push -u origin main

echo ""
echo "✅ 推送完成！"
echo ""
echo "🌐 仓库地址:"
echo "   https://github.com/$GITHUB_USER/$REPO_NAME"
echo ""
echo "📖 使用 Skill:"
echo "   git clone https://github.com/$GITHUB_USER/$REPO_NAME.git"
echo "   cd $REPO_NAME"
echo "   chmod +x video-narrator.js"
