import { describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  vi.stubGlobal('window', { tutulab: undefined, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) })
  vi.stubGlobal('navigator', { userAgent: 'Mac', platform: 'MacIntel' })
})

const { projectLocation } = await import('./ProjectPicker')

describe('projectLocation', () => {
  const mac = { path: '/Users/ann', windows: false }

  it('names the folder holding a project, with core\'s home as ~', () => {
    expect(projectLocation('/Users/ann/ai-projects/tutulab', mac)).toBe('~/ai-projects')
    expect(projectLocation('/Users/ann/tutulab', mac)).toBe('~')
    expect(projectLocation('/home/ann/code/tutulab/', { path: '/home/ann/', windows: false })).toBe('~/code')
  })

  it('leaves a folder outside home, or only sharing its prefix, as it is', () => {
    expect(projectLocation('/opt/src/tutulab', mac)).toBe('/opt/src')
    expect(projectLocation('/Users/anna/code/tutulab', mac)).toBe('/Users/anna/code')
    expect(projectLocation('/tutulab', mac)).toBe('/')
  })

  it('keeps Windows paths whole, where ~ is not a folder anyone types', () => {
    const windows = { path: 'C:\\Users\\ann', windows: true }
    expect(projectLocation('C:\\Users\\ann\\code\\tutulab', windows)).toBe('C:\\Users\\ann\\code')
    expect(projectLocation('D:\\tutulab', windows)).toBe('D:\\')
    expect(projectLocation('\\\\wsl$\\Ubuntu\\home\\ann\\tutulab', windows)).toBe('\\\\wsl$\\Ubuntu\\home\\ann')
  })

  it('shows the folder without ~ when core did not say where home is', () => {
    expect(projectLocation('/Users/ann/ai-projects/tutulab')).toBe('/Users/ann/ai-projects')
  })
})
