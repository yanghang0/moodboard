# MoodBoard - 创意便签画板

温暖手账风格的创意便签画板，AI 自动提炼关键词。

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置 API

创建 `server/.env` 文件：

```bash
cp .env.example server/.env
```

编辑 `server/.env`：

```env
PORT=3001
DEFAULT_MODEL_NAME=gpt-4o
DEFAULT_API_KEY=your_api_key_here
DEFAULT_API_BASE_URL=https://api.openai.com/v1
```

### 3. 启动开发服务器

```bash
# 启动前端 (client) - 默认 http://localhost:5173
pnpm dev

# 启动后端 (server) - 默认 http://localhost:3001
pnpm dev:server
```

### 4. 使用

- 拖拽图片到画板，AI 自动分析生成关键词
- 双击画板空白处，输入文字想法
- 悬浮便签，点击 ↻ 翻转查看关键词
- 点击右侧 📊 打开统计面板
- 点击右上角 ⚙️ 配置 API

## 功能特性

- 🎨 温暖手账风格设计
- 📝 拖拽图片或双击输入添加便签
- 🤖 AI 自动生成 5 个关键词
- 🔄 便签翻转展示关键词
- 📊 关键词统计面板
- ⚙️ 支持自定义 AI 模型（OpenAI、Claude、DeepSeek 等）
- 💾 本地 IndexedDB 存储，隐私安全

## 技术栈

- Frontend: Vite + React + TypeScript + Tailwind + Zustand
- Backend: Express + OpenAI SDK
- Storage: IndexedDB (本地存储)

## 项目结构

```
moodboard/
├── client/           # 前端
│   └── src/
│       ├── components/
│       ├── stores/
│       └── lib/
├── server/           # 后端
│   └── src/
└── package.json      # workspace 配置
```
