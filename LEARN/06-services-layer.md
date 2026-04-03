# Claude Code Services 层学习笔记

> 记录日期: 2026-04-02

---

## 1. Services 概述

Claude Code 包含 **35+ 个服务模块**，提供后端功能支持。

### 1.1 服务分类

```
src/services/ (35+ 服务)
├── api/              # API 客户端 (20+)
├── analytics/        # 分析与实验
├── mcp/              # Model Context Protocol
├── compact/          # 上下文压缩
├── oauth/            # OAuth 认证
├── plugins/          # 插件系统
├── lsp/              # Language Server
├── voice/            # 语音功能
├── policyLimits/     # 策略限制
└── remoteManagedSettings/  # 远程管理
```

---

## 2. 核心服务详解

### 2.1 API 服务 (`api/`)

| 服务 | 功能 |
|------|------|
| `bootstrap.ts` | 启动引导 |
| `claude.ts` | Claude API 客户端 |
| `client.ts` | 通用 HTTP 客户端 |
| `filesApi.ts` | 文件操作 API |
| `usage.ts` | 使用量统计 |
| `sessionIngress.ts` | 会话入口 |
| `errors.ts` | 错误处理 |

#### API 客户端示例

```typescript
// src/services/api/claude.ts
import { Anthropic } from '@anthropic-ai/sdk'

export async function createMessage(
  prompt: string,
  options: {
    model?: string
    maxTokens?: number
    system?: string
  }
) {
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY
  })

  return client.messages.create({
    model: options.model ?? 'claude-3-5-sonnet-20241022',
    max_tokens: options.maxTokens ?? 4096,
    messages: [{ role: 'user', content: prompt }]
  })
}
```

---

### 2.2 分析服务 (`analytics/`)

#### GrowthBook 特性开关

```typescript
// src/services/analytics/growthbook.ts
import { GrowthBook } from '@growthbook/growthbook'

// 用户属性
export type GrowthBookUserAttributes = {
  id: string
  sessionId: string
  deviceID: string
  platform: 'win32' | 'darwin' | 'linux'
  apiBaseUrlHost?: string
  organizationUUID?: string
  accountUUID?: string
  userType?: string
  subscriptionType?: string
  rateLimitTier?: string
  firstTokenTime?: number
  email?: string
  appVersion?: string
}

// 使用特性
export function getFeatureValue<T>(key: string, defaultValue: T): T {
  return client?.getFeatureValue(key, defaultValue) ?? defaultValue
}

// 检查特性
export function isFeatureEnabled(key: string): boolean {
  return client?.isOn(key) ?? false
}
```

#### 事件追踪

```typescript
// src/services/analytics/index.ts
import { logEvent } from 'src/services/analytics/index.js'

// 记录事件
logEvent('tengu_memdir_loaded', {
  total_file_count: fileCount,
  total_subdir_count: subdirCount
})
```

---

### 2.3 MCP 服务 (`mcp/`)

#### MCP 客户端

```typescript
// src/services/mcp/client.ts
import { Client } from '@modelcontextprotocol/sdk/client/index.js'

export async function createMcpClient(config: McpServerConfig) {
  const client = new Client(
    {
      name: 'claude-code',
      version: '1.0.0'
    },
    {
      capabilities: {}
    }
  )

  await client.connect(config.transport)
  return client
}
```

#### MCP 连接管理

```typescript
// src/services/mcp/MCPConnectionManager.tsx
export function useManageMCPConnections() {
  // 管理 MCP 服务器连接
  // 处理连接、断开、重连
}
```

#### MCP 类型定义

```typescript
// src/services/mcp/types.ts
export type McpServerConfig = {
  name: string
  command: string
  args?: string[]
  env?: Record<string, string>
}

export type MCPServerConnection = {
  name: string
  client: Client
  tools: Tool[]
  resources: ServerResource[]
}
```

---

### 2.4 压缩服务 (`compact/`)

```typescript
// src/services/compact/compact.ts
export interface CompactionResult {
  originalMessages: number
  compactedMessages: number
  removedTokens: number
}

// 压缩上下文
export async function compactContext(
  messages: Message[],
  options: { maxTokens?: number }
): Promise<CompactionResult> {
  // 压缩算法实现
}
```

---

### 2.5 OAuth 服务 (`oauth/`)

```typescript
// src/services/oauth/
export type OAuthConfig = {
  clientId: string
  clientSecret: string
  redirectUri: string
  authorizationUrl: string
  tokenUrl: string
}

// OAuth 流程
export async function startOAuthFlow(config: OAuthConfig): Promise<string> {
  // 生成授权 URL
}

export async function exchangeCode(code: string, config: OAuthConfig): Promise<TokenResponse> {
  // 交换授权码
}
```

---

## 3. 服务注册与依赖

### 3.1 初始化流程

```typescript
// src/entrypoints/init.ts
import { init } from './entrypoints/init.js'

async function main() {
  // 1. 初始化分析服务
  await initializeAnalytics()

  // 2. 初始化 GrowthBook
  await initializeGrowthBook()

  // 3. 加载 MCP 服务器
  await loadMcpServers()

  // 4. 初始化插件
  await initializePlugins()

  // 5. 启动主循环
  startMainLoop()
}
```

### 3.2 依赖注入

```typescript
// 服务之间通过函数调用和参数传递进行依赖管理
// 不使用复杂的依赖注入框架，保持简单
```

---

## 4. 远程管理

### 4.1 远程托管设置

```typescript
// src/services/remoteManagedSettings/
export interface RemoteSettings {
  allowedMcpServers?: string[]
  blockedCommands?: string[]
  maxTokens?: number
}

// 加载远程设置
export async function loadRemoteManagedSettings(): Promise<RemoteSettings> {
  // 从远程加载配置
}
```

### 4.2 策略限制

```typescript
// src/services/policyLimits/
export interface PolicyLimits {
  maxTokensPerHour: number
  maxConcurrentRequests: number
  allowedTools: string[]
}

// 检查策略
export async function isPolicyAllowed(action: string): Promise<boolean> {
  const limits = await loadPolicyLimits()
  return limits.allowedActions.includes(action)
}
```

---

## 5. 服务通信

### 5.1 HTTP 客户端

```typescript
// src/services/api/client.ts
export async function request<T>(
  url: string,
  options: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }

  return response.json()
}
```

### 5.2 重试机制

```typescript
// src/services/api/withRetry.ts
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number
    backoff?: 'linear' | 'exponential'
  }
): Promise<T> {
  let lastError: Error | undefined

  for (let i = 0; i < (options.maxRetries ?? 3); i++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      await sleep(Math.pow(2, i) * 1000) // 指数退避
    }
  }

  throw lastError
}
```

---

## 6. 错误处理

### 6.1 统一错误类型

```typescript
// src/services/api/errors.ts
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code?: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// 错误处理
export function handleApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (error instanceof Error) {
    return new ApiError(error.message, 500)
  }

  return new ApiError('Unknown error', 500)
}
```

---

## 7. 缓存策略

### 7.1 内存缓存

```typescript
// 使用 lodash-es memoize
import { memoize } from 'lodash-es'

const cachedFn = memoize(async (key: string) => {
  return fetchData(key)
}, (key) => key)
```

### 7.2 特性值缓存

```typescript
// GrowthBook 特性缓存
export function getFeatureValue_CACHED_MAY_BE_STALE<T>(
  key: string,
  defaultValue: T
): T {
  // 返回缓存值（可能过期）
  return cachedFeatures.get(key) ?? defaultValue
}
```

---

## 8. 总结

### 服务架构特点

| 特性 | 实现 |
|------|------|
| 模块化 | 每个服务独立职责 |
| 懒加载 | 按需加载服务 |
| 类型安全 | 完整 TypeScript |
| 错误处理 | 统一错误类型 |
| 重试机制 | 指数退避 |

### 服务间通信

```
用户输入
   ↓
Commands/Tools
   ↓
Services (API/Analytics/MCP)
   ↓
外部系统 (Claude API/MCP Servers)
   ↓
响应处理
   ↓
UI 渲染
```

---

## 9. 相关文件

- `src/services/api/` - API 客户端
- `src/services/analytics/` - 分析服务
- `src/services/mcp/` - MCP 集成
- `src/services/compact/` - 压缩服务
- `src/services/oauth/` - 认证服务

---

*持续更新中...*