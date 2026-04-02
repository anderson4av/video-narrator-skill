#!/bin/bash
# 全自动推送到 GitHub 脚本

set -e

cd /home/focus/.openclaw/workspaces/itmanager_agent/.agents/skills/video-narrator

echo "🚀 Video Narrator Skill - 自动推送到 GitHub"
echo "============================================"
echo ""

# 获取 GitHub 凭据
echo -n "请输入 GitHub 用户名: "
read GITHUB_USER

echo -n "请输入 GitHub 邮箱: "
read GITHUB_EMAIL

echo ""
echo "请选择认证方式:"
echo "1) Personal Access Token (推荐)"
echo "2) GitHub 密码 (已开启 2FA 的账号无法使用)"
echo -n "选择 [1/2]: "
read AUTH_METHOD

if [ "$AUTH_METHOD" = "1" ]; then
    echo ""
    echo "📋 如何获取 Personal Access Token:"
    echo "   1. 访问 https://github.com/settings/tokens/new"
    echo "   2. 名称: video-narrator-skill"
    echo "   3. 勾选 'repo' 权限"
    echo "   4. 点击 Generate token"
    echo "   5. 复制生成的 token"
    echo ""
    echo -n "请输入 Personal Access Token: "
    read -s GITHUB_TOKEN
    echo ""
    
    # 使用 token 推送
    git remote remove origin 2>/dev/null || true
    git remote add origin "https://${GITHUB_USER}:${GITHUB_TOKEN}@github.com/${GITHUB_USER}/video-narrator-skill.git"
    
elif [ "$AUTH_METHOD" = "2" ]; then
    echo -n "请输入 GitHub 密码: "
    read -s GITHUB_PASS
    echo ""
    
    git remote remove origin 2>/dev/null || true
    git remote add origin "https://${GITHUB_USER}:${GITHUB_PASS}@github.com/${GITHUB_USER}/video-narrator-skill.git"
else
    echo "❌ 无效选择"
    exit 1
fi

# 配置 git
git config user.name "$GITHUB_USER"
git config user.email "$GITHUB_EMAIL"

# 设置分支
git branch -M main

echo ""
echo "📤 正在推送到 GitHub..."
echo ""

# 推送
if git push -u origin main; then
    echo ""
    echo "✅ 推送成功！"
    echo ""
    echo "🌐 仓库地址:"
    echo "   https://github.com/$GITHUB_USER/video-narrator-skill"
    echo ""
    echo "📦 使用方式:"
    echo "   git clone https://github.com/$GITHUB_USER/video-narrator-skill.git"
    echo ""
    
    # 清理远程 URL 中的密码
    git remote set-url origin "https://github.com/$GITHUB_USER/video-narrator-skill.git"
else
    echo ""
    echo "❌ 推送失败"
    echo ""
    echo "可能原因:"
    echo "   - 仓库不存在，需要先创建: https://github.com/new"
    echo "   - Token/密码错误"
    echo "   - 网络连接问题"
    echo ""
    
    # 清理远程 URL
    git remote remove origin 2>/dev/null || true
    exit 1
fi
