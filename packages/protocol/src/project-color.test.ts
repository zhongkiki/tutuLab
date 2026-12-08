import { describe, expect, it } from 'vitest'
import {
  PROJECT_COLORS,
  ProjectColors,
  defaultProjectColor,
  normalizeProjectColors,
  projectColor,
  projectColorKey,
  sameProjectColors
} from './project-color'

describe('project-color', () => {
  it('normalizes trailing slashes and Windows separators to the same key and default color', () => {
    expect(projectColorKey('/work/tutulab///')).toBe('/work/tutulab')
    expect(projectColorKey('C:\\work\\tutulab\\')).toBe('C:/work/tutulab')
    expect(defaultProjectColor('/work/tutulab/')).toBe(defaultProjectColor('/work/tutulab'))
    expect(defaultProjectColor('C:\\work\\tutulab\\')).toBe(defaultProjectColor('C:/work/tutulab'))
    expect(new Set(Array.from({ length: 40 }, (_, i) => defaultProjectColor(`/work/p-${i}`))).size).toBe(PROJECT_COLORS.length)
  })

  it('applies overrides by normalized path and falls back to default when absent', () => {
    const overrides = normalizeProjectColors({ '/work/tutulab/': 'purple', 'C:\\work\\beta\\': 'teal', '': 'red' })
    expect(overrides).toEqual({ '/work/tutulab': 'purple', 'C:/work/beta': 'teal' })
    expect(projectColor('/work/tutulab', overrides)).toBe('purple')
    expect(projectColor('C:/work/beta/', overrides)).toBe('teal')
    expect(projectColor('/work/other', overrides)).toBe(defaultProjectColor('/work/other'))
  })

  it('compares maps independent of key order and rejects unknown color names', () => {
    expect(sameProjectColors({ '/b': 'green', '/a/': 'purple' }, { '/a': 'purple', '/b': 'green' })).toBe(true)
    expect(sameProjectColors({ '/a': 'purple' }, { '/a': 'blue' })).toBe(false)
    expect(sameProjectColors({ '/a': 'purple' }, {})).toBe(false)
    expect(() => ProjectColors.parse({ '/a': 'magenta' })).toThrow()
  })
})
