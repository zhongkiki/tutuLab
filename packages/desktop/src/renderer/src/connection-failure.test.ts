import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { connectionFailure } from './connection-failure'

describe('connectionFailure', () => {
  it('names where a result could not be read', () => {
    const parsed = z.array(z.object({ name: z.string() })).safeParse([{ name: 1 }])
    expect(connectionFailure(parsed.error)).toMatch(/^unexpected result at 0\.name: /)
  })

  it('keeps the message of any other error', () => {
    expect(connectionFailure(new Error('cannot connect to tutuLab core'))).toBe('cannot connect to tutuLab core')
    expect(connectionFailure('closed')).toBe('closed')
  })
})
