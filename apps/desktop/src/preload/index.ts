import { contextBridge, ipcRenderer } from 'electron';

export interface ServerConfig {
  mode: 'embedded' | 'remote';
  url?: string;
}

export interface ServerStatus {
  isRunning: boolean;
  url: string | null;
  error: string | null;
}

export interface ElectronAPI {
  getServerConfig: () => Promise<ServerConfig | null>;
  setServerConfig: (config: ServerConfig) => Promise<void>;
  getServerStatus: () => Promise<ServerStatus>;
  startEmbeddedServer: () => Promise<{ success: boolean; url?: string; error?: string }>;
  stopEmbeddedServer: () => Promise<{ success: boolean; error?: string }>;
  connectToRemoteServer: (url: string) => Promise<{ success: boolean; error?: string }>;
  showFirstLaunchDialog: () => Promise<'embedded' | 'remote' | null>;
}

const api: ElectronAPI = {
  getServerConfig: () => ipcRenderer.invoke('get-server-config'),
  setServerConfig: (config: ServerConfig) => ipcRenderer.invoke('set-server-config', config),
  getServerStatus: () => ipcRenderer.invoke('get-server-status'),
  startEmbeddedServer: () => ipcRenderer.invoke('start-embedded-server'),
  stopEmbeddedServer: () => ipcRenderer.invoke('stop-embedded-server'),
  connectToRemoteServer: (url: string) => ipcRenderer.invoke('connect-remote-server', url),
  showFirstLaunchDialog: () => ipcRenderer.invoke('show-first-launch-dialog')
};

contextBridge.exposeInMainWorld('electronAPI', api);

export type { ElectronAPI };
