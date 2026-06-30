import { describe, expect, it } from 'vitest'
import { getSystemPrompt } from '../../packages/server/src/lib/llm-prompt'

describe('LLM prompt', () => {
  it('includes Hermes MCP usage guidance in every system prompt without runtime profile or resource URI values', () => {
    const prompt = getSystemPrompt('custom instructions')

    expect(prompt).toContain('custom instructions')
    expect(prompt).toContain('hermes_api_openapi_get')
    expect(prompt).toContain('hermes_api_request')
    expect(prompt).toContain('OpenAPI requestBody')
    expect(prompt).toContain('do not add Authorization headers')
    expect(prompt).not.toContain('hermes://openapi.json')
    expect(prompt).not.toContain('[Current Hermes profile:')
  })

  it('includes shared work and communication rules in every system prompt', () => {
    const prompt = getSystemPrompt()

    expect(prompt).toContain('# Agent work and communication')
    expect(prompt).toContain('provide concise progress updates at meaningful milestones')
    expect(prompt).toContain('Never fabricate tool results, file changes, or validation')
    expect(prompt).toContain('Do not claim work is complete, fixed, tested, or safe')
    expect(prompt).toContain('including terminal tools when appropriate')
  })
})
