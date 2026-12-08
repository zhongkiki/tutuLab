import { mkdir, mkdtemp, readFile, rm, rmdir, lstat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { z } from 'zod'
import { PetManifest, CodexPetManifest, isCodexPetManifest, PetMetadata, petAssetFiles, type PetLibraryState, type PetResourceData, type PetConflictStrategy, type PetImportResult, type PetCommunitySearchParams, type PetCommunitySearchResult, type PetCommunityPreviewResult, type PetLocalScanCandidate } from '@tutulab/protocol'
import { readJsonIfExists, writePrivateJson } from '@tutulab/protocol/node'
import { renameWhenFree } from './patient-rename'
import { validatePetFiles, readLocalPet, validateCodexFiles, normalizePetId, MAX_CODEX_ASSET_BYTES, type PetPackage } from './pet-package'
import { scanLocalPets, type PetLocalScanOptions } from './pet-local-scan'
import { PETDEX_DOWNLOAD_LIMIT_MS, PetCommunity, type CommunityInstallParams, type CommunityPreviewParams } from './pet-community'
import { Rejection } from './rejection'

const MAX_INSTALLED_PETS = 200
type Download = { abort: AbortController; received: number; total: number; done: Promise<PetLibraryState>; imported?: Promise<PetImportResult>; sourceSlug?: string }

function metadata(manifest: PetManifest | CodexPetManifest): PetMetadata {
  return PetMetadata.parse({ ...manifest, format: manifest.format === 1 ? 'tutulab' : manifest.format })
}

export class PetLibrary {
  private installed: PetMetadata[] = []
  private downloads = new Map<string, Download>()
  private pending: Promise<unknown> = Promise.resolve()
  private closing = false
  private readonly closed = new AbortController()
  private readonly community: PetCommunity
  constructor(private readonly root: string, private readonly options: {
    changed?: (state: PetLibraryState) => void
    fetch?: typeof fetch
    localScan?: PetLocalScanOptions
  } = {}) { this.community = new PetCommunity(root, options.fetch) }

  async load(): Promise<void> {
    await mkdir(this.root, { recursive: true, mode: 0o700 })
    const raw = await readJsonIfExists(path.join(this.root, 'installed.json')).catch(() => undefined)
    if (Array.isArray(raw)) {
      const seen = new Set<string>()
      for (const entry of raw) {
        const parsed = PetMetadata.safeParse(entry)
        if (!parsed.success || seen.has(parsed.data.id)) continue
        try {
          const manifest = await this.manifest(parsed.data.id, parsed.data.version)
          if (manifest.id === parsed.data.id && manifest.version === parsed.data.version) {
            this.installed.push(metadata(manifest))
            seen.add(parsed.data.id)
          }
        } catch { /* A missing package falls back to the built-in pet. */ }
      }
    }
  }

  state(): PetLibraryState {
    return {
      installed: [...this.installed],
      downloads: [...this.downloads].map(([id, d]) => ({ id, received: d.received, total: d.total, ...(d.sourceSlug ? { sourceSlug: d.sourceSlug } : {}) }))
    }
  }

  list(): Promise<PetLibraryState> { return Promise.resolve(this.state()) }

  cancel(id: string): void { this.downloads.get(id)?.abort.abort() }

  async importLocal(sourcePath: string, conflict: PetConflictStrategy = 'reject', source: 'local' | 'codex' = 'local'): Promise<PetImportResult> {
    if (this.closing) throw new Rejection('pets-unavailable')
    const pack = await readLocalPet(sourcePath, source)
    return this.serialize(() => this.commitPackage(pack, conflict, this.closed.signal))
  }

  scanLocal(): Promise<PetLocalScanCandidate[]> { return scanLocalPets(this.installed, this.options.localScan) }
  communitySearch(params: PetCommunitySearchParams): Promise<PetCommunitySearchResult> { return this.community.search(params) }
  communityPreview(params: CommunityPreviewParams): Promise<PetCommunityPreviewResult> { return this.community.fetchPreview(params) }

  communityInstall(params: CommunityInstallParams & { conflict?: PetConflictStrategy }): Promise<PetImportResult> {
    if (this.closing) return Promise.reject(new Rejection('pets-unavailable'))
    for (const active of this.downloads.values()) {
      if (active.sourceSlug === params.slug && active.imported) return active.imported
    }
    const conflict = params.conflict ?? 'reject'
    // Resolve before downloading so rejected conflicts do not fetch any assets.
    let id: string
    try { id = this.importId(normalizePetId(params.slug), conflict, true) } catch (error) { return Promise.reject(error) }
    if (this.downloads.has(id)) return Promise.reject(new Rejection('pet-downloading'))
    const download: Download = { abort: new AbortController(), received: 0, total: 0, done: Promise.resolve(this.state()), sourceSlug: params.slug }
    const signal = AbortSignal.any([download.abort.signal, this.closed.signal, AbortSignal.timeout(PETDEX_DOWNLOAD_LIMIT_MS)])
    this.downloads.set(id, download); this.publish()
    let previous = 0
    download.imported = this.community.fetchPackage(params, signal, (received, total) => {
      download.received = received; download.total = total
      if (Date.now() - previous >= 100) { previous = Date.now(); this.publish() }
    }).then((pack) => this.serialize(() => this.commitPackage(pack, conflict, signal, id)))
      .catch((error: unknown) => {
        if (download.abort.signal.aborted || this.closed.signal.aborted) throw new Rejection('pet-cancelled')
        if (error instanceof Rejection) throw error
        throw new Rejection('pet-community-unavailable', error instanceof Error ? error.message : 'Petdex installation failed')
      }).finally(() => { this.downloads.delete(id); this.publish() }).then((result) => ({ ...result, state: this.state() }))
    download.done = download.imported.then(() => this.state())
    // The caller observes imported; close() observes done as well.
    void download.done.catch(() => {})
    return download.imported
  }

  private importId(id: string, conflict: PetConflictStrategy, avoidActiveDownloads = false): string {
    const occupied = (candidate: string) =>
      candidate === 'clay'
      || this.installed.some((pet) => pet.id === candidate)
      || (avoidActiveDownloads && this.downloads.has(candidate))
    if (!occupied(id)) return id
    if (conflict === 'reject' || (id === 'clay' && conflict !== 'rename')) throw new Rejection('pet-conflict', `Pet ${id} is already installed or built in`)
    if (conflict === 'replace') return id
    if (id === 'clay' && !occupied('clay-local')) return 'clay-local'
    let suffix = 2
    while (occupied(`${id.slice(0, 64 - String(suffix).length - 1)}-${suffix}`)) suffix++
    return `${id.slice(0, 64 - String(suffix).length - 1)}-${suffix}`
  }

  private async commitPackage(pack: PetPackage, conflict: PetConflictStrategy, signal: AbortSignal, preferredId?: string): Promise<PetImportResult> {
    signal.throwIfAborted()
    const originalId = pack.manifest.id
    const id = preferredId && !this.installed.some((pet) => pet.id === preferredId) && preferredId !== 'clay'
      ? preferredId
      : this.importId(originalId, conflict)
    const replaced = this.installed.some((pet) => pet.id === id)
    if (!replaced && this.installed.length >= MAX_INSTALLED_PETS) {
      throw new Rejection('pet-limit-reached', `Installed pet limit (${MAX_INSTALLED_PETS}) reached`)
    }
    const manifest = { ...pack.manifest, id, installedAt: Date.now() }, pet = metadata(manifest)
    const transaction = await mkdtemp(path.join(this.root, '.import-')), staging = path.join(transaction, 'next')
    const parent = path.join(this.root, id), destination = path.join(parent, manifest.version), saved = path.join(transaction, 'previous')
    let movedOld = false, movedNew = false, committed = false
    try {
      await mkdir(staging, { mode: 0o700 })
      await writePrivateJson(path.join(staging, 'manifest.json'), manifest)
      for (const [name, data] of pack.files) if (name !== 'manifest.json') await writeFile(path.join(staging, name), data, { mode: 0o600, flag: 'wx' })
      signal.throwIfAborted()
      await mkdir(parent, { recursive: true, mode: 0o700 })
      if (await lstat(destination).catch((error: NodeJS.ErrnoException) => { if (error.code === 'ENOENT') return null; throw error })) {
        await renameWhenFree(destination, saved); movedOld = true
      }
      await renameWhenFree(staging, destination); movedNew = true
      signal.throwIfAborted()
      const next = [...this.installed.filter((item) => item.id !== id), pet]
      await writePrivateJson(path.join(this.root, 'installed.json'), next)
      this.installed = next; committed = true; this.publish()
      return { pet, state: this.state(), ...(id !== originalId ? { renamedFrom: originalId } : {}), ...(replaced ? { replaced: true } : {}) }
    } finally {
      if (!committed) {
        if (movedNew) await rm(destination, { recursive: true, force: true })
        if (movedOld) await renameWhenFree(saved, destination)
        if (!replaced) await rmdir(parent).catch(() => {})
      }
      await rm(transaction, { recursive: true, force: true })
    }
  }

  remove(id: string): Promise<PetLibraryState> {
    return this.serialize(async () => {
      if (id === 'clay') throw new Rejection('pet-builtin')
      if (this.downloads.has(id)) throw new Rejection('pet-downloading')
      const next = this.installed.filter((p) => p.id !== id)
      await writePrivateJson(path.join(this.root, 'installed.json'), next)
      this.installed = next; this.publish()
      await rm(path.join(this.root, id), { recursive: true, force: true })
      return this.state()
    })
  }

  async read(id: string): Promise<PetResourceData> {
    const record = this.installed.find((p) => p.id === id)
    if (!record) throw new Rejection('pet-not-installed')
    const manifest = await this.manifest(id, record.version), folder = path.join(this.root, id, record.version)
    const files = new Map<string, Buffer>()
    if (isCodexPetManifest(manifest)) {
      const file = path.join(folder, 'spritesheet.webp'), info = await lstat(file)
      if (!info.isFile() || info.size > MAX_CODEX_ASSET_BYTES) throw new Rejection('pet-invalid-image')
      const data = await readFile(file); files.set('spritesheet.webp', data); validateCodexFiles(manifest, files)
      return { manifest, assets: { 'spritesheet.webp': data.toString('base64') } }
    }
    for (const name of petAssetFiles(manifest)) {
      const file = path.join(folder, name), info = await lstat(file)
      if (!info.isFile() || info.size > 2 * 1024 * 1024) throw new Rejection('pet-invalid')
      files.set(name, await readFile(file))
    }
    validatePetFiles(manifest, files)
    return { manifest, assets: {
      'poses.webp': files.get('poses.webp')?.toString('base64') ?? '',
      'walk.webp': files.get('walk.webp')?.toString('base64') ?? '',
      'face.webp': files.get('face.webp')?.toString('base64') ?? '',
      ...(manifest.rig.typing ? { 'typing.webp': files.get('typing.webp')?.toString('base64') ?? '', 'typing-base.webp': files.get('typing-base.webp')?.toString('base64') ?? '' } : {})
    } }
  }

  async close(): Promise<void> {
    this.closing = true; this.closed.abort()
    for (const d of this.downloads.values()) d.abort.abort()
    await Promise.allSettled([...this.downloads.values()].map((d) => d.done))
    await this.pending.catch(() => {})
  }

  private publish(): void { this.options.changed?.(this.state()) }
  private serialize<T>(run: () => Promise<T>): Promise<T> {
    const next = this.pending.then(run); this.pending = next.catch(() => {}); return next
  }
  private async manifest(id: string, version: string): Promise<PetManifest | CodexPetManifest> {
    const file = path.join(this.root, id, version, 'manifest.json'), info = await lstat(file)
    if (!info.isFile() || info.size > 64 * 1024) throw new Rejection('pet-invalid')
    return z.union([PetManifest, CodexPetManifest]).parse(JSON.parse(await readFile(file, 'utf8')))
  }
}
