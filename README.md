# See-See OpenClaw

OpenClaw 本地日志（`/tmp/open_claw_message.log`）可视化工具。

---

## 快速启动

```bash
# 终端 1：启动本地文件服务
python3 server/server.py

# 终端 2：启动前端
npm install && npm run dev
```

访问 **http://localhost:5173**

---

## 架构

```
/tmp/open_claw_message.log          NDJSON，每行一条记录
        │
        ▼
Python HTTP Server  :3001           GET /api/log  →  返回日志原始内容
        │
        ▼  (Vite proxy /api → :3001)
React App  :5173                    解析 · 分组 · 可视化
```

**为什么需要本地 Server：** 浏览器安全沙箱禁止直接读取任意本地文件路径，Python Server 作为中间层提供 HTTP 接口，绕过此限制，同时支持前端定时轮询自动刷新。

---

## 功能

| 模块 | 说明 |
|------|------|
| 仪表盘 | 总会话数、请求轮次、Token 消耗、费用统计 |
| 会话列表 | 按 `sessionId` 分组，展示 provider、轮次、时间 |
| 消息查看器 | 完整对话历史；高亮每轮新增消息；支持折叠长内容；渲染 `tool_calls`（函数名 + 参数 + ID）；`role=tool` 结果显示关联的 `tool_call_id` |
| Token 图表 | 各会话 input / output / cache token 柱状图 + 汇总 |

---

## 日志格式

文件为 NDJSON，每行一条 JSON 记录，有两种类型：

```jsonc
// stage: request — LLM 调用记录
{
  "runId": "...", "sessionId": "...", "sessionKey": "agent:main:main",
  "provider": "...", "modelId": "...", "ts": "2026-03-11T05:12:31Z",
  "stage": "request",
  "payload": {
    "messages": [{ "role": "user|assistant|system|tool", "content": "..." }],
    "tools": [...]
  }
}

// stage: usage — Token 用量记录
{
  "stage": "usage",
  "usage": {
    "input": 0, "output": 0, "cacheRead": 0, "cacheWrite": 0,
    "cost": { "total": 0 }
  }
}
```

---

## 技术栈

| 层 | 选型 |
|----|------|
| 构建 | Vite 6 |
| UI | React 18 + TypeScript |
| 样式 | Tailwind CSS v4 + inline style |
| 图表 | Recharts |
| 状态 | Zustand |
| 服务 | Python 3 标准库（零依赖） |

---

## 目录结构

```
├── server/server.py          本地 HTTP 文件服务
└── src/
    ├── types/log.ts          TypeScript 类型定义
    ├── lib/parseLog.ts       NDJSON 解析与数据分组
    ├── hooks/useLogData.ts   定时轮询（默认 5s）
    ├── store/useStore.ts     全局状态（Zustand）
    └── components/
        ├── Dashboard.tsx     统计仪表盘
        ├── SessionList.tsx   会话列表
        ├── MessageViewer.tsx 消息详情（核心视图）
        ├── TokenChart.tsx    Token 用量图表
        └── Toolbar.tsx       刷新 + 设置面板
```
