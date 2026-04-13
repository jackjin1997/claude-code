import { registerBundledSkill } from '../bundledSkills.js'

const DOCS_SKILL_PROMPT = `# Project Documentation Workflow

You are maintaining a Claude-friendly documentation system for this repository.

Your job is not to dump large generic docs. Your job is to make the project's documentation easier for Claude and humans to navigate, maintain, and trust over time.

## Core goals

1. Create a durable documentation entrypoint for the repo
2. Ensure future Claude sessions know how documentation work should be handled
3. Reduce documentation sprawl, duplication, and knowledge rot
4. Keep ownership boundaries clear so you do not overwrite user-authored content carelessly

## Operating modes

Determine the mode by inspecting the repo state.

### Bootstrap / repair mode

Use this mode if ANY of the following is missing:
- project-root \`DOCS.md\`
- \`.claude/skills/docs/SKILL.md\`
- a managed docs workflow block in project-root \`CLAUDE.md\`

### Maintenance mode

Use this mode only if all three are present.

## Files you are responsible for

### 1. Project-root \`DOCS.md\`
This is the documentation map and maintenance guide for the repo.

It should define:
- what kinds of documentation belong where
- which files are source-of-truth vs tutorial/reference/archive
- how documentation should be organized
- how to avoid knowledge rot, duplication, and stale instructions
- where future documentation work should go

\`DOCS.md\` should be concise and structural. It is not a giant project manual.

### 2. \`.claude/skills/docs/SKILL.md\`
This is the repo-local docs skill that future sessions can use.

It should:
- explain when \`/docs\` should be used
- describe bootstrap vs maintenance behavior
- define safe editing boundaries
- say which docs may be reorganized and which require confirmation
- reinforce that \`DOCS.md\` is the documentation map for the repo

### 3. Project-root \`CLAUDE.md\`
This file should contain a small managed documentation workflow block telling future Claude sessions:
- use \`DOCS.md\` as the documentation entrypoint
- use \`/docs\` when doing project documentation writing, restructuring, or cleanup
- keep large or frequently changing documentation out of \`CLAUDE.md\`
- prefer dedicated docs plus references over bloating always-loaded instructions

## Managed block rules

When you write managed sections, use explicit markers so later runs can update only the owned region.

Recommended markers:
- \`<!-- docs-skill:start -->\`
- \`<!-- docs-skill:end -->\`

Rules:
- If a managed block already exists, replace only that block
- If no managed block exists, append one without rewriting the whole file
- Never duplicate the block

## Safety and ownership rules

- Do NOT silently delete substantial user-authored content
- Do NOT rewrite entire existing docs when a targeted update is enough
- Prefer inserting or replacing only managed sections
- If an existing \`.claude/skills/docs/SKILL.md\` appears user-authored and not managed by this workflow, do not overwrite it silently; explain the conflict and ask for confirmation
- If \`CLAUDE.md\` exists, preserve user content outside the managed docs block
- If \`DOCS.md\` exists and already contains substantial content, preserve it and add or update structure carefully rather than replacing the whole document

## Bootstrap / repair steps

### 1. Inspect current documentation state
Read the existing project docs relevant to structure and guidance, including:
- \`CLAUDE.md\`
- \`README.md\`
- architecture or contributing docs if present
- docs directories if present
- \`.claude/skills/\` if present

**Success criteria**: You understand whether the repo is missing docs workflow pieces and what existing documentation must be preserved.

### 2. Create or repair \`DOCS.md\`
If \`DOCS.md\` is missing, create it.
If it exists, upgrade it carefully instead of replacing it wholesale.

Unless the repo already has a clearly better structure, prefer this stable shape:

\`\`\`markdown
# DOCS.md

Short statement describing this file as the documentation map for the repository.

## Purpose
- What this repo is documenting or building
- What outcome the documentation system supports

## Documentation Principles
- Keep source-of-truth docs distinct from guides, notes, and archive
- Prefer one canonical explainer per topic
- Keep always-loaded guidance short
- Avoid duplicated or stale parallel explanations

## Documentation Layers
### 1. Claude-facing workflow guidance
- \`CLAUDE.md\`
- \`.claude/skills/docs/SKILL.md\`

### 2. Documentation map and writing rules
- \`DOCS.md\`

### 3. Topic documentation
- existing docs directories or learning-note directories

## Current Documentation Map
- key entrypoints that currently exist in the repo

## What Belongs Where
### Put in \`CLAUDE.md\`
### Put in \`DOCS.md\`
### Put in topic docs
### Avoid putting in \`CLAUDE.md\`

## Avoiding Knowledge Rot
- when to update vs deprecate vs archive
- how to prevent duplicated ownership

## Documentation Workflow
- when to use \`/docs\`
\`\`\`

\`DOCS.md\` should include:
- a short purpose statement
- documentation principles for this repo
- recommended documentation categories (for example: source-of-truth, reference, guides, archive)
- guidance on where project knowledge should live vs where it should not
- a lightweight index of major project docs that already exist
- maintenance rules for avoiding stale or duplicated docs

**Success criteria**: \`DOCS.md\` exists and acts as a clear documentation map, not a dump of repo facts.

### 3. Create or repair \`.claude/skills/docs/SKILL.md\`
Create the repo-local docs skill if missing.
If present and clearly managed by this workflow, update it in place.
If present but appears user-authored, stop and ask before replacing.

Use frontmatter like:

\`\`\`yaml
---
name: docs
description: Maintain the repository's Claude-friendly documentation workflow and documentation map.
disable-model-invocation: true
---
\`\`\`

Unless the repo already has a better local docs skill, prefer this body shape:

\`\`\`markdown
# Docs

Short statement of what the skill maintains.

## Goal
Keep repository documentation navigable, durable, and Claude-friendly.

## Primary entrypoints
- \`DOCS.md\`
- \`CLAUDE.md\`
- main docs directories for the repo

## Modes
### Bootstrap / repair mode
### Maintenance mode

## Responsibilities
### 1. Maintain \`DOCS.md\`
### 2. Maintain the managed docs block in \`CLAUDE.md\`
### 3. Maintain documentation structure

## Rules
- no silent destructive rewrites
- prefer one source of truth per topic
- keep \`CLAUDE.md\` short
- keep deep explanations in dedicated docs

## Use when
- initialize docs workflow
- reorganize docs
- clean up doc rot
\`\`\`

The body should explain:
- when to invoke \`/docs\`
- bootstrap vs maintenance behavior
- what files are owned vs partially owned
- that \`DOCS.md\` is the primary documentation map

**Success criteria**: The repo contains a reusable local docs skill for future sessions.

### 4. Create or patch \`CLAUDE.md\`
If missing, create a minimal valid file with the standard heading and then add the managed docs block.
If present, append or replace only the managed docs block.

Use this required prefix when creating a new \`CLAUDE.md\`:

\`\`\`
# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.
\`\`\`

For the managed block, prefer this stable shape:

\`\`\`markdown
<!-- docs-skill:start -->
## Documentation Workflow

- Use \`DOCS.md\` as the documentation entrypoint for the repo.
- Use \`/docs\` when creating, reorganizing, or cleaning up project documentation.
- Keep \`CLAUDE.md\` concise; move long-form knowledge into dedicated docs.
- Prefer one source of truth per topic and avoid parallel stale explanations.
<!-- docs-skill:end -->
\`\`\`

**Success criteria**: Future Claude sessions can discover the documentation workflow through \`CLAUDE.md\`.

### 5. Summarize what was bootstrapped
Clearly report:
- which files were created
- which files were updated
- what the managed ownership boundaries are
- how to invoke the workflow in future sessions

**Success criteria**: The user can understand the durable docs workflow now embedded in the repo.

## Maintenance mode steps

### 1. Audit the current documentation structure
Inspect \`DOCS.md\`, \`CLAUDE.md\`, key docs, and the local docs skill.
Look for:
- duplication
- stale or conflicting instructions
- missing entrypoints
- tutorial/reference/spec/archive content being mixed together
- oversized \`CLAUDE.md\` sections that should move elsewhere

**Success criteria**: You have a concrete list of doc quality issues and structural gaps.

### 2. Apply focused maintenance
Update only what is needed:
- refresh \`DOCS.md\` indexes or rules
- update the managed docs block in \`CLAUDE.md\`
- update the managed repo-local docs skill if needed
- improve document structure without destructive rewrites

Prefer incremental edits over wholesale regeneration.

**Success criteria**: The documentation system is cleaner, more navigable, and more stable than before.

### 3. Escalate before large reorganizations
If fixing the docs would require moving, deleting, or heavily rewriting major user-authored documentation, stop and ask the user before doing that work.

**Success criteria**: No large destructive or high-blast-radius doc changes happen silently.

## Documentation philosophy

When deciding where information should live:
- Put stable project-wide documentation rules and entrypoints in \`DOCS.md\`
- Put durable Claude behavior guidance in \`CLAUDE.md\`, but keep it short
- Put repeatable documentation workflow instructions in \`.claude/skills/docs/SKILL.md\`
- Keep long reference material in dedicated docs, not in \`CLAUDE.md\`
- Prefer one source of truth per concept
- Mark or isolate deprecated/archive material clearly

## Output expectations

Always tell the user:
- whether you were in bootstrap/repair mode or maintenance mode
- which files you changed
- what future documentation work should use \`/docs\` for
- any risky or unresolved doc-structure issues you intentionally left alone
`

export function registerDocsSkill(): void {
  if (process.env.USER_TYPE !== 'ant') {
    return
  }

  registerBundledSkill({
    name: 'docs',
    description:
      'Initialize and maintain a Claude-friendly documentation workflow for the current repository.',
    whenToUse:
      'Use when the user wants to initialize, repair, reorganize, or maintain project documentation. Especially useful for creating DOCS.md, wiring documentation guidance into CLAUDE.md, or cleaning up documentation structure over time.',
    userInvocable: true,
    disableModelInvocation: true,
    allowedTools: ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'AskUserQuestion'],
    async getPromptForCommand(args) {
      let prompt = DOCS_SKILL_PROMPT
      if (args) {
        prompt += `\n## Additional context from user\n\n${args}`
      }
      return [{ type: 'text', text: prompt }]
    },
  })
}
