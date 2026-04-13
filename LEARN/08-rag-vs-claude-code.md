# Claude Code 与 RAG 的关系学习笔记

> 记录日期: 2026-04-03

---

## 1. 结论先说

从当前源码来看，**Claude Code 没有明显采用标准 RAG（Retrieval-Augmented Generation）架构**。

更准确地说：

- ✅ 有很多 **retrieval / search / recall** 机制
- ❌ 没看到典型的 **embedding + vector store + chunk retrieval** 链路
- ✅ 更像 **大上下文 + 文件系统索引 + LLM 选择性召回**

---

## 2. 什么叫“标准 RAG”

典型 RAG 一般会包含这些组件：

1. 文档切块（chunking）
2. 生成 embedding
3. 写入向量数据库（FAISS / Pinecone / Chroma / Weaviate / pgvector 等）
4. 用户查询时做相似度检索
5. 将 top-k 片段拼进 prompt

如果 Claude Code 采用标准 RAG，我们通常能在源码里看到：

- embedding 相关调用
- vector DB 依赖
- chunk storage / indexer
- similarity search / nearest neighbor 检索逻辑

---

## 3. 这次排查看了什么

### 3.1 关键词排查

重点搜索了这些痕迹：

- `embedding`
- `vector`
- `faiss`
- `pinecone`
- `chroma`
- `weaviate`
- `milvus`
- `pgvector`
- `qdrant`
- `retrieval`
- `semantic search`
- `similarity search`
- `chunk`
- `indexer`

### 3.2 模块排查

重点看了这些“最像会做 RAG”的模块：

- `src/memdir/`
- `src/services/SessionMemory/`
- `src/services/MagicDocs/`
- `src/services/PromptSuggestion/`
- `src/native-ts/file-index/`
- `src/components/GlobalSearchDialog.tsx`

---

## 4. 看到的真实情况

### 4.1 Memory：不是 RAG，是 LLM 选择式召回

`memory` 的工作方式是：

1. `MEMORY.md` 作为一级索引
2. 扫描所有 memory 文件 frontmatter 作为候选摘要
3. 调用 side query 小模型从候选里选最相关的最多 5 个
4. 再读取具体 memory 文件

关键源码：

- `src/memdir/findRelevantMemories.ts:39`
- `src/memdir/memoryScan.ts:35`
- `src/memdir/memdir.ts:272`

这不是向量检索，而是：

- 文件扫描
- 元信息摘要
- LLM 相关性判断

所以它更像：

**metadata recall + LLM routing**

而不是：

**embedding-based RAG**

---

### 4.2 SessionMemory：不是检索，是自动摘要

`SessionMemory` 的作用是：

- 在后台周期性总结当前会话
- 把关键信息写入一个 markdown 文件
- 作为“会话记忆摘要”持续维护

关键源码：

- `src/services/SessionMemory/sessionMemory.ts:1`

这更像：

- 自动摘要
- 会话压缩
- 长对话持久化

不是：

- 文档向量检索
- chunk top-k 召回

---

### 4.3 MagicDocs：不是检索，是持续更新文档

`MagicDocs` 的机制是：

- 当读到带特殊头部的 markdown 文件
- 后台 fork 一个 agent
- 根据最近对话持续更新该文档

关键源码：

- `src/services/MagicDocs/magicDocs.ts:1`

它是“文档维护自动化”，不是 RAG。

---

### 4.4 GlobalSearch：是 ripgrep，不是语义检索

全局搜索使用的是：

- `ripgrep` 文本搜索
- 预览命中行
- 打开外部编辑器

关键源码：

- `src/components/GlobalSearchDialog.tsx:15`

所以这是典型的：

- 关键词搜索
- 工作区文本检索

不是语义 RAG。

---

### 4.5 file-index：是文件路径模糊检索，不是向量索引

`src/native-ts/file-index/index.ts:1` 是一个高性能文件索引：

- 输入：文件路径列表
- 输出：模糊匹配结果
- 用途：快速 fuzzy file search

源码注释里直接说明：

> high-performance fuzzy file searching

这说明它是：

- 文件名/路径检索
- 模糊匹配索引

不是：

- 向量库
- embedding index

---

## 5. 没发现的关键证据

当前没有发现这些典型 RAG 证据：

### 5.1 没有 embedding 调用链

没看到类似：

- `client.embeddings.create(...)`
- embedding model 请求
- 文档向量化批处理

### 5.2 没有向量数据库依赖

没发现：

- Pinecone
- FAISS
- Chroma
- Weaviate
- Milvus
- pgvector
- Qdrant
- LanceDB

### 5.3 没有 chunk -> top-k -> context 注入链路

没看到完整的：

- 文档切块
- 入库
- 相似度召回
- top-k 片段拼 prompt

---

## 6. Claude Code 实际依赖的东西是什么

从源码气质上看，Claude Code 更依赖这几样：

### 6.1 超大上下文

让系统能直接塞进：

- 系统规则
- 项目上下文
- `CLAUDE.md`
- `MEMORY.md`
- 当前对话
- 当前文件内容

### 6.2 文件系统作为知识底座

长期知识存放在：

- markdown 文件
- 项目代码
- session transcript
- memory 文件

### 6.3 结构化索引

通过以下方式降低混乱：

- `MEMORY.md` 入口索引
- frontmatter 描述
- 文件路径
- 专门的文档头格式（如 Magic Doc）

### 6.4 LLM 选择性召回

不是“向量相似度算出来”，而是：

- 先筛候选
- 再让小模型判断哪些更相关

---

## 7. 所以它到底算不算“有 retrieval”？

算，但不是标准 RAG。

可以这样区分：

| 机制 | Claude Code 是否有 | 说明 |
|------|--------------------|------|
| 文本搜索 | ✅ | ripgrep / grep / glob |
| 模糊文件搜索 | ✅ | file-index |
| memory 召回 | ✅ | frontmatter + sideQuery |
| 会话摘要回收 | ✅ | SessionMemory |
| embedding 检索 | ❌ 未见 | 没发现调用链 |
| vector DB | ❌ 未见 | 没发现依赖 |
| 标准 RAG pipeline | ❌ 未见 | 没发现完整链路 |

---

## 8. 一个更准确的描述

Claude Code 更像：

**大上下文系统 + 文件系统知识组织 + LLM 辅助召回**

而不是：

**标准企业知识库式 RAG 系统**

换句话说：

- 它当然有“检索增强”的味道
- 但增强方式是文件化、显式、可读、可控的
- 而不是 embedding 黑盒索引

---

## 9. 为什么它可能不急着上标准 RAG

从产品和工程角度猜，可能有几个原因：

### 9.1 当前材料天然结构化

Claude Code 面对的主要材料本身已经比较结构化：

- 代码文件
- markdown 文件
- 系统提示
- 工具调用记录
- session transcript

这些东西本身就适合“按文件读取”，不一定非要切块向量化。

### 9.2 可解释性更强

文件式索引的优势是：

- 用户能直接看 `MEMORY.md`
- 能直接看 memory 文件
- 能手动修正
- 能理解 Claude 为什么会读到某些内容

这比黑盒向量检索更可控。

### 9.3 成本与复杂度更低

不上 embedding / vector DB，意味着：

- 不用维护索引一致性
- 不用处理 re-embed
- 不用处理 chunk 失真
- 不用处理向量召回调优

---

## 10. 总结

### 一句话结论

**Claude Code 目前没有明显采用标准 RAG，而是采用“大上下文 + 文件系统索引 + LLM 选择召回”的路线。**

### 更短的版本

- 有 retrieval
- 没看到标准 RAG
- 更像文件式 semantic recall

---

## 11. 相关文件

- `src/memdir/findRelevantMemories.ts` - memory 相关召回
- `src/memdir/memoryScan.ts` - 扫描 memory 文件头
- `src/memdir/memdir.ts` - 构造 memory prompt
- `src/services/SessionMemory/sessionMemory.ts` - 会话摘要
- `src/services/MagicDocs/magicDocs.ts` - 自动维护文档
- `src/components/GlobalSearchDialog.tsx` - ripgrep 搜索
- `src/native-ts/file-index/index.ts` - 文件模糊索引

---

*持续更新中...*