# DOCS.md

This file is the documentation map for this repository.

It defines how project documentation should be organized so both humans and Claude can find the right source of truth quickly, avoid duplicated explanations, and keep long-term notes from turning stale.

## Purpose

This repository is being used to study and document the Claude Code codebase.

The documentation system should support two goals at once:

- help us learn the codebase in a progressive, conversational way
- turn that learning into a durable, public-facing set of structured notes and tutorials

## Documentation Principles

- Prefer one source of truth per topic.
- Keep top-level always-loaded guidance short; move large explanations into dedicated docs.
- Do not duplicate the same concept across multiple docs unless one is clearly a summary that links to the source.
- When a document becomes stale, update or clearly deprecate it rather than leaving conflicting versions side by side.
- Separate stable reference material from exploratory notes, drafts, and archives.
- Documentation should explain both **what** something is and **why** it is designed that way.

## Documentation Layers

### 1. Session and agent guidance

- `CLAUDE.md`
- `.claude/skills/docs/SKILL.md`

Use these for Claude-facing workflow guidance, not for large bodies of project knowledge.

### 2. Documentation map and writing rules

- `DOCS.md`

Use this file as the entrypoint for all project documentation work.

### 3. Structured learning notes

- `LEARN/`

Use `LEARN/` for topic-focused notes about the Claude Code codebase.
Each note should stay scoped to one subsystem or concept.

### 4. Future reference docs

If the repository later grows more formal documentation, prefer dedicated directories such as:

- `docs/reference/` for stable source-of-truth reference material
- `docs/guides/` for tutorials and walkthroughs
- `docs/architecture/` for system-level design explanations
- `docs/archive/` for historical or deprecated material

## Current Documentation Map

### Active entrypoints

- `DOCS.md` — documentation system entrypoint and writing policy
- `CLAUDE.md` — concise Claude-facing repository guidance
- `LEARN/README.md` — current index of learning notes

### Active topic notes

- `LEARN/01-memory-module.md`
- `LEARN/02-state-management.md`
- `LEARN/03-react-hooks.md`
- `LEARN/04-tools-system.md`
- `LEARN/05-commands-system.md`
- `LEARN/06-services-layer.md`
- `LEARN/07-ink-ui-framework.md`
- `LEARN/08-rag-vs-claude-code.md`
- `LEARN/09-doc-rot-and-knowledge-corruption.md`

## What Belongs Where

### Put in `CLAUDE.md`

Only concise repository guidance that Claude would repeatedly need while working here, especially if missing it would cause mistakes.

Examples:

- documentation workflow expectations
- short repo-wide rules
- where to find the documentation map

### Put in `DOCS.md`

Use `DOCS.md` for:

- documentation structure
- ownership boundaries
- source-of-truth rules
- how to add new docs without causing doc rot
- where future documentation categories should live

### Put in `LEARN/`

Use `LEARN/` for:

- subsystem notes
- concept explainers
- architecture walkthroughs
- comparisons and design analysis
- tutorial-style learning material

### Do not put in `CLAUDE.md`

Avoid putting these directly in `CLAUDE.md` unless a very short pointer is enough:

- long tutorials
- detailed architecture walkthroughs
- repeated module catalogs
- volatile notes that will change often
- large learning summaries already covered in `LEARN/`

## Recommended Note Structure

For topic notes in `LEARN/`, prefer this shape:

1. What this module or concept is
2. Why it exists / what problem it solves
3. Key implementation ideas
4. Important file paths
5. Tradeoffs or design implications
6. Summary

This repo's notes should aim to explain design intent, not just restate code.

## Avoiding Knowledge Rot

When updating docs:

- Update the existing source document instead of writing a second competing explanation.
- If a note is superseded, mark or move it rather than leaving it ambiguous.
- If a topic spans multiple files, make one doc the canonical explainer and let other docs link back to it.
- Prefer small focused notes over one giant all-in-one manual.
- If information can be read directly from code and changes frequently, summarize lightly and point to the code rather than copying it in full.

## Documentation Workflow

Use `/docs` when the work involves:

- creating project documentation structure
- reorganizing docs
- reconciling overlapping notes
- deciding what should live in `CLAUDE.md` vs `DOCS.md` vs `LEARN/`
- cleaning up documentation sprawl or stale guidance

If the task is just writing or refining one small note, normal editing is fine — but it should still respect the structure described here.

## Next Recommended Expansions

As this repository's documentation grows, the next useful additions will likely be:

- an architecture overview tying core modules together
- a dedicated MCP note
- a security / permissions note
- a “how Claude Code thinks” conceptual guide
- a curated reading path for newcomers
