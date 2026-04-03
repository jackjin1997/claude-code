# Claude Code Tools 系统学习笔记

> 记录日期: 2026-04-02

---

## 1. 工具系统概述

Claude Code 包含 **43 个核心工具**，分为以下几类:

- **文件操作**: Read, Write, Edit, Glob, Grep
- **Shell 执行**: Bash, PowerShell
- **代码编辑**: NotebookEdit, LSPTool
- **任务管理**: TaskCreate, TaskList, TaskUpdate
- **MCP 集成**: MCPTool, ListMcpResourcesTool
- **系统**: Config, Skill, ScheduleCron
- **网络**: WebFetch, WebSearch

---

## 2. Tool 类型定义 (`Tool.ts`)

### 2.1 核心结构

```typescript
export type Tool<
  Input = AnyObject,    // 输入参数类型 (Zod schema)
  Output = unknown,     // 输出类型
  P = ToolProgressData, // 进度数据类型
> = {
  // 工具别名 (向后兼容)
  aliases?: string[]

  // 搜索提示 (3-10 词)
  searchHint?: string

  // 核心方法: 执行工具
  call(
    args: Input,
    context: ToolUseContext,
    canUseTool: CanUseToolFn,
    parentMessage: AssistantMessage,
    onProgress?: ToolCallProgress<P>
  ): Promise<ToolResult<Output>>

  // 描述方法: 生成工具描述
  description(
    input: Input,
    options: {...}
  ): Promise<string>

  // 输入 Schema (Zod)
  inputSchema: Input

  // JSON Schema (可选, MCP 工具用)
  inputJSONSchema?: ToolInputJSONSchema

  // 输出 Schema
  outputSchema?: z.ZodType<unknown>
}
```

### 2.2 工具能力方法

```typescript
// 输入是否等价 (用于去重)
inputsEquivalent?(a: Input, b: Input): boolean

// 是否并发安全
isConcurrencySafe(input: Input): boolean

// 是否启用
isEnabled(): boolean

// 是否只读
isReadOnly(input: Input): boolean

// 是否破坏性操作
isDestructive?(input: Input): boolean

// 中断行为
interruptBehavior?(): 'cancel' | 'block'

// 是否为搜索/读取命令
isSearchOrReadCommand?(input: Input): {
  isSearch: boolean
  isRead: boolean
  isList?: boolean
}

// 是否开放世界
isOpenWorld?(input: Input): boolean

// 是否需要用户交互
requiresUserInteraction?(): boolean

// 是否为 MCP 工具
isMcp?: boolean
```

---

## 3. 工具权限系统

### 3.1 权限模式

```typescript
export type PermissionMode =
  | 'default'    // 默认模式
  | 'auto'       // 自动批准
  | 'ask'        // 每次询问
  | 'bypass'     // 绕过权限检查
```

### 3.2 权限上下文

```typescript
export type ToolPermissionContext = {
  mode: PermissionMode
  additionalWorkingDirectories: Map<string, AdditionalWorkingDirectory>
  alwaysAllowRules: ToolPermissionRulesBySource  // 总是允许的规则
  alwaysDenyRules: ToolPermissionRulesBySource   // 总是拒绝的规则
  alwaysAskRules: ToolPermissionRulesBySource    // 总是询问的规则
  isBypassPermissionsModeAvailable: boolean
  isAutoModeAvailable?: boolean
  shouldAvoidPermissionPrompts?: boolean         // 自动拒绝权限弹窗
  prePlanMode?: PermissionMode                    // Plan 模式前的权限模式
}
```

### 3.3 BashTool 权限示例

```typescript
// src/tools/BashTool/bashPermissions.ts

// 危险命令检测
const DANGEROUS_PATTERNS = [
  /rm\s+-rf/i,
  /:(){ :|:& };:/i,        // Fork bomb
  /curl.*\|.*sh/i,          // Pipe to shell
  /wget.*\|.*sh/i,
  /dd\s+if=/i,             // 磁盘写入
]

// 只读命令白名单
const READONLY_COMMANDS = [
  'git status',
  'git log',
  'ls',
  'cat',
  'head',
  'tail',
  'grep',
  'find . -type f',
]
```

---

## 4. 工具执行流程

### 4.1 执行上下文

```typescript
export type ToolUseContext = {
  options: {
    commands: Command[]
    debug: boolean
    mainLoopModel: string
    tools: Tools
    thinkingConfig: ThinkingConfig
    mcpClients: MCPServerConnection[]
    // ...
  }
  abortController: AbortController
  readFileState: FileStateCache
  getAppState(): AppState
  setAppState(f: (prev: AppState) => AppState): void
  // ...
}
```

### 4.2 进度回调

```typescript
export type ToolCallProgress<P> = (
  progress: ToolProgress<P>
) => void

// 工具结果
export type ToolResult<T> = {
  success: boolean
  output: T
  error?: string
}
```

---

## 5. 工具目录结构

### 5.1 BashTool 结构

```
src/tools/BashTool/
├── BashTool.tsx           # 主工具实现 (160KB)
├── BashToolResultMessage.tsx  # 结果渲染
├── bashPermissions.ts     # 权限检查 (98KB)
├── bashSecurity.ts        # 安全验证 (102KB)
├── pathValidation.ts      # 路径验证
├── readOnlyValidation.ts  # 只读验证
├── sedValidation.ts       # Sed 命令验证
├── destructiveCommandWarning.ts  # 危险命令警告
├── shouldUseSandbox.ts    # 沙箱决策
├── UI.tsx                 # UI 组件
├── utils.ts               # 工具函数
└── prompt.ts              # 提示词
```

### 5.2 工具目录模式

```
src/tools/<ToolName>/
├── <ToolName>.tsx         # 主工具 (或 .ts)
├── <ToolName>ResultMessage.tsx  # 结果展示
├── prompt.ts              # 工具相关提示
├── permissions.ts         # 权限逻辑
├── validation.ts          # 验证逻辑
├── UI.tsx                 # 交互式 UI 组件
└── utils.ts               # 辅助函数
```

---

## 6. 工具注册与加载

### 6.1 工具获取

```typescript
// src/tools.ts
import { getTools } from './tools.js'

// 获取所有可用工具
const tools = await getTools(options)
```

### 6.2 工具定义

```typescript
// 工具数组类型
export type Tools = readonly Tool[]
```

---

## 7. 工具分类详解

### 7.1 文件操作工具

| 工具 | 功能 | 特点 |
|------|------|------|
| FileReadTool | 读取文件 | 支持大文件、编码检测 |
| FileWriteTool | 写入文件 | 自动创建目录 |
| FileEditTool | 编辑文件 | 精确 diff 显示 |
| GlobTool | 文件搜索 | 支持 glob 模式 |
| GrepTool | 内容搜索 | 正则表达式支持 |

### 7.2 执行工具

| 工具 | 功能 | 特点 |
|------|------|------|
| BashTool | Shell 执行 | 权限检查、安全验证 |
| PowerShellTool | PS 执行 | Windows 专用 |
| REPLTool | REPL 交互 | 会话状态保持 |

### 7.3 任务编排工具

| 工具 | 功能 | 特点 |
|------|------|------|
| TaskCreateTool | 创建任务 | 支持依赖管理 |
| TaskListTool | 任务列表 | 状态追踪 |
| TaskUpdateTool | 更新任务 | 进度同步 |
| TaskStopTool | 停止任务 | 清理资源 |

### 7.4 MCP 工具

| 工具 | 功能 |
|------|------|
| MCPTool | 调用 MCP 服务器 |
| ListMcpResourcesTool | 列出资源 |
| ReadMcpResourceTool | 读取资源 |
| McpAuthTool | 认证管理 |

---

## 8. 安全机制

### 8.1 路径验证

```typescript
// pathValidation.ts
export function validatePath(
  input: string,
  context: ToolUseContext
): ValidationResult {
  // 检查路径遍历攻击
  if (input.includes('..')) {
    return { result: false, message: 'Path traversal detected' }
  }
  // 检查危险路径
  if (isSystemPath(input)) {
    return { result: false, message: 'System path not allowed' }
  }
  return { result: true }
}
```

### 8.2 命令验证

```typescript
// readOnlyValidation.ts
export function isReadOnlyCommand(command: string): boolean {
  return READONLY_COMMANDS.some(cmd =>
    command.startsWith(cmd)
  )
}
```

### 8.3 破坏性操作警告

```typescript
// destructiveCommandWarning.ts
export function checkDestructiveCommand(
  command: string
): string | null {
  for (const pattern of DESTRUCTIVE_PATTERNS) {
    if (pattern.test(command)) {
      return formatWarning(pattern, command)
    }
  }
  return null
}
```

---

## 9. 工具 UI 组件

### 9.1 BashTool UI

```typescript
// BashTool/UI.tsx
export function BashToolUI({
  command,
  output,
  isRunning,
  onCancel
}: {
  command: string
  output: ToolResult<string>
  isRunning: boolean
  onCancel?: () => void
}) {
  return (
    <Box>
      <Color cyan>{'$ ' + command}</Color>
      {isRunning && <Spinner />}
      {output && <Box>{output.output}</Box>}
    </Box>
  )
}
```

---

## 10. 总结

### 设计亮点

| 特性 | 实现 |
|------|------|
| 类型安全 | 完整的 Zod schema 定义 |
| 权限系统 | 多模式权限控制 |
| 安全验证 | 多层安全检查 |
| 进度报告 | 实时进度回调 |
| UI 集成 | Ink 组件化渲染 |

### 扩展性

✅ 添加新工具只需实现 `Tool` 接口
✅ MCP 协议原生支持
✅ 权限规则可配置

---

## 11. 相关文件

- `src/Tool.ts` - 工具类型定义
- `src/tools.ts` - 工具加载
- `src/tools/BashTool/` - Bash 工具实现
- `src/tools/FileReadTool/` - 文件读取
- `src/tools/TaskCreateTool/` - 任务创建

---

*持续更新中...*