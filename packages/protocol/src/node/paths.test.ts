import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { tutulabHome, tutulabPaths } from './paths'

describe.skipIf(process.platform === 'win32')('daemon socket path', () => {
  it('lives in the home when short enough', () => {
    expect(tutulabPaths('/home/me/.tutulab').daemonSocket).toBe('/home/me/.tutulab/daemon-v3.sock')
  })

  it('falls back to a hashed temp path when the home is too deep for sun_path', () => {
    const deep = `/${'nested/'.repeat(20)}tutulab`
    const socket = tutulabPaths(deep).daemonSocket
    expect(path.dirname(socket)).toBe(os.tmpdir())
    expect(socket).not.toBe(tutulabPaths(`${deep}-other`).daemonSocket)
  })
})

describe('home directory', () => {
  it('takes TUTULAB_HOME where it is set', () => {
    expect(tutulabHome({ TUTULAB_HOME: '/a' }, '/home/me')).toBe(path.resolve('/a'))
  })

  it('defaults to ~/.tutulab', () => {
    expect(tutulabHome({}, '/home/me')).toBe(path.join('/home/me', '.tutulab'))
  })

  it('keeps installed skills under home', () => {
    expect(tutulabPaths('/home/me/.tutulab').skills).toBe(path.join('/home/me/.tutulab', 'skills'))
  })
})
