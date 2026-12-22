import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron'
import { join } from 'node:path'
import { installCaptureHandler, prepareCapture } from './capture'
import { beginRecording, cancelAllRecordings, cancelRecording, finishRecording, writeChunk } from './file-writer'
import { assertInsideDirectory, listRecentRecordings } from './recent-recordings'
import { createPlatform } from './platform'
import { readSettings, writeSettings } from './settings'
import { registerWindowControls } from './window-controls'
import type { AppSettings } from '../shared/api'
import { initI18n, setLocale, t } from '../shared/i18n'

initI18n()
app.setName(t('appName'))

const platform = createPlatform()

const createWindow = (): void => {
  const window = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 960,
    minHeight: 680,
    backgroundColor: process.platform === 'linux' ? '#1e1e1e' : '#242424',
    title: t('appName'),
    autoHideMenuBar: true,
    frame: process.platform !== 'linux',
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    void window.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    void window.loadFile(join(import.meta.dirname, '../renderer/index.html'))
  }
}

const registerIpc = (): void => {
  ipcMain.handle('app:info', () => ({
    platform: process.platform,
    locale: app.getLocale(),
    usesSystemPicker: platform.usesSystemPicker,
    desktopAudio: platform.desktopAudio(),
    videosPath: app.getPath('videos'),
    verify: process.argv.includes('--verify') || process.env.SCREEN_RECORDER_VERIFY === '1'
  }))

  ipcMain.handle('sources:list', () => platform.listSources())

  ipcMain.handle('capture:prepare', (_event, selection: { sourceId: string | null; desktopAudio: boolean }) => {
    prepareCapture({
      sourceId: selection.sourceId,
      desktopAudio: selection.desktopAudio
    })
  })

  ipcMain.handle('recording:begin', (_event, extension: string) => {
    return beginRecording(readSettings().outputDir, extension)
  })

  ipcMain.handle('recording:write', (_event, payload: { id: string; position: number; data: Uint8Array }) => {
    return writeChunk(payload.id, payload.position, payload.data)
  })

  ipcMain.handle('recording:finish', (_event, id: string) => finishRecording(id))
  ipcMain.handle('recording:cancel', (_event, id: string) => cancelRecording(id))

  ipcMain.handle('recording:reveal', (_event, path: string) => {
    if (typeof path !== 'string') throw new Error(t('revealOutsideFolder'))
    assertInsideDirectory(readSettings().outputDir, path)
    shell.showItemInFolder(path)
  })

  ipcMain.handle('recording:open', async (_event, path: string) => {
    if (typeof path !== 'string') throw new Error(t('revealOutsideFolder'))
    assertInsideDirectory(readSettings().outputDir, path)
    const error = await shell.openPath(path)
    if (error) throw new Error(error)
  })

  ipcMain.handle('recording:list-recent', () => listRecentRecordings(readSettings().outputDir))

  ipcMain.handle('settings:get', () => readSettings())
  ipcMain.handle('settings:update', (_event, patch: Partial<AppSettings>) => writeSettings(patch))

  ipcMain.handle('dialog:output-dir', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory', 'createDirectory'],
      defaultPath: readSettings().outputDir
    })
    if (result.canceled || !result.filePaths[0]) return null
    writeSettings({ outputDir: result.filePaths[0] })
    return result.filePaths[0]
  })
}

void app.whenReady().then(() => {
  setLocale(app.getLocale())
  app.setName(t('appName'))
  installCaptureHandler(platform)
  registerIpc()
  registerWindowControls()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  void cancelAllRecordings()
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  void cancelAllRecordings()
})
