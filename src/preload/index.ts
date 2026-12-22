import { contextBridge, ipcRenderer } from 'electron'
import type { AppInfo, AppSettings, CaptureSource, RecentRecording, RecorderApi, RecordingHandle } from '../shared/api'

const invoke = async <T>(channel: string, payload?: unknown): Promise<T> => {
  const result: unknown = await ipcRenderer.invoke(channel, payload)
  return result as T
}

const invokeVoid = async (channel: string, payload?: unknown): Promise<void> => {
  await ipcRenderer.invoke(channel, payload)
}

const api: RecorderApi = {
  getInfo: () => invoke<AppInfo>('app:info'),
  listSources: () => invoke<CaptureSource[]>('sources:list'),
  prepareCapture: (selection) => invokeVoid('capture:prepare', selection),
  beginRecording: (extension) => invoke<RecordingHandle>('recording:begin', extension),
  writeChunk: (id, position, data) => invokeVoid('recording:write', { id, position, data }),
  finishRecording: (id) => invoke<string>('recording:finish', id),
  cancelRecording: (id) => invokeVoid('recording:cancel', id),
  revealFile: (path) => invokeVoid('recording:reveal', path),
  openRecording: (path) => invokeVoid('recording:open', path),
  listRecentRecordings: () => invoke<RecentRecording[]>('recording:list-recent'),
  getSettings: () => invoke<AppSettings>('settings:get'),
  updateSettings: (patch: Partial<AppSettings>) => invoke<AppSettings>('settings:update', patch),
  chooseOutputDir: () => invoke<string | null>('dialog:output-dir'),
  minimizeWindow: () => invokeVoid('window:minimize'),
  toggleMaximizeWindow: () => invoke<boolean>('window:toggle-maximize'),
  closeWindow: () => invokeVoid('window:close'),
  isWindowMaximized: () => invoke<boolean>('window:is-maximized')
}

contextBridge.exposeInMainWorld('recorder', api)
