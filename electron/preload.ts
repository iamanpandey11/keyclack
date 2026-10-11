import { ipcRenderer, contextBridge } from 'electron'
import { AppSettings, KeySoundEvent, KeyDetectedEvent, SpecialKeyType, SoundProfile } from '../src/types/index'

contextBridge.exposeInMainWorld('keyclack', {
  getSettings: (): Promise<AppSettings> => {
    return ipcRenderer.invoke('app:get-settings')
  },
  updateSettings: (settings: Partial<AppSettings>): Promise<AppSettings> => {
    return ipcRenderer.invoke('app:update-settings', settings)
  },
  resetSettings: (): Promise<AppSettings> => {
    return ipcRenderer.invoke('app:reset-settings')
  },
  getHookStatus: (): Promise<{ active: boolean; error?: string }> => {
    return ipcRenderer.invoke('app:get-hook-status')
  },
  testSound: (profile?: SoundProfile, category?: SpecialKeyType): Promise<void> => {
    return ipcRenderer.invoke('app:test-sound', profile, category)
  },
  onPlaySound: (callback: (event: KeySoundEvent) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, data: KeySoundEvent) => callback(data)
    ipcRenderer.on('audio:play-sound', listener)
    return () => {
      ipcRenderer.off('audio:play-sound', listener)
    }
  },
  onKeyDetected: (callback: (event: KeyDetectedEvent) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, data: KeyDetectedEvent) => callback(data)
    ipcRenderer.on('key:detected', listener)
    return () => {
      ipcRenderer.off('key:detected', listener)
    }
  },
  onSettingsChanged: (callback: (settings: AppSettings) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, data: AppSettings) => callback(data)
    ipcRenderer.on('app:settings-changed', listener)
    return () => {
      ipcRenderer.off('app:settings-changed', listener)
    }
  },
  minimize: () => {
    ipcRenderer.send('window:minimize')
  },
  close: () => {
    ipcRenderer.send('window:close')
  },
  quit: () => {
    ipcRenderer.send('app:quit')
  },
})

// Retain legacy ipcRenderer mapping for safety
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...rest) => listener(event, ...rest))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },
})
