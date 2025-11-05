# AI Starter (React + Node) — Streaming + RAG demo

这个仓库是一个最小可运行的 starter，包含：
- 前端：React (Vite) 聊天 UI，支持流式渲染（ReadableStream）
- 后端：Node + Express，代理到 OpenAI（或其他 LLM），支持 streaming 透传
- RAG 示例：简单的本地内存向量检索（使用 OpenAI embeddings），包含 ingest 脚本
- 单仓库 monorepo，使用 npm workspaces

配置：
- 在根目录复制 .env.example 为 .env 并填入 OPENAI_API_KEY 等
- 安装依赖并运行：

根目录：
  npm install
  npm run dev

开发脚本：
- server: 在 localhost:4000 提供 /api/chat (非流) 和 /api/stream-chat (流)
- client: 在 localhost:5173 提供前端 UI

注意：
- 请不要把 API Key 放到前端；示例把 key 保存在服务端环境变量。
- 本示例为演示用途，生产需加入鉴权、审计、错误处理与速率限制。

---