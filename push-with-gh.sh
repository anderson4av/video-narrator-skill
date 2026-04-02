#!/bin/bash
# 使用 GitHub CLI 全自动推送（推荐）

set -e

cd /home/focus/.openclaw/workspaces/itmanager_agent/.agents/skills/video-narrator

echo "🚀 Video Narrator Skill - 使用 GitHub CLI 推送"
echo "=============================================="
echo ""

# 检查 gh 是否安装
if ! command -v gh >/dev/null 2>&1; then
    echo "❌ GitHub CLI (gh) 未安装"
    echo ""
    echo "安装方式:"
    echo "  brew install gh     # macOS"
    echo "  apt install gh      # Ubuntu/Debian"
    echo "  或访问 https://cli.github.com/"
    exit 1
fi

# 检查是否已登录
echo "🔍 检查 GitHub CLI 登录状态..."
if gh auth status 2>&1 | grep -q "Logged in"; then
    echo "✅ 已登录 GitHub"
else
    echo ""
    echo "⚠️  需要先登录 GitHub"
    echo ""
    echo "执行登录命令..."
    echo ""
    gh auth login --git-protocol https --web
    echo ""
fi

# 获取用户名
echo "📋 获取 GitHub 用户名..."
GITHUB_USER=$(gh api user -q .login 2>/dev/null || echo "")

if [ -z "$GITHUB_USER" ]; then
    echo -n "请输入 GitHub 用户名: "
    read GITHUB_USER
fi

echo "✅ 用户名: $GITHUB_USER"
echo ""

# 创建仓库并推送
echo "📦 创建 GitHub 仓库..."
echo "   名称: video-narrator-skill"
echo "   可见性: Public"
echo ""

if gh repo create video-narrator-skill --public --description "智能影视解说视频生成工具 - OpenClaw Skill" --source=. --remote=origin --push; then
    echo ""
    echo "✅ 推送成功！"
    echo ""
    echo "🌐 仓库地址:"
    echo "   https://github.com/$GITHUB_USER/video-narrator-skill"
    echo ""
    echo "📦 使用方式:"
    echo "   git clone https://github.com/$GITHUB_USER/video-narrator-skill.git"
    echo ""
    echo "📖 查看 README:"
    echo "   https://github.com/$GITHUB_USER/video-narrator-skill#readme"
else
    echo ""
    echo "❌ 创建仓库失败"
    echo ""
    echo "可能原因:"
    echo "   - 仓库已存在"
    echo "   - 登录已过期"
    echo ""
    echo "尝试直接推送..."
    
    git remote add origin "https://github.com/$GITHUB_USER/video-narrator-skill.git" 2>/dev/null || true
    git branch -M main
    
    if git push -u origin main; then
        echo "✅ 推送成功！"
    else
        echo "❌ 推送失败"
        exit 1
    fi
fi
