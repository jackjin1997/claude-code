---
name: docs
description: Maintain the repository's Claude-friendly documentation workflow and documentation map.
disable-model-invocation: true
---

# Docs

Use this skill to initialize, repair, or maintain the documentation workflow for this repository.

## Goal

Keep the repository's documentation easy for both humans and Claude to navigate, maintain, and trust over time.

## Primary entrypoints

- `DOCS.md` — documentation map and writing rules for the repo
- `CLAUDE.md` — concise Claude-facing repository guidance
- `LEARN/` — topic-focused learning notes and tutorials

## Modes

### Bootstrap / repair mode

Use this mode if any of the following is missing:

- `DOCS.md`
- this file (`.claude/skills/docs/SKILL.md`)
- the managed documentation workflow block in `CLAUDE.md`

In bootstrap mode, create or repair the missing pieces without rewriting unrelated user-authored content.

### Maintenance mode

Use this mode when all documentation workflow pieces already exist.

In maintenance mode, focus on structure, consistency, source-of-truth clarity, and doc rot prevention.

## Responsibilities

### 1. Maintain `DOCS.md`

`DOCS.md` is the documentation map for the repo. It should define:

- where different kinds of documentation belong
- what should live in `CLAUDE.md` vs `DOCS.md` vs `LEARN/`
- how to avoid duplication and stale parallel explanations
- which docs are acting as entrypoints or source of truth

### 2. Maintain the managed docs block in `CLAUDE.md`

Only update the managed block between these markers:

- `<!-- docs-skill:start -->`
- `<!-- docs-skill:end -->`

Do not rewrite unrelated `CLAUDE.md` content unless the user explicitly asks.

### 3. Maintain documentation structure

When reviewing or restructuring docs, look for:

- duplicated explanations
- stale guidance
- missing entrypoints
- oversized `CLAUDE.md`
- unclear ownership of concepts
- learning notes that should be split or linked more clearly

## Rules

- Do not silently delete substantial user-authored content.
- Prefer targeted edits over whole-file rewrites.
- If a large reorganization is needed, explain the proposed change before doing it.
- Prefer one source of truth per topic.
- Keep `CLAUDE.md` short and operational.
- Keep `DOCS.md` structural.
- Keep deep explanations in dedicated notes.

## Use when

Use when the user wants to:

- initialize project documentation workflow
- create or repair `DOCS.md`
- wire documentation guidance into `CLAUDE.md`
- reorganize project docs
- decide where documentation should live
- clean up doc sprawl or knowledge rot
- turn exploratory notes into a cleaner long-term docs structure

## Output expectations

Always report:

- whether you ran in bootstrap/repair mode or maintenance mode
- which files you changed
- what documentation boundaries now apply
- any risky or unresolved documentation issues you intentionally left alone
