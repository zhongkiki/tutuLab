import {
  VoiceCustomModelValidation,
  VoiceInstallState,
  VoicePermissionResult,
  VoiceQuotaQueryResult,
  VoiceSecretState,
  VoiceTestApiResult,
  VoiceTranscribeResult,
  type VoiceApiPreset,
  type VoiceDownloadSource,
  type VoiceQuotaQueryRequest,
  type VoiceTestApiRequest,
  type VoiceTranscribeRequest
} from '../../../shared/voice'

export function canUseVoiceBridge(): boolean {
  return typeof window !== 'undefined' && typeof window.tutulab?.voiceTranscribe === 'function'
}

export async function getVoiceInstallState(customModelDir?: string | null): Promise<VoiceInstallState | null> {
  const raw = await window.tutulab?.voiceInstallState?.(customModelDir ?? null).catch(() => null)
  const parsed = VoiceInstallState.safeParse(raw)
  return parsed.success ? parsed.data : null
}

export async function startVoiceInstall(source: VoiceDownloadSource, customModelDir?: string | null): Promise<VoiceInstallState | null> {
  const raw = await window.tutulab?.voiceInstallStart?.({ source }, customModelDir ?? null).catch(() => null)
  const parsed = VoiceInstallState.safeParse(raw)
  return parsed.success ? parsed.data : null
}

export async function cancelVoiceInstall(): Promise<void> {
  await window.tutulab?.voiceInstallCancel?.().catch(() => {})
}

export async function uninstallVoiceLocal(): Promise<VoiceInstallState | null> {
  const raw = await window.tutulab?.voiceUninstall?.().catch(() => null)
  const parsed = VoiceInstallState.safeParse(raw)
  return parsed.success ? parsed.data : null
}

export async function pickVoiceModelDir(): Promise<VoiceCustomModelValidation> {
  const raw = await window.tutulab?.voicePickModelDir?.().catch(() => null)
  const parsed = VoiceCustomModelValidation.safeParse(raw)
  return parsed.success ? parsed.data : { ok: false, reason: 'canceled' }
}

export async function getVoiceSecretState(preset: VoiceApiPreset): Promise<VoiceSecretState | null> {
  const raw = await window.tutulab?.voiceSecretState?.(preset).catch(() => null)
  const parsed = VoiceSecretState.safeParse(raw)
  return parsed.success ? parsed.data : null
}

export async function saveVoiceApiKey(preset: VoiceApiPreset, apiKey: string): Promise<VoiceSecretState | null> {
  const raw = await window.tutulab?.voiceSaveApiKey?.({ preset, apiKey }).catch(() => null)
  const parsed = VoiceSecretState.safeParse(raw)
  return parsed.success ? parsed.data : null
}

export async function testVoiceApi(request: VoiceTestApiRequest): Promise<VoiceTestApiResult> {
  const raw = await window.tutulab?.voiceTestApi?.(request).catch(() => null)
  const parsed = VoiceTestApiResult.safeParse(raw)
  return parsed.success ? parsed.data : { ok: false, code: 'network-error', message: 'Voice bridge unavailable' }
}

export async function getVoiceApiQuota(request: VoiceQuotaQueryRequest): Promise<VoiceQuotaQueryResult> {
  const raw = await window.tutulab?.voiceApiQuota?.(request).catch(() => null)
  const parsed = VoiceQuotaQueryResult.safeParse(raw)
  return parsed.success ? parsed.data : { ok: false, code: 'network-error', message: 'Voice bridge unavailable' }
}

export async function ensureVoicePermission(): Promise<VoicePermissionResult> {
  const raw = await window.tutulab?.voiceEnsurePermission?.().catch(() => null)
  const parsed = VoicePermissionResult.safeParse(raw)
  return parsed.success ? parsed.data : { granted: true, status: 'unknown' }
}

export async function transcribeVoice(request: VoiceTranscribeRequest): Promise<VoiceTranscribeResult> {
  const raw = await window.tutulab?.voiceTranscribe?.(request).catch(() => null)
  const parsed = VoiceTranscribeResult.safeParse(raw)
  return parsed.success ? parsed.data : { ok: false, code: 'network-error', message: 'Voice bridge unavailable' }
}

export async function openVoiceExternalLink(url: string): Promise<boolean> {
  return (await window.tutulab?.voiceOpenExternal?.(url).catch(() => false)) === true
}

export function onVoiceInstallState(listener: (state: VoiceInstallState) => void): () => void {
  if (!window.tutulab?.onVoiceInstallState) return () => {}
  return window.tutulab.onVoiceInstallState((raw) => {
    const parsed = VoiceInstallState.safeParse(raw)
    if (parsed.success) listener(parsed.data)
  })
}
