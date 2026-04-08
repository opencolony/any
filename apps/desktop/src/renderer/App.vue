<script setup lang="ts">
import { ref, onMounted } from 'vue';
import type { ServerConfig, ServerStatus } from '../preload/index.js';

const serverConfig = ref<ServerConfig | null>(null);
const serverStatus = ref<ServerStatus>({ isRunning: false, url: null, error: null });
const remoteUrl = ref('http://localhost:3000');
const isConnecting = ref(false);

const loadServerInfo = async () => {
  if (window.electronAPI) {
    serverConfig.value = await window.electronAPI.getServerConfig();
    serverStatus.value = await window.electronAPI.getServerStatus();
  }
};

const startEmbeddedServer = async () => {
  isConnecting.value = true;
  try {
    const result = await window.electronAPI?.startEmbeddedServer();
    if (result?.success) {
      await loadServerInfo();
    } else {
      alert(result?.error ?? '启动失败');
    }
  } finally {
    isConnecting.value = false;
  }
};

const stopEmbeddedServer = async () => {
  const result = await window.electronAPI?.stopEmbeddedServer();
  if (result?.success) {
    await loadServerInfo();
  } else {
    alert(result?.error ?? '停止失败');
  }
};

const connectRemoteServer = async () => {
  isConnecting.value = true;
  try {
    const result = await window.electronAPI?.connectToRemoteServer(remoteUrl.value);
    if (result?.success) {
      await loadServerInfo();
    } else {
      alert(result?.error ?? '连接失败');
    }
  } finally {
    isConnecting.value = false;
  }
};

const changeMode = async () => {
  const mode = await window.electronAPI?.showFirstLaunchDialog();
  if (mode === 'embedded') {
    await startEmbeddedServer();
  } else if (mode === 'remote') {
    const url = prompt('请输入服务端 URL:', remoteUrl.value);
    if (url) {
      remoteUrl.value = url;
      await connectRemoteServer();
    }
  }
};

onMounted(() => {
  loadServerInfo();
});
</script>

<template>
  <div class="container">
    <header>
      <h1>ColonyAny Desktop</h1>
      <p>桌面应用程序</p>
    </header>

    <main>
      <section class="status-card">
        <h2>服务端状态</h2>

        <div v-if="serverConfig" class="config-info">
          <p><strong>模式:</strong> {{ serverConfig.mode === 'embedded' ? '内嵌服务端' : '远程服务端' }}</p>
          <p v-if="serverConfig.url"><strong>URL:</strong> {{ serverConfig.url }}</p>
        </div>

        <div class="status-indicator" :class="{ running: serverStatus.isRunning, error: serverStatus.error }">
          <span class="status-dot"></span>
          <span class="status-text">
            {{ serverStatus.isRunning ? '运行中' : serverStatus.error ? '错误' : '未启动' }}
          </span>
        </div>

        <p v-if="serverStatus.url" class="server-url">
          <strong>服务端地址:</strong> {{ serverStatus.url }}
        </p>

        <p v-if="serverStatus.error" class="error-message">
          {{ serverStatus.error }}
        </p>
      </section>

      <section class="actions-card">
        <h2>操作</h2>

        <div v-if="serverConfig?.mode === 'embedded'" class="action-group">
          <button
            v-if="!serverStatus.isRunning"
            @click="startEmbeddedServer"
            :disabled="isConnecting"
            class="btn-primary"
          >
            {{ isConnecting ? '启动中...' : '启动内嵌服务端' }}
          </button>
          <button
            v-else
            @click="stopEmbeddedServer"
            class="btn-danger"
          >
            停止服务端
          </button>
        </div>

        <div v-else-if="serverConfig?.mode === 'remote'" class="action-group">
          <label>
            远程服务端 URL:
            <input v-model="remoteUrl" type="text" placeholder="http://localhost:3000" />
          </label>
          <button
            @click="connectRemoteServer"
            :disabled="isConnecting"
            class="btn-primary"
          >
            {{ isConnecting ? '连接中...' : '连接' }}
          </button>
        </div>

        <div class="action-group">
          <button @click="changeMode" class="btn-secondary">
            切换模式
          </button>
        </div>
      </section>
    </main>
  </div>
</template>

<style>
.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  font-family: system-ui, -apple-system, sans-serif;
}

header {
  text-align: center;
  margin-bottom: 2rem;
}

header h1 {
  margin: 0;
  color: #333;
}

header p {
  color: #666;
  margin: 0.5rem 0 0;
}

.status-card, .actions-card {
  background: #f5f5f5;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.status-card h2, .actions-card h2 {
  margin-top: 0;
  color: #333;
}

.config-info {
  margin-bottom: 1rem;
}

.config-info p {
  margin: 0.25rem 0;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 1rem 0;
}

.status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #999;
}

.status-indicator.running .status-dot {
  background: #4caf50;
}

.status-indicator.error .status-dot {
  background: #f44336;
}

.server-url {
  margin-top: 1rem;
  padding: 0.75rem;
  background: white;
  border-radius: 4px;
}

.error-message {
  margin-top: 1rem;
  padding: 0.75rem;
  background: #ffebee;
  color: #c62828;
  border-radius: 4px;
}

.action-group {
  margin-bottom: 1rem;
}

.action-group label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
}

.action-group input {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: background 0.2s;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: #2196f3;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #1976d2;
}

.btn-danger {
  background: #f44336;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #d32f2f;
}

.btn-secondary {
  background: #757575;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #616161;
}
</style>
