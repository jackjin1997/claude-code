import { afterEach, beforeEach, describe, expect, it } from 'bun:test'
import { registerDocsSkill } from './docs.js'
import { clearBundledSkills, getBundledSkills } from '../bundledSkills.js'

describe('bundled docs skill', () => {
  const originalUserType = process.env.USER_TYPE

  beforeEach(() => {
    clearBundledSkills()
    process.env.USER_TYPE = 'ant'
  })

  afterEach(() => {
    clearBundledSkills()
    if (originalUserType === undefined) {
      delete process.env.USER_TYPE
    } else {
      process.env.USER_TYPE = originalUserType
    }
  })

  it('registers the docs skill', () => {
    registerDocsSkill()

    const docsSkill = getBundledSkills().find(skill => skill.name === 'docs')

    expect(docsSkill).toBeDefined()
    expect(docsSkill?.type).toBe('prompt')
    expect(docsSkill?.disableModelInvocation).toBe(true)
    expect(docsSkill?.userInvocable).toBe(true)
    expect(docsSkill?.allowedTools).toEqual([
      'Read',
      'Write',
      'Edit',
      'Glob',
      'Grep',
      'AskUserQuestion',
    ])
  })

  it('includes bootstrap and maintenance guidance in the generated prompt', async () => {
    registerDocsSkill()

    const docsSkill = getBundledSkills().find(skill => skill.name === 'docs')
    expect(docsSkill).toBeDefined()

    const blocks = await docsSkill!.getPromptForCommand('focus on docs cleanup', {} as never)
    const text = blocks.find(block => block.type === 'text')

    expect(text?.type).toBe('text')
    expect(text?.text).toContain('Bootstrap / repair mode')
    expect(text?.text).toContain('Maintenance mode')
    expect(text?.text).toContain('DOCS.md')
    expect(text?.text).toContain('.claude/skills/docs/SKILL.md')
    expect(text?.text).toContain('focus on docs cleanup')
  })
})
