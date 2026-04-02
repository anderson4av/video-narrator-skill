#!/bin/bash
# 使用浏览器已登录状态自动推送

cd /home/focus/.openclaw/workspaces/itmanager_agent/.agents/skills/video-narrator

echo "🚀 Video Narrator Skill - 浏览器自动授权推送"
echo "=============================================="
echo ""
echo "💡 利用浏览器已登录状态，无需手动输入密码"
echo ""

# 方式1：尝试使用 gh auth login --web
echo "【方式1】使用 GitHub CLI 设备流认证"
echo ""
echo "这将打开浏览器，请按以下步骤操作："
echo "1. 浏览器会自动打开 github.com"
echo "2. 因为你已登录，直接显示授权页面"
echo "3. 点击绿色的 'Authorize github' 按钮"
echo "4. 回到这里继续"
echo ""
echo "是否开始？按回车继续..."
read

echo "正在启动认证流程..."
gh auth login --git-protocol https --web

echo ""
echo "✅ 认证完成后，按回车继续推送..."
read

# 获取用户名
GITHUB_USER=$(gh api user -q .login 2>/dev/null)
echo ""
echo "✅ 已登录用户: $GITHUB_USER"
echo ""

# 创建并推送
echo "📦 创建仓库并推送..."
if gh repo create video-narrator-skill --public --description "智能影视解说视频生成工具" --source=. --remote=origin --push; then
    echo ""
    echo "✅ 推送成功！"
    echo "🌐 https://github.com/$GITHUB_USER/video-narrator-skill"
else
    echo "❌ 推送失败"
fi
