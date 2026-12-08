import { contextBridge, ipcRenderer, webUtils, type IpcRendererEvent } from 'electron'

declare const location: { readonly hash: string } | undefined

contextBridge.exposeInMainWorld('tutulab', {
  platform: process.platform,
  desktopPetSupported: ipcRenderer.sendSync('tutulab:desktop-pet-supported') === true,
  desktopPetSync: (config: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:desktop-pet-sync', config),
  desktopPetAttention: (unseen: string[]): void => ipcRenderer.send('tutulab:desktop-pet-attention', unseen),
  desktopPetViewing: (viewing: string[]): void => ipcRenderer.send('tutulab:desktop-pet-viewing', viewing),
  desktopPetOverlay: (overlay: unknown): void => ipcRenderer.send('tutulab:desktop-pet-overlay', overlay),
  desktopPetInteractive: (interactive: boolean): void => ipcRenderer.send('tutulab:desktop-pet-interactive', interactive),
  desktopPetDrag: (event: unknown): void => ipcRenderer.send('tutulab:desktop-pet-drag', event),
  desktopPetSetMini: (edge: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:desktop-pet-mini', edge),
  desktopPetResetPosition: (): Promise<unknown> => ipcRenderer.invoke('tutulab:desktop-pet-reset-position'),
  desktopPetAction: (action: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:desktop-pet-action', action),
  onDesktopPetMainState: (listener: (alive: boolean) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, payload: unknown) => listener(typeof payload === 'object' && payload !== null && 'alive' in payload && payload.alive === true)
    ipcRenderer.on('tutulab:desktop-pet-main-state', handler)
    return () => ipcRenderer.removeListener('tutulab:desktop-pet-main-state', handler)
  },
  onDesktopPetGeometry: (listener: (value: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, value: unknown) => listener(value)
    ipcRenderer.on('tutulab:desktop-pet-geometry', handler)
    return () => ipcRenderer.removeListener('tutulab:desktop-pet-geometry', handler)
  },
  onDesktopPetAttention: (listener: (value: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, value: unknown) => listener(value)
    ipcRenderer.on('tutulab:desktop-pet-attention', handler)
    return () => ipcRenderer.removeListener('tutulab:desktop-pet-attention', handler)
  },
  onDesktopPetViewing: (listener: (value: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, value: unknown) => listener(value)
    ipcRenderer.on('tutulab:desktop-pet-viewing', handler)
    return () => ipcRenderer.removeListener('tutulab:desktop-pet-viewing', handler)
  },
  onDesktopPetPositionSaved: (listener: (value: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, value: unknown) => listener(value)
    ipcRenderer.on('tutulab:desktop-pet-position-saved', handler)
    return () => ipcRenderer.removeListener('tutulab:desktop-pet-position-saved', handler)
  },
  onDesktopPetMiniChanged: (listener: (value: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, value: unknown) => listener(value)
    ipcRenderer.on('tutulab:desktop-pet-mini-changed', handler)
    return () => ipcRenderer.removeListener('tutulab:desktop-pet-mini-changed', handler)
  },
  onDesktopPetAction: (listener: (value: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, value: unknown) => listener(value)
    ipcRenderer.on('tutulab:desktop-pet-action', handler)
    return () => ipcRenderer.removeListener('tutulab:desktop-pet-action', handler)
  },

  onFullScreenChange: (listener: (fullScreen: boolean) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, fullScreen: unknown) => listener(fullScreen === true)
    ipcRenderer.on('tutulab:full-screen', handler)
    return () => ipcRenderer.removeListener('tutulab:full-screen', handler)
  },
  getCoreEndpoint: (): Promise<unknown> => ipcRenderer.invoke('tutulab:core-endpoint'),
  appVersion: (): Promise<unknown> => ipcRenderer.invoke('tutulab:app-version'),
  wallpaperGet: (): Promise<unknown> => ipcRenderer.invoke('tutulab:wallpaper-get'),
  wallpaperPick: (): Promise<unknown> => ipcRenderer.invoke('tutulab:wallpaper-pick'),
  wallpaperSetFile: (path: string): Promise<unknown> => ipcRenderer.invoke('tutulab:wallpaper-set-file', path),
  wallpaperSetBytes: (bytes: Uint8Array): Promise<unknown> => ipcRenderer.invoke('tutulab:wallpaper-set-bytes', bytes),
  wallpaperClear: (): Promise<unknown> => ipcRenderer.invoke('tutulab:wallpaper-clear'),
  visualizationCreate: (document: string): Promise<unknown> => ipcRenderer.invoke('tutulab:visualization-create', document),
  agentPreviewCreate: (reference: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:agent-preview-create', reference),
  agentPreviewRemove: (host: string): Promise<unknown> => ipcRenderer.invoke('tutulab:agent-preview-remove', host),
  visualizationRemove: (url: string): Promise<unknown> => ipcRenderer.invoke('tutulab:visualization-remove', url),
  pluginPageCreate: (files: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:plugin-page-create', files),
  pluginPageRemove: (url: string): Promise<unknown> => ipcRenderer.invoke('tutulab:plugin-page-remove', url),
  pickPlugin: (kind: 'directory' | 'zip'): Promise<unknown> => ipcRenderer.invoke('tutulab:pick-plugin', kind),
  pickPet: (kind: 'directory' | 'zip'): Promise<unknown> => ipcRenderer.invoke('tutulab:pick-pet', kind),
  pickFolder: (defaultPath?: string, title?: string): Promise<unknown> => ipcRenderer.invoke('tutulab:pick-folder', defaultPath, title),
  getCloseBehavior: (): Promise<unknown> => ipcRenderer.invoke('tutulab:close-behavior-get'),
  setCloseBehavior: (behavior: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:close-behavior-set', behavior),
  getLoginItem: (): Promise<unknown> => ipcRenderer.invoke('tutulab:login-item-get'),
  setLoginItem: (enabled: boolean): Promise<unknown> => ipcRenderer.invoke('tutulab:login-item-set', enabled),
  respondCloseConfirm: (response: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:close-confirm-response', response),
  onCloseBehaviorChanged: (listener: (behavior: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, behavior: unknown) => listener(behavior)
    ipcRenderer.on('tutulab:close-behavior-changed', handler)
    return () => ipcRenderer.removeListener('tutulab:close-behavior-changed', handler)
  },
  onCloseConfirmRequest: (listener: () => void): (() => void) => {
    const handler = () => listener()
    ipcRenderer.on('tutulab:close-confirm-request', handler)
    return () => ipcRenderer.removeListener('tutulab:close-confirm-request', handler)
  },
  ...(typeof location === 'undefined' || location.hash !== '#desktop-pet' ? {
    setLanguage: (locale: string): Promise<unknown> => ipcRenderer.invoke('tutulab:set-language', locale)
  } : {}),
  setTheme: (theme: string): Promise<unknown> => ipcRenderer.invoke('tutulab:set-theme', theme),
  revealFile: (candidates: string[]): Promise<unknown> => ipcRenderer.invoke('tutulab:reveal-file', candidates),
  openFile: (path: string): Promise<unknown> => ipcRenderer.invoke('tutulab:open-file', path),
  trashNativeRuleFile: (request: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:trash-native-rule-file', request),
  // Where a file dropped on the window is on disk; empty for one that is not a file there.
  // As core names it: a backend in a WSL distro reads this machine's files under /mnt, and main
  // knows which backend this is.
  pathForFile: (file: File): string => {
    const path = webUtils.getPathForFile(file)
    const named: unknown = path ? ipcRenderer.sendSync('tutulab:backend-path', path) : path
    return typeof named === 'string' ? named : ''
  },
  // Where a dropped file is on this machine, for main to put on the server when core runs there.
  localPathForFile: (file: File): string => webUtils.getPathForFile(file),
  putDropped: (path: string): Promise<unknown> => ipcRenderer.invoke('tutulab:put-dropped', path),
  backendLocation: (): Promise<unknown> => ipcRenderer.invoke('tutulab:backend-location'),
  sshStartup: (): Promise<unknown> => ipcRenderer.invoke('tutulab:ssh-startup'),
  onSshStartup: (listener: (progress: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, progress: unknown) => listener(progress)
    ipcRenderer.on('tutulab:ssh-startup', handler)
    return () => ipcRenderer.removeListener('tutulab:ssh-startup', handler)
  },
  backendAccess: (): Promise<unknown> => ipcRenderer.invoke('tutulab:backend-access'),
  setBackendLocation: (location: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:backend-location-set', location),
  setBackendServerSaved: (request: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:backend-server-saved', request),
  openWithApps: (): Promise<unknown> => ipcRenderer.invoke('tutulab:open-with-apps'),
  openWith: (path: string, app: string): Promise<unknown> => ipcRenderer.invoke('tutulab:open-with', path, app),
  notify: (notice: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:notify', notice),
  setBadge: (count: number): Promise<unknown> => ipcRenderer.invoke('tutulab:set-badge', count),
  onNotificationClick: (listener: (target: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, target: unknown) => listener(target)
    ipcRenderer.on('tutulab:notification-click', handler)
    return () => ipcRenderer.removeListener('tutulab:notification-click', handler)
  },
  // The card of waiting requests: the main window asks for it, the card lays itself out.
  requestPopup: (wanted: boolean): Promise<unknown> => ipcRenderer.invoke('tutulab:request-popup', wanted),
  requestPopupDefaultMode: (): Promise<unknown> => ipcRenderer.invoke('tutulab:request-popup-default-mode'),
  requestPopupMode: (mode: 'requests' | 'always'): Promise<unknown> => ipcRenderer.invoke('tutulab:request-popup-mode', mode),
  requestPopupAttention: (unseen: string[]): void => ipcRenderer.send('tutulab:request-popup-attention', unseen),
  onRequestPopupAttention: (listener: (unseen: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, unseen: unknown) => listener(unseen)
    ipcRenderer.on('tutulab:request-popup-attention', handler)
    return () => ipcRenderer.removeListener('tutulab:request-popup-attention', handler)
  },
  onRequestPopupWanted: (listener: (wanted: boolean) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, wanted: unknown) => listener(wanted === true)
    ipcRenderer.on('tutulab:request-popup-wanted', handler)
    return () => ipcRenderer.removeListener('tutulab:request-popup-wanted', handler)
  },
  onRequestPopupGeometry: (listener: (geometry: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, geometry: unknown) => listener(geometry)
    ipcRenderer.on('tutulab:request-popup-geometry', handler)
    return () => ipcRenderer.removeListener('tutulab:request-popup-geometry', handler)
  },
  requestPopupLayout: (layout: { visible: boolean; height: number }): void => ipcRenderer.send('tutulab:request-popup-layout', layout),
  requestPopupInteractive: (interactive: boolean): void => ipcRenderer.send('tutulab:request-popup-interactive', interactive),
  requestPopupComposing: (composing: boolean): void => ipcRenderer.send('tutulab:request-popup-composing', composing),
  openFromRequestPopup: (target: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:request-popup-open', target),
  // The built-in browser's tab on show, placed over the panel by main.
  browserShow: (tabId: string | null): Promise<unknown> => ipcRenderer.invoke('tutulab:browser-show', tabId),
  browserHomepage: (): Promise<unknown> => ipcRenderer.invoke('tutulab:browser-homepage'),
  browserBounds: (bounds: { x: number; y: number; width: number; height: number }): void => ipcRenderer.send('tutulab:browser-bounds', bounds),
  browserOccluded: (occluded: boolean): Promise<unknown> => ipcRenderer.invoke('tutulab:browser-occluded', occluded),
  syncPanelShortcuts: (settings: unknown): void => ipcRenderer.send('tutulab:panel-shortcuts', settings),
  compactTitleBar: (compact: boolean): void => ipcRenderer.send('tutulab:compact-title-bar', compact),
  bookmarkSources: (): Promise<unknown> => ipcRenderer.invoke('tutulab:bookmark-sources'),
  readBookmarks: (id: string): Promise<unknown> => ipcRenderer.invoke('tutulab:bookmark-read', id),
  pickBookmarksFile: (): Promise<unknown> => ipcRenderer.invoke('tutulab:bookmark-pick-html'),
  onBrowserFocused: (listener: (event: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, payload: unknown) => listener(payload)
    ipcRenderer.on('tutulab:browser-focused', handler)
    return () => ipcRenderer.removeListener('tutulab:browser-focused', handler)
  },
  updateState: (): Promise<unknown> => ipcRenderer.invoke('tutulab:update-state'),
  checkForUpdate: (): Promise<unknown> => ipcRenderer.invoke('tutulab:update-check'),
  installUpdate: (confirmed?: string[]): Promise<unknown> => ipcRenderer.invoke('tutulab:update-install', confirmed),
  skipUpdate: (version: string | null): Promise<unknown> => ipcRenderer.invoke('tutulab:update-skip', version),
  setUpdateAutomatic: (automatic: boolean): Promise<unknown> => ipcRenderer.invoke('tutulab:update-automatic', automatic),
  setUpdatePrerelease: (prerelease: boolean): Promise<unknown> => ipcRenderer.invoke('tutulab:update-prerelease', prerelease),
  onUpdate: (listener: (state: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, state: unknown) => listener(state)
    ipcRenderer.on('tutulab:update', handler)
    return () => ipcRenderer.removeListener('tutulab:update', handler)
  },
  onBrowserShortcut: (listener: (event: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, payload: unknown) => listener(payload)
    ipcRenderer.on('tutulab:browser-shortcut', handler)
    return () => ipcRenderer.removeListener('tutulab:browser-shortcut', handler)
  },
  openPanelWindow: (kind: string, commands: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:panel-window-open', kind, commands),
  focusPanelWindow: (kind: string): Promise<unknown> => ipcRenderer.invoke('tutulab:panel-window-focus', kind),
  closePanelWindow: (kind: string): Promise<unknown> => ipcRenderer.invoke('tutulab:panel-window-close', kind),
  sendPanelCommand: (kind: string, command: unknown): void => ipcRenderer.send('tutulab:panel-window-command', kind, command),
  onPanelWindows: (listener: (message: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, message: unknown) => listener(message)
    ipcRenderer.on('tutulab:panel-windows', handler)
    return () => ipcRenderer.removeListener('tutulab:panel-windows', handler)
  },
  onPanelCommand: (listener: (command: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, command: unknown) => listener(command)
    ipcRenderer.on('tutulab:panel-command', handler)
    return () => ipcRenderer.removeListener('tutulab:panel-command', handler)
  },
  dockPanelWindow: (payload: unknown): void => ipcRenderer.send('tutulab:panel-window-dock', payload),
  hidePanelWindow: (payload: unknown): void => ipcRenderer.send('tutulab:panel-window-hide', payload),
  onPanelRequestClose: (listener: () => void): (() => void) => {
    const handler = () => listener()
    ipcRenderer.on('tutulab:panel-request-close', handler)
    return () => ipcRenderer.removeListener('tutulab:panel-request-close', handler)
  },
  panelHostReady: (): void => ipcRenderer.send('tutulab:panel-host-ready'),
  panelReceipt: (receipt: unknown): void => ipcRenderer.send('tutulab:panel-receipt', receipt),
  sendPanelQuote: (quote: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:panel-quote', quote),
  sendPanelBrowserContext: (payload: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:panel-browser-context', payload),
  forwardPanelShortcut: (shortcut: unknown): void => ipcRenderer.send('tutulab:panel-shortcut', shortcut),
  onPanelShortcut: (listener: (shortcut: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, shortcut: unknown) => listener(shortcut)
    ipcRenderer.on('tutulab:panel-shortcut', handler)
    return () => ipcRenderer.removeListener('tutulab:panel-shortcut', handler)
  },
  voiceInstallState: (customModelDir?: string | null): Promise<unknown> => ipcRenderer.invoke('tutulab:voice-install-state', customModelDir ?? null),
  voiceInstallStart: (request: unknown, customModelDir?: string | null): Promise<unknown> => ipcRenderer.invoke('tutulab:voice-install-start', request, customModelDir ?? null),
  voiceInstallCancel: (): Promise<unknown> => ipcRenderer.invoke('tutulab:voice-install-cancel'),
  voiceUninstall: (): Promise<unknown> => ipcRenderer.invoke('tutulab:voice-uninstall'),
  voicePickModelDir: (): Promise<unknown> => ipcRenderer.invoke('tutulab:voice-pick-model-dir'),
  voiceSecretState: (preset: string): Promise<unknown> => ipcRenderer.invoke('tutulab:voice-secret-state', preset),
  voiceSaveApiKey: (request: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:voice-save-api-key', request),
  voiceTestApi: (request: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:voice-test-api', request),
  voiceApiQuota: (request: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:voice-api-quota', request),
  voiceEnsurePermission: (): Promise<unknown> => ipcRenderer.invoke('tutulab:voice-permission'),
  voiceTranscribe: (request: unknown): Promise<unknown> => ipcRenderer.invoke('tutulab:voice-transcribe', request),
  voiceOpenExternal: (url: string): Promise<unknown> => ipcRenderer.invoke('tutulab:voice-open-external', url),
  onVoiceInstallState: (listener: (state: unknown) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, state: unknown) => listener(state)
    ipcRenderer.on('tutulab:voice-install-state', handler)
    return () => ipcRenderer.removeListener('tutulab:voice-install-state', handler)
  }
})
