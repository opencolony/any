import { app, shell, BrowserWindow, dialog, ipcMain } from 'electron';
import { join } from 'path';
import { electronApp, optimizer, is } from '@electron-toolkit/utils';
import { crashReporter } from 'electron';
import { ServerManager } from './server-manager.js';
import { loadConfig, saveConfig, isFirstLaunch, type AppConfig } from './config.js';
import type { ServerConfig, ServerStatus } from '../preload/index.js';

const serverManager = new ServerManager();

function createWindow(): BrowserWindow {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.on('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.webContents.setWindowOpenHandler((details) => {
    void shell.openExternal(details.url);
    return { action: 'deny' };
  });

  if (is.dev && process.env.ELECTRON_RENDERER_URL) {
    void mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    void mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }

  return mainWindow;
}

async function showFirstLaunchDialog(): Promise<'embedded' | 'remote' | null> {
  const result = await dialog.showMessageBox({
    type: 'question',
    buttons: ['启动内嵌服务端', '连接远程服务端'],
    defaultId: 0,
    title: 'ColonyAny 首次启动',
    message: '请选择服务端模式',
    detail: '内嵌服务端：在本地启动服务端进程\n远程服务端：连接到已有的服务端'
  });

  if (result.response === 0) {
    return 'embedded';
  } else if (result.response === 1) {
    return 'remote';
  }
  return null;
}

async function initializeServer(): Promise<void> {
  const config = await loadConfig();

  if (isFirstLaunch(config)) {
    const mode = await showFirstLaunchDialog();

    if (mode === null) {
      app.quit();
      return;
    }

    const newConfig: AppConfig = { serverMode: mode };

    if (mode === 'embedded') {
      const result = await serverManager.start();
      if (!result.success) {
        await dialog.showErrorBox('启动失败', result.error ?? '未知错误');
        app.quit();
        return;
      }
    } else if (mode === 'remote') {
      const { response } = await dialog.showInputBox({
        title: '连接远程服务端',
        label: '服务端 URL:',
        value: 'http://localhost:3000'
      });

      if (response) {
        newConfig.remoteUrl = response;
      } else {
        app.quit();
        return;
      }
    }

    await saveConfig(newConfig);
  } else if (config?.serverMode === 'embedded') {
    const result = await serverManager.start();
    if (!result.success) {
      await dialog.showErrorBox('启动失败', result.error ?? '未知错误');
    }
  }
}

void app.whenReady().then(() => {
  crashReporter.start({
    productName: 'ColonyAny',
    companyName: 'ColonyAny',
    submitURL: '',
    uploadToServer: false,
    extra: {
      version: app.getVersion(),
      buildNumber: process.env.BUILD_NUMBER || 'dev',
      platform: process.platform,
    }
  });

  electronApp.setAppUserModelId('com.electron');

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window);
  });

  ipcMain.handle('get-server-config', async () => {
    const config = await loadConfig();
    if (!config?.serverMode) return null;
    return {
      mode: config.serverMode,
      url: config.remoteUrl
    } as ServerConfig;
  });

  ipcMain.handle('set-server-config', async (_, config: ServerConfig) => {
    await saveConfig({
      serverMode: config.mode,
      remoteUrl: config.url
    });
  });

  ipcMain.handle('get-server-status', () => {
    const state = serverManager.getState();
    return {
      isRunning: state.isRunning,
      url: state.url,
      error: state.error
    } as ServerStatus;
  });

  ipcMain.handle('start-embedded-server', async () => {
    return serverManager.start();
  });

  ipcMain.handle('stop-embedded-server', async () => {
    return serverManager.stop();
  });

  ipcMain.handle('connect-remote-server', async (_, url: string) => {
    try {
      const response = await fetch(`${url}/health`);
      if (response.ok) {
        await saveConfig({ serverMode: 'remote', remoteUrl: url });
        return { success: true };
      }
      return { success: false, error: '无法连接到服务端' };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : String(error) };
    }
  });

  ipcMain.handle('show-first-launch-dialog', async () => {
    return showFirstLaunchDialog();
  });

  void initializeServer().then(() => {
    createWindow();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('before-quit', async (event) => {
  if (serverManager.isRunning()) {
    event.preventDefault();
    await serverManager.stop();
    app.quit();
  }
});

app.on('will-quit', async (event) => {
  if (serverManager.isRunning()) {
    event.preventDefault();
    await serverManager.stop();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('render-process-gone', (_, webContents, details) => {
  console.error('Render process gone:', details);
  void dialog.showErrorBox(
    '应用崩溃',
    `渲染进程异常退出: ${details.reason}\n应用将重新启动。`
  );
  app.relaunch();
  app.quit();
});
