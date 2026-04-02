# 推送到 GitHub 完整指南

## 方式一：使用 GitHub CLI（推荐）

### 1. 登录 GitHub CLI
```bash
gh auth login
```
选择：
- What account do you want to log into? → GitHub.com
- What is your preferred protocol for Git operations on this host? → HTTPS
- Authenticate Git with your GitHub credentials? → Yes
- How would you like to authenticate? → Login with a web browser

按提示打开浏览器完成登录。

### 2. 创建仓库并推送
```bash
cd /home/focus/.openclaw/workspaces/itmanager_agent/.agents/skills/video-narrator
gh repo create video-narrator-skill --public --source=. --push
```

## 方式二：使用 SSH（无需每次输入密码）

### 1. 复制 SSH 公钥
```bash
cat ~/.ssh/id_rsa.pub
```
复制输出的内容。

### 2. 添加到 GitHub
1. 访问 https://github.com/settings/keys
2. 点击 "New SSH key"
3. 标题：Video Narrator Skill
4. 粘贴公钥内容
5. 点击 "Add SSH key"

### 3. 测试连接
```bash
ssh -T git@github.com
```

### 4. 推送代码
```bash
cd /home/focus/.openclaw/workspaces/itmanager_agent/.agents/skills/video-narrator
git remote add origin git@github.com:focusxia/video-narrator-skill.git
git branch -M main
git push -u origin main
```

## 方式三：使用 Personal Access Token

### 1. 创建 Token
1. 访问 https://github.com/settings/tokens/new
2. 名称：video-narrator-skill
3. 选择权限：repo (完整仓库访问)
4. 点击 "Generate token"
5. 复制生成的 token（只显示一次）

### 2. 使用 Token 推送
```bash
cd /home/focus/.openclaw/workspaces/itmanager_agent/.agents/skills/video-narrator
git remote add origin https://github.com/focusxia/video-narrator-skill.git
git branch -M main
git push -u origin main
```
用户名：focusxia 或你的 GitHub 用户名
密码：粘贴刚才生成的 token

---

## 推送后验证

推送成功后，访问：
https://github.com/focusxia/video-narrator-skill

应该能看到你的代码！
