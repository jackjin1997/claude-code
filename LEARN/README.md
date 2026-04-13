# Claude Code 源码学习笔记

> 持续更新中...

## 目录

| 序号 | 模块 | 描述 | 状态 |
|------|------|------|------|
| 01 | Memory 模块 | 文件型持久化记忆系统 | ✅ 完成 |
| 02 | State Management | 状态管理模式与实现 | ✅ 完成 |
| 03 | React Hooks | 85 个自定义 Hooks 架构 | ✅ 完成 |
| 04 | Tools System | 43 个工具的实现与权限系统 | ✅ 完成 |
| 05 | Commands | CLI 命令系统 | ✅ 完成 |
| 06 | Services | 后端服务层 | ✅ 完成 |
| 07 | Ink UI | CLI UI 框架 | ✅ 完成 |
| 08 | RAG 与召回 | Claude Code 是否使用 RAG | ✅ 完成 |
| 09 | 文档腐败 | 大型知识库如何影响 Claude | ✅ 完成 |
| 10 | MCP 集成 | Model Context Protocol | 📋 计划中 |
| 11 | 安全系统 | 权限与验证 | 📋 计划中 |
| 12 | 整体架构 | 系统架构总结 | 📋 计划中 |

---

## 模块快速导航

### 已完成

#### 01 - Memory 模块
- 4 种记忆类型: user, feedback, project, reference
- MEMORY.md 索引文件格式
- 团队记忆机制
- 记忆时效管理
- 存储路径配置

#### 02 - State Management
- 自定义 Store 模式 (35 行核心代码)
- AppState 结构详解
- Session Storage 持久化
- History 管理
- 变化监听模式

#### 03 - React Hooks
- useAppState 核心模式
- 85 个自定义 Hooks 分类
- Selector 优化模式
- Ink 集成
- 性能优化

#### 04 - Tools System
- 43 个核心工具
- Tool 类型定义
- 权限系统
- 安全验证机制
- BashTool 详解

#### 05 - Commands
- 101 个 CLI 命令
- 命令类型: Prompt/Local/LocalJSX
- 懒加载机制
- Skill 集成

#### 06 - Services
- 35+ 后端服务
- API 客户端
- 分析与 GrowthBook
- MCP 集成
- 压缩服务

#### 07 - Ink UI
- React for CLI
- Box/Text 组件系统
- useInput/useApp Hooks
- Yoga 布局引擎

#### 08 - RAG 与召回
- 代码库里未见标准 embedding-based RAG
- memory 属于 frontmatter + sideQuery 召回
- GlobalSearch 属于 ripgrep 文本搜索
- file-index 属于模糊文件检索

#### 09 - 文档腐败
- 大型文档库不会天然让 Claude 变强
- 结构不稳和知识腐败会明显拉低表现
- Claude 更怕“层级混乱”而不是“文档多”
- 顶层索引和权威边界非常重要

---

## 学习笔记列表

```
LEARN/
├── README.md              # 本索引文件
├── 01-memory-module.md    # Memory 记忆系统
├── 02-state-management.md # 状态管理
├── 03-react-hooks.md      # React Hooks
├── 04-tools-system.md     # 工具系统
├── 05-commands-system.md  # 命令系统
├── 06-services-layer.md   # 服务层
├── 07-ink-ui-framework.md # Ink UI 框架
├── 08-rag-vs-claude-code.md # RAG 与 Claude Code 的关系
└── 09-doc-rot-and-knowledge-corruption.md # 文档腐败与知识库质量
```

---

## 学习方法

### 推荐的阅读顺序

1. **先看架构**: 02-State Management → 03-React Hooks
2. **再看核心功能**: 01-Memory → 04-Tools
3. **深入细节**: 根据兴趣选择

### 代码阅读技巧

```bash
# 查看目录结构
ls -la src/

# 查看模块数量
ls src/hooks/ | wc -l  # 85 个 hooks
ls src/tools/ | wc -l  # 43 个工具
ls src/commands/ | wc -l  # 104 个命令

# 查看核心文件大小
wc -l src/main.tsx  # 入口文件 (800KB+)
wc -l src/Tool.ts   # 工具定义
```

---

## 贡献指南

欢迎提交学习笔记！

### 格式要求

- 文件名: `XX-<module-name>.md`
- 语言: 中文
- 包含代码示例
- 标注源码版本

### 笔记结构

```
# <模块名> 学习笔记

> 记录日期: YYYY-MM-DD

## 1. 概述
## 2. 核心概念
## 3. 实现细节
## 4. 代码示例
## 5. 总结
## 相关文件
```

---

*让我们一起深入理解 Claude Code 的设计与实现！*