import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PetManifest } from '@tutulab/protocol'
import rawManifest from '../../desktop/src/renderer/src/assets/pets/clay-manifest.json'
import { PetLibrary } from './pet-library'

describe('installed pet library', () => {
  let root: string, library: PetLibrary
  beforeEach(async () => {
    root = await mkdtemp(path.join(os.tmpdir(), 'tutulab-pets-'))
    library = new PetLibrary(root)
  })
  afterEach(async () => { await library.close(); await rm(root, { recursive: true, force: true }) })

  const installMoss = async () => {
    const manifest = PetManifest.parse({ ...rawManifest, id: 'moss', rig: { ...rawManifest.rig, typing: undefined }, assets: { 'poses.webp': rawManifest.assets['poses.webp'], 'walk.webp': rawManifest.assets['walk.webp'], 'face.webp': rawManifest.assets['face.webp'] } })
    const record = { id: 'moss', version: '1.0.0', name: manifest.name, description: manifest.description, format: 'tutulab' as const }
    const folder = path.join(root, 'moss', '1.0.0')
    await mkdir(folder, { recursive: true, mode: 0o700 })
    await writeFile(path.join(folder, 'manifest.json'), JSON.stringify(manifest))
    await writeFile(path.join(root, 'installed.json'), JSON.stringify([record]))
    for (const [name, source] of [['poses.webp', 'clay.webp'], ['walk.webp', 'clay-walk.webp'], ['face.webp', 'face-textures.webp']] as const) {
      await writeFile(path.join(folder, name), await readFile(new URL(`../../desktop/src/renderer/src/assets/pets/${source}`, import.meta.url)))
    }
    return manifest
  }

  it('restores installed pets across restarts and keeps reading their assets', async () => {
    await installMoss()
    await library.load()
    expect(library.state().installed.map((p) => p.id)).toEqual(['moss'])
    expect((await library.read('moss')).manifest.id).toBe('moss')
    const offline = new PetLibrary(root)
    await offline.load()
    expect((await offline.read('moss')).manifest.id).toBe('moss')
    await offline.close()
  })

  it('validates manifests before accepting them', () => {
    expect(() => PetManifest.parse({ ...rawManifest, id: '../outside' })).toThrow()
    expect(() => PetManifest.parse({ ...rawManifest, rig: { ...rawManifest.rig, layout: { ...rawManifest.rig.layout, walkFloor: 1 } } })).toThrow()
  })

  it('detects changed local assets and ignores corrupt registries safely', async () => {
    await installMoss()
    await library.load()
    await writeFile(path.join(root, 'moss/1.0.0/walk.webp'), Buffer.alloc(30))
    await expect(library.read('moss')).rejects.toThrow()
    await writeFile(path.join(root, 'installed.json'), '{broken')
    const other = new PetLibrary(root); await other.load(); expect(other.state().installed).toEqual([])
    await other.close()
  })
})
