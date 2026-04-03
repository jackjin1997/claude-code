# Claude Code React Hooks 架构学习笔记

> 记录日期: 2026-04-02

---

## 1. Hooks 概览

Claude Code 包含 **85 个自定义 React Hooks**，为 CLI 应用提供状态管理、交互处理、UI 逻辑等功能。

### 1.1 目录结构

```
src/hooks/
├── useSettings.ts           # 设置访问
├── useTasksV2.ts            # 任务管理
├── useCommandKeybindings.tsx # 命令快捷键
├── usePromptSuggestion.ts   # 提示建议
├── useTextInput.ts          # 文本输入
├── useVirtualScroll.ts      # 虚拟滚动
├── useDiffInIDE.ts          # IDE 差异对比
├── useRemoteSession.ts      # 远程会话
├── useVoice.ts              # 语音功能
└── ... (85 个 hooks)
```

---

## 2. 核心模式: useAppState

### 2.1 基础用法

```typescript
// src/state/AppState.tsx

export function useAppState(selector) {
  const store = useAppStore()
  const get = () => {
    const state = store.getState()
    return selector(state)
  }
  return useSyncExternalStore(store.subscribe, get, get)
}
```

### 2.2 关键特性

1. **useSyncExternalStore**: React 18 的新 API，用于订阅外部数据源
2. **Selector 模式**: 只订阅需要的状态片段，避免不必要渲染
3. **SSR 安全**: 提供 `get()` 作为 isInSSR 参数

### 2.3 使用示例

```typescript
// 订阅特定状态
const tasks = useAppState(s => s.tasks)
const mcpTools = useAppState(s => s.mcp.tools)
const isConnected = useAppState(s => s.remoteConnectionStatus === 'connected')

// 订阅设置
const settings = useSettings() // useAppState(s => s.settings) 的包装

// 获取 setter（不触发重渲染）
const setState = useSetAppState()
```

---

## 3. Hook 分类

### 3.1 状态类 (State)

| Hook | 功能 |
|------|------|
| `useSettings()` | 访问应用设置 |
| `useTasksV2()` | 任务列表管理 |
| `useAssistantHistory()` | 对话历史 |
| `useFileHistorySnapshotInit()` | 文件历史快照 |

### 3.2 交互类 (Interaction)

| Hook | 功能 |
|------|------|
| `useCommandKeybindings()` | 命令快捷键 |
| `useTextInput()` | 文本输入处理 |
| `useArrowKeyHistory()` | 方向键导航 |
| `useTypeahead()` | 自动补全 |

### 3.3 UI 类 (UI)

| Hook | 功能 |
|------|------|
| `useVirtualScroll()` | 虚拟滚动列表 |
| `useTerminalSize()` | 终端尺寸响应 |
| `useDiffInIDE()` | IDE 差异视图 |
| `useDynamicConfig()` | 动态配置 |

### 3.4 功能类 (Feature)

| Hook | 功能 |
|------|------|
| `useRemoteSession()` | 远程会话管理 |
| `useReplBridge()` | REPL 桥接 |
| `useVoice()` | 语音交互 |
| `useSwarmInitialization()` | Agent Swarm 初始化 |

---

## 4. 高级模式

### 4.1 选择器优化

```typescript
// ❌ 不好: 每次 state 变化都重渲染
const state = useAppState(s => s)

// ✅ 好: 只订阅需要的状态
const tasks = useAppState(s => s.tasks)
const isExpanded = useAppState(s => s.expandedView === 'tasks')
```

### 4.2 派生状态

```typescript
// 计算派生状态（在组件内或用 useMemo）
const completedTasks = useMemo(() =>
  Object.values(tasks).filter(t => t.status === 'completed'),
  [tasks]
)
```

### 4.3 Context 组合

```typescript
// 使用多个 Context
const store = useAppStateStore()
const settings = useSettings()
const notifications = useNotifications()
```

---

## 5. 特殊 Hooks

### 5.1 useSetAppState

```typescript
// 返回 setter，不订阅状态变化
// 使用此 hook 的组件不会因为状态变化而重渲染
export function useSetAppState() {
  return useAppStore().setState
}
```

### 5.2 useAppStateMaybeOutsideOfProvider

```typescript
// 安全版本：在 Context 外部调用返回 undefined
export function useAppStateMaybeOutsideOfProvider(selector) {
  const store = useContext(AppStoreContext)
  if (!store) return undefined
  return useAppState(selector)
}
```

### 5.3 useAfterFirstRender

```typescript
// 只在首次渲染后执行（用于副作用）
export function useAfterFirstRender(callback: () => void)
```

---

## 6. Ink 特定集成

Claude Code 使用 **Ink** (React for CLI)，特有的 Hooks:

### 6.1 useInput

```typescript
// 处理终端输入
import { useInput } from 'ink'

useInput((input, key) => {
  if (key.return) {
    // 回车键
  }
  if (key.escape) {
    // ESC 键
  }
})
```

### 6.2 useApp

```typescript
// Ink 根组件
import { useApp } from 'ink'

const { exit } = useApp()
```

---

## 7. 自定义 Hooks 模式

### 7.1 典型结构

```typescript
export function useMyFeature() {
  const [state, setState] = useState(initialValue)

  // 副作用
  useEffect(() => {
    // 订阅/初始化逻辑
    return () => // 清理逻辑
  }, [dependencies])

  // 回调
  const handleAction = useCallback((param) => {
    // 处理逻辑
  }, [dependencies])

  return { state, handleAction }
}
```

### 7.2 与 Store 集成

```typescript
export function useTaskActions() {
  const setState = useSetAppState()

  const addTask = useCallback((task: Task) => {
    setState(prev => ({
      ...prev,
      tasks: { ...prev.tasks, [task.id]: task }
    }))
  }, [setState])

  return { addTask }
}
```

---

## 8. 性能优化

### 8.1 Memoization

```typescript
// 使用 useCallback 稳定回调引用
const handleSubmit = useCallback((text: string) => {
  setValue(text)
}, [])

// 使用 useMemo 缓存计算结果
const filteredItems = useMemo(() =>
  items.filter(item => item.active),
  [items]
)
```

### 8.2 避免重渲染

```typescript
// 将重渲染组件提取出去
const HeavyComponent = memo(function HeavyComponent({ data }) {
  // 只有 data 变化时才重渲染
})
```

---

## 9. 总结

### 设计原则

| 原则 | 实现 |
|------|------|
| 单一职责 | 每个 hook 只做一件事 |
| 组合优先 | 通过组合 hooks 构建复杂逻辑 |
| 性能敏感 | 使用 selector 避免不必要渲染 |
| 类型安全 | 完整的 TypeScript 类型 |

### 最佳实践

✅ 使用 selector 订阅细粒度状态
✅ 依赖数组要完整
✅ cleanup 函数要正确返回
✅ 复杂逻辑抽取为自定义 hooks

---

## 10. 相关文件

- `src/state/AppState.tsx` - 核心状态 Provider
- `src/state/store.ts` - Store 实现
- `src/hooks/useSettings.ts` - 设置 Hook 示例
- `src/hooks/useTasksV2.ts` - 任务管理 Hook

---

*持续更新中...*