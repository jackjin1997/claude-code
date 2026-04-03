# Claude Code Memory 模块学习笔记

> 记录日期: 2026-04-02
> 源码版本: Claude Code CLI
> 目标: 理解 Claude Code 的记忆系统架构

---

## 1. 概述

Claude Code 使用**基于文件的持久化记忆系统**，这是一种独特的设计决策。记忆不是存储在数据库中，而是直接存储为 Markdown 文件，位于项目目录下的 `memory/` 文件夹中。

### 设计理念

> "Memories are constrained to four types capturing context NOT derivable from the current project state. Code patterns, architecture, git history, and file structure are derivable (via grep/git/CLAUDE.md) and should NOT be saved as memories."

核心原则：**只保存无法从当前项目状态推导的信息**

---

## 2. Memory 类型分类

Claude Code 将记忆分为 **4 种类型** (`memoryTypes.ts`):

### 2.1 User (用户)
- **范围**: 始终私有 (private)
- **内容**: 用户角色、目标、职责、知识背景
- **保存时机**: 了解用户的任何细节时
- **示例**:
  ```
  user: I'm a data scientist investigating what logging we have in place
  assistant: [saves private user memory: user is a data scientist, currently focused on observability/logging]
  ```

### 2.2 Feedback (反馈)
- **范围**: 默认为私有，团队级仅在明确是项目级约定时
- **内容**: 用户给出的工作指导（避免什么、保持什么）
- **保存时机**: 用户纠正或确认非显而易见的方法时
- **结构**: 规则本身 → **Why:** (原因) → **How to apply:** (如何应用)

### 2.3 Project (项目)
- **范围**: 私有或团队，强烈偏向团队
- **内容**: 正在进行的项目信息、目标、计划、缺陷
- **保存时机**: 了解谁在做什么、为什么、何时
- **重要**: 相对日期转为绝对日期 (如 "Thursday" → "2026-03-05")

### 2.4 Reference (引用)
- **范围**: 通常为团队级
- **内容**: 外部系统信息的指针（如 Linear 项目、Slack 频道）
- **保存时机**: 了解外部系统资源及其用途时

---

## 3. 不应保存的内容

根据 `WHAT_NOT_TO_SAVE_SECTION`:

- ❌ 代码模式、约定、架构、文件路径、项目结构
- ❌ Git 历史、最近变更、谁改了什么
- ❌ 调试解决方案或修复方法
- ❌ CLAUDE.md 中已记录的内容
- ❌ 临时任务细节：进行中的工作、临时状态

---

## 4. 存储结构

### 4.1 目录布局

```
~/.claude/projects/<project-slug>/memory/
├── MEMORY.md              # 记忆索引文件
├── user_role.md           # 用户记忆
├── feedback_testing.md    # 反馈记忆
├── project_release.md     # 项目记忆
└── reference_linear.md    # 引用记忆
```

### 4.2 MEMORY.md 索引文件

- **作用**: 记忆的索引目录，不是记忆本身
- **格式**: 每个条目一行，格式为 `- [Title](file.md) — one-line hook`
- **限制**:
  - 最多 200 行
  - 最大 25KB
  - 超过限制会截断并警告

### 4.3 记忆文件格式

```markdown
---
name: {{memory name}}
description: {{one-line description — used to decide relevance in future conversations}}
type: {{user, feedback, project, reference}}
---

{{memory content — for feedback/project types, structure as: rule/fact, then **Why:** and **How to apply:** lines}}
```

---

## 5. 核心模块分析

### 5.1 `memdir/` 目录结构

| 文件 | 功能 |
|------|------|
| `memdir.ts` | 主模块：构建记忆提示、读取 MEMORY.md |
| `memoryTypes.ts` | 类型定义和系统提示文本 |
| `paths.ts` | 记忆目录路径解析 |
| `findRelevantMemories.ts` | 查找相关记忆 |
| `memoryScan.ts` | 记忆扫描 |
| `memoryAge.ts` | 记忆时效管理 |
| `teamMemPaths.ts` | 团队记忆路径管理 |
| `teamMemPrompts.ts` | 团队记忆提示 |

### 5.2 路径解析 (`paths.ts`)

```typescript
// 自动记忆启用检查
export function isAutoMemoryEnabled(): boolean {
  // 优先级:
  // 1. CLAUDE_CODE_DISABLE_AUTO_MEMORY 环境变量
  // 2. CLAUDE_CODE_SIMPLE (--bare 模式) → 关闭
  // 3. CCR 无持久存储 → 关闭
  // 4. settings.json 的 autoMemoryEnabled
  // 5. 默认: 启用
}

// 记忆基础目录
export function getMemoryBaseDir(): string {
  // 1. CLAUDE_CODE_REMOTE_MEMORY_DIR (远程CCR)
  // 2. ~/.claude (默认)
}
```

### 5.3 团队记忆 (Team Memory)

通过 `feature('TEAMMEM')` 特性标志启用：

- **私有记忆**: `~/.claude/projects/<slug>/memory/`
- **团队记忆**: `~/.claude/projects/<slug>/memory/team/`

团队记忆功能：
- 安全路径验证（防止路径遍历攻击）
- Unicode 标准化检查
- 跨团队成员共享项目级知识

---

## 6. 记忆访问时机

根据 `WHEN_TO_ACCESS_SECTION`:

1. **主动访问**: 记忆似乎相关，或用户引用之前对话的工作
2. **强制访问**: 用户明确要求检查、回忆或记住
3. **忽略指令**: 用户说"忽略关于 X 的记忆" → 完全像 MEMORY.md 空文件一样处理
4. **验证原则**: 记忆可能过时，使用前需验证当前状态

### 信任原则 (`TRUSTING_RECALL_SECTION`)

> 记忆说 X 存在 ≠ X 现在存在

- 记忆命名文件路径 → 检查文件是否存在
- 记忆命名函数或标志 → grep 搜索
- 用户即将根据记忆行动 → 先验证

---

## 7. 与其他持久化机制的区别

| 机制 | 用途 | 范围 |
|------|------|------|
| **Memory** | 跨会话的长期记忆 | 未来对话 |
| **Plan** | 实现过程中的方法对齐 | 当前对话 |
| **Tasks** | 当前对话的工作步骤追踪 | 当前对话 |

---

## 8. 关键实现细节

### 8.1 记忆截断逻辑

```typescript
// memdir.ts
export function truncateEntrypointContent(raw: string): EntrypointTruncation {
  // 1. 先按行截断 (200行)
  // 2. 再按字节截断 (25KB)
  // 返回截断内容 + 警告信息
}
```

### 8.2 记忆提取后台任务

- 特性: `EXTRACT_MEMORIES`
- 运行: 主要 agent 写入记忆后，后台 agent 检查是否有遗漏
- 目的: 确保重要记忆不被遗漏

### 8.3 安全考虑

- 路径遍历防护 (`teamMemPaths.ts`)
- Unicode 归一化攻击防御
- Null 字节拒绝

---

## 9. 扩展阅读

### 相关文件
- `src/memdir/memdir.ts` - 主模块实现
- `src/memdir/memoryTypes.ts` - 类型系统定义
- `src/memdir/paths.ts` - 路径管理
- `src/components/memory/MemoryFileSelector.tsx` - UI 组件
- `src/state/AppStateStore.ts` - 应用状态存储

### 相关命令
- `/remember` - 记忆管理命令
- `/forget` - 忘记特定记忆

---

## 10. 总结

Claude Code 的记忆系统是一个精心设计的文件-based 持久化方案:

✅ **优点**:
- 简单直观，用户可直接查看和编辑
- Markdown 格式便于版本控制
- 类型系统避免了记忆混乱
- 团队级共享机制支持协作

⚠️ **注意**:
- 记忆需要手动维护（写入索引）
- 需要定期清理过时记忆
- 依赖文件系统的可靠性

---

*持续更新中...*