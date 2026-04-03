# Claude Code 状态管理模块学习笔记

> 记录日期: 2026-04-02

---

## 1. 状态管理概述

Claude Code 使用**自定义的轻量级状态管理方案**，类似于 React 的 useState + useReducer 模式，但专为 CLI 环境优化。

---

## 2. 核心架构

### 2.1 Store 模式 (`state/store.ts`)

```typescript
type Listener = () => void
type OnChange<T> = (args: { newState: T; oldState: T }) => void

export type Store<T> = {
  getState: () => T           // 获取当前状态
  setState: (updater: (prev: T) => T) => void  // 更新状态
  subscribe: (listener: Listener) => () => void  // 订阅状态变化
}

// 实现: 简单的响应式状态容器
export function createStore<T>(
  initialState: T,
  onChange?: OnChange<T>,
): Store<T> {
  let state = initialState
  const listeners = new Set<Listener>()

  return {
    getState: () => state,
    setState: (updater) => {
      const prev = state
      const next = updater(prev)
      if (Object.is(next, prev)) return  // 浅比较优化
      state = next
      onChange?.({ newState: next, oldState: prev })
      for (const listener of listeners) listener()
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)  // 取消订阅
    },
  }
}
```

### 2.2 特点

- **极简设计**: 约 35 行代码实现完整的状态管理
- **订阅模式**: 发布-订阅而非 Context/prop drilling
- **不可变更新**: 类似 Redux，每次返回新对象
- **变化检测**: `Object.is()` 避免不必要的更新

---

## 3. AppState 结构 (`state/AppStateStore.ts`)

### 3.1 主要状态字段

```typescript
export type AppState = {
  // 设置
  settings: SettingsJson
  verbose: boolean

  // 模型
  mainLoopModel: ModelSetting
  mainLoopModelForSession: ModelSetting

  // 视图
  statusLineText: string | undefined
  expandedView: 'none' | 'tasks' | 'teammates'

  // 任务
  tasks: { [taskId: string]: TaskState }

  // MCP
  mcp: {
    clients: MCPServerConnection[]
    tools: Tool[]
    commands: Command[]
    resources: Record<string, ServerResource[]>
    pluginReconnectKey: number
  }

  // 插件
  plugins: {
    enabled: LoadedPlugin[]
    disabled: LoadedPlugin[]
    commands: Command[]
    errors: PluginError[]
    installationStatus: {...}
  }

  // 远程会话
  remoteSessionUrl: string | undefined
  remoteConnectionStatus: 'connecting' | 'connected' | 'reconnecting' | 'disconnected'

  // Bridge (REPL 桥接)
  replBridgeEnabled: boolean
  replBridgeConnected: boolean
  replBridgeSessionActive: boolean
  replBridgeError: string | undefined

  // Agent
  agent: string | undefined
  kairosEnabled: boolean
  agentNameRegistry: Map<string, AgentId>  // Agent 名称注册表
  foregroundedTaskId?: string  // 前景任务 ID
  viewingAgentTaskId?: string  // 查看中的 Agent 任务
}
```

---

## 4. Session Storage (会话存储)

### 4.1 会话持久化 (`utils/sessionStorage.ts`)

Claude Code 会话是可恢复的，存储位置:

```
~/.claude/projects/<project-slug>/sessions/<session-id>/
├── transcript.jsonl    # 消息转录
├── logs.jsonl          # 操作日志
├── state.json          # 状态快照
└── worktree.json       # 工作树信息
```

### 4.2 转录格式

```typescript
// 消息类型
type TranscriptMessage = {
  id: string
  type: 'user' | 'assistant' | 'system' | 'tool' | 'tool_result'
  timestamp: number
  content: string | ContentBlock[]
}

// 日志条目
type Entry = 
  | ContentReplacementEntry      // 内容替换
  | ContextCollapseSnapshotEntry // 上下文压缩快照
  | ContextCollapseCommitEntry   // 上下文压缩提交
  | FileHistorySnapshotMessage   // 文件历史快照
```

### 4.3 关键功能

1. **Transcript 读取**: 支持从头/尾读取，处理大文件
2. **JSONL 解析**: 流式解析 JSON Lines 格式
3. **状态恢复**: 从保存的状态恢复会话

---

## 5. History 管理 (`history.ts`)

### 5.1 历史记录结构

```typescript
const MAX_HISTORY_ITEMS = 100
const MAX_PASTED_CONTENT_LENGTH = 1024

type StoredPastedContent = {
  id: number
  type: 'text' | 'image'
  content?: string           // 内联小内容
  contentHash?: string       // 大内容的哈希引用
  mediaType?: string
  filename?: string
}
```

### 5.2 粘贴内容处理

Claude Code 支持粘贴文本和图片:

```
文本: [Pasted text #1 +10 lines]
图片: [Image #2]
```

- **小内容**: 内联存储
- **大内容**: 哈希引用外部存储

---

## 6. 状态变化模式

### 6.1 选择器模式 (`state/selectors.ts`)

```typescript
// 典型的选择器函数
export const selectTasks = (state: AppState) => state.tasks
export const selectMCPTools = (state: AppState) => state.mcp.tools
export const selectIsConnected = (state: AppState) =>
  state.remoteConnectionStatus === 'connected'
```

### 6.2 变化监听 (`state/onChangeAppState.ts`)

```typescript
// 状态变化时的副作用处理
export function onChangeAppState(
  params: { newState: AppState; oldState: AppState }
): void {
  // 处理特定状态变化
  if (params.newState.expandedView !== params.oldState.expandedView) {
    // 视图切换逻辑
  }
}
```

---

## 7. 与 React 组件的集成

### 7.1 Ink 组件中的使用

Claude Code 使用 Ink (React for CLI)：

```typescript
// 典型的组件订阅模式
import { useState, useEffect } from 'react'
import { getState } from './state/store.js'

function TaskList() {
  const [tasks, setTasks] = useState(() => getState().tasks)

  useEffect(() => {
    const unsubscribe = getState().subscribe(() => {
      setTasks(getState().tasks)
    })
    return unsubscribe
  }, [])

  return (...) // 渲染任务列表
}
```

---

## 8. 检查点 (Checkpoint) 机制

### 8.1 启动检查点

```typescript
// src/utils/startupProfiler.ts
import { profileCheckpoint, profileReport } from './utils/startupProfiler.js'

// 在 main.tsx 入口处
profileCheckpoint('main_tsx_entry')
```

### 8.2 功能标志

通过 `feature()` 函数控制功能开关：

```typescript
import { feature } from 'bun:bundle'

// 团队记忆特性
const teamMemPaths = feature('TEAMMEM')
  ? require('./teamMemPaths.js')
  : null
```

---

## 9. 总结

### 设计原则

| 原则 | 实现 |
|------|------|
| 轻量级 | 35 行核心代码 |
| 可预测 | 不可变状态更新 |
| 可订阅 | 观察者模式 |
| 可恢复 | Session 持久化 |

### 优势

✅ 简单直观，容易理解
✅ 无外部依赖
✅ 支持时间旅行调试
✅ 适合 CLI 环境

### 局限

⚠️ 无 middleware 扩展机制
⚠️ 无异步状态处理原生支持
⚠️ 需要手动订阅管理

---

## 10. 相关文件

- `src/state/store.ts` - 核心 Store 实现
- `src/state/AppStateStore.ts` - AppState 定义
- `src/state/onChangeAppState.ts` - 状态变化处理
- `src/state/selectors.ts` - 状态选择器
- `src/utils/sessionStorage.ts` - 会话持久化
- `src/history.ts` - 历史记录管理

---

*持续更新中...*