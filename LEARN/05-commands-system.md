# Claude Code Commands 系统学习笔记

> 记录日期: 2026-04-02

---

## 1. Commands 概述

Claude Code 包含 **101 个命令**，通过 `/` 斜杠命令触发。

### 1.1 命令分类

```
src/commands/ (101 个命令)
├── 核心命令: help, clear, status, config
├── Git 操作: commit, branch, diff, merge
├── 会话管理: session, resume, compact
├── 记忆系统: memory, context
├── 开发者工具: mcp, skills, doctor
└── 平台集成: desktop, mobile, chrome
```

---

## 2. Command 类型定义

### 2.1 命令基础结构

```typescript
// src/types/command.ts

export type CommandBase = {
  name: string                    // 命令名称
  aliases?: string[]              // 别名
  description: string             // 描述
  isEnabled?: () => boolean       // 是否启用
  isHidden?: boolean              // 是否隐藏
  argumentHint?: string           // 参数提示
  whenToUse?: string              // 使用场景
  version?: string                // 版本
  disableModelInvocation?: boolean  // 是否禁用模型调用
  userInvocable?: boolean         // 是否可用户调用
  loadedFrom?: 'commands' | 'skills' | 'plugin' | 'mcp'  // 来源
  kind?: 'workflow'               // 工作流类型
  immediate?: boolean             // 立即执行
  isSensitive?: boolean           // 敏感命令
}
```

### 2.2 命令类型变体

```typescript
// 三种命令类型

// 1. Prompt 命令 - 转换为系统提示
export type PromptCommand = {
  type: 'prompt'
  progressMessage: string
  getPromptForCommand(args: string, context: ToolUseContext): Promise<ContentBlockParam[]>
}

// 2. Local 命令 - 本地执行
type LocalCommand = {
  type: 'local'
  supportsNonInteractive: boolean
  load: () => Promise<LocalCommandModule>  // 懒加载
}

// 3. LocalJSX 命令 - 带 UI
type LocalJSXCommand = {
  type: 'local-jsx'
  load: () => Promise<LocalJSXCommandModule>
}

export type Command = CommandBase & (PromptCommand | LocalCommand | LocalJSXCommand)
```

---

## 3. 命令执行流程

### 3.1 命令调用接口

```typescript
// 本地命令调用
export type LocalCommandCall = (
  args: string,
  context: LocalJSXCommandContext,
) => Promise<LocalCommandResult>

// 本地 JSX 命令调用 (带 UI)
export type LocalJSXCommandCall = (
  onDone: LocalJSXCommandOnDone,
  context: ToolUseContext & LocalJSXCommandContext,
  args: string,
) => Promise<React.ReactNode>
```

### 3.2 命令上下文

```typescript
export type LocalJSXCommandContext = ToolUseContext & {
  canUseTool?: CanUseToolFn
  setMessages: (updater: (prev: Message[]) => Message[]) => void
  options: {
    dynamicMcpConfig?: Record<string, ScopedMcpServerConfig>
    ideInstallationStatus: IDEExtensionInstallationStatus | null
    theme: ThemeName
  }
  onChangeAPIKey: () => void
  resume?: (sessionId: UUID, log: LogOption, entrypoint: ResumeEntrypoint) => Promise<void>
}
```

### 3.3 命令完成回调

```typescript
export type LocalJSXCommandOnDone = (
  result?: string,
  options?: {
    display?: 'skip' | 'system' | 'user'  // 显示方式
    shouldQuery?: boolean                  // 是否继续查询
    metaMessages?: string[]                // 元消息
    nextInput?: string                     // 下次输入
    submitNextInput?: boolean              // 提交下次输入
  },
) => void
```

---

## 4. 命令可用性

### 4.1 平台限制

```typescript
export type CommandAvailability =
  | 'claude-ai'  // claude.ai OAuth 订阅者
  | 'console'    // Console API 密钥用户

// 示例
const command = {
  name: 'share',
  availability: ['claude-ai'],
  // 只有 claude.ai 订阅者可见
}
```

### 4.2 启用条件

```typescript
// 通过函数动态控制
const command = {
  name: 'voice',
  isEnabled: () => feature('VOICE_MODE'),
  // 只有 VOICE_MODE 特性开启时可见
}
```

---

## 5. 核心命令示例

### 5.1 Memory 命令

```typescript
// src/commands/memory/index.ts
import memory from './commands/memory/index.js'

// 导出命令
export default {
  name: 'memory',
  description: 'Manage your memory',
  type: 'local-jsx',
  load: async () => {
    const { call } = await import('./MemoryPanel.js')
    return { call }
  }
}
```

### 5.2 Session 命令

```typescript
// src/commands/session/index.ts
export default {
  name: 'session',
  description: 'Manage Claude Code sessions',
  subcommands: ['list', 'resume', 'delete'],
  // ...
}
```

---

## 6. 懒加载模式

### 6.1 为什么要懒加载

- **性能**: 避免启动时加载所有命令
- **内存**: 按需加载重型依赖
- **条件**: 根据特性标志加载

### 6.2 实现方式

```typescript
// 懒加载示例
const command = {
  name: 'voice',
  type: 'local-jsx',
  load: async () => {
    // 只有在用户调用时才加载
    const { VoicePanel } = await import('./VoicePanel.js')
    return { call: VoicePanel }
  }
}

// 条件加载 (特性标志)
const voiceCommand = feature('VOICE_MODE')
  ? require('./commands/voice/index.js').default
  : null
```

---

## 7. Skill 与 Command

### 7.1 Skill 是特殊的 Command

```typescript
// Skill 本质上是 PromptCommand
export type Skill = {
  type: 'prompt'
  source: 'skill'
  hooks?: HooksSettings         // Skill 钩子
  skillRoot?: string            // 资源目录
  context?: 'inline' | 'fork'   // 执行上下文
  agent?: string                // Agent 类型
  paths?: string[]              // 适用文件模式
}
```

### 7.2 加载来源

```typescript
loadedFrom:
  | 'commands_DEPRECATED'   // 旧命令
  | 'skills'                // Skills 目录
  | 'plugin'                // 插件
  | 'managed'               // 托管
  | 'bundled'               // 内置
  | 'mcp'                   // MCP 服务器
```

---

## 8. 重要命令列表

### 8.1 常用命令

| 命令 | 功能 |
|------|------|
| `/help` | 显示帮助 |
| `/clear` | 清除对话 |
| `/status` | 显示状态 |
| `/config` | 配置设置 |
| `/session` | 会话管理 |

### 8.2 开发命令

| 命令 | 功能 |
|------|------|
| `/mcp` | MCP 服务器管理 |
| `/skills` | 技能管理 |
| `/compact` | 压缩上下文 |
| `/doctor` | 诊断问题 |

### 8.3 Git 命令

| 命令 | 功能 |
|------|------|
| `/commit` | Git 提交 |
| `/diff` | 查看差异 |
| `/branch` | 分支管理 |
| `/review` | 代码审查 |

### 8.4 平台命令

| 命令 | 功能 |
|------|------|
| `/desktop` | 桌面应用 |
| `/mobile` | 移动集成 |
| `/chrome` | Chrome 扩展 |
| `/share` | 分享会话 |

---

## 9. 命令执行模式

### 9.1 即时执行

```typescript
// immediate: true - 不等待停止点
const command = {
  name: 'interrupt',
  immediate: true,
  // 立即中断当前执行
}
```

### 9.2 等待执行

```typescript
// 默认模式 - 等待工具执行完成
const command = {
  name: 'memory',
  // 在工具执行完成后执行
}
```

---

## 10. 总结

### 设计亮点

| 特性 | 实现 |
|------|------|
| 类型安全 | 完整 TypeScript 定义 |
| 懒加载 | 按需加载重型模块 |
| 平台适配 | 可用性检查机制 |
| UI 集成 | 支持 React 组件 |
| 可扩展 | 支持插件和 MCP |

### 架构分层

```
用户输入
   ↓
Commands 注册 (101个)
   ↓
命令解析 (/memory)
   ↓
懒加载模块
   ↓
执行 (local/prompt/local-jsx)
   ↓
结果处理
```

---

## 11. 相关文件

- `src/commands.ts` - 命令注册
- `src/types/command.ts` - 类型定义
- `src/commands/memory/` - 记忆命令
- `src/commands/session/` - 会话命令
- `src/skills/` - 技能目录

---

*持续更新中...*