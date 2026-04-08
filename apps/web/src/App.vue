<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { createApiClient } from '@colonyany/api';

const apiUrl = ref(import.meta.env.VITE_API_URL || 'http://localhost:3000');
const serverStatus = ref<'checking' | 'connected' | 'error'>('checking');
const serverInfo = ref<Record<string, unknown> | null>(null);

const checkServerStatus = async () => {
  serverStatus.value = 'checking';
  try {
    const client = createApiClient({ baseUrl: apiUrl.value });
    const response = await client.health.$get();
    if (response.ok) {
      const data = await response.json();
      serverInfo.value = data;
      serverStatus.value = 'connected';
    } else {
      serverStatus.value = 'error';
    }
  } catch {
    serverStatus.value = 'error';
  }
};

onMounted(() => {
  checkServerStatus();
});
</script>

<template>
  <div class="container">
    <header>
      <h1>ColonyAny</h1>
      <p>Web Application</p>
    </header>

    <main>
      <section class="status-card">
        <h2>Server Status</h2>
        <div class="status-indicator" :class="serverStatus">
          <span class="status-dot"></span>
          <span class="status-text">
            {{ serverStatus === 'checking' ? 'Checking...' : serverStatus === 'connected' ? 'Connected' : 'Error' }}
          </span>
        </div>

        <div v-if="serverInfo" class="server-info">
          <h3>Server Info</h3>
          <pre>{{ JSON.stringify(serverInfo, null, 2) }}</pre>
        </div>

        <div class="api-config">
          <label>
            API URL:
            <input v-model="apiUrl" type="text" placeholder="http://localhost:3000" />
          </label>
          <button @click="checkServerStatus">Check Connection</button>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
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

.status-card {
  background: #f5f5f5;
  border-radius: 8px;
  padding: 1.5rem;
}

.status-card h2 {
  margin-top: 0;
  color: #333;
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

.status-indicator.connected .status-dot {
  background: #4caf50;
}

.status-indicator.error .status-dot {
  background: #f44336;
}

.status-indicator.checking .status-dot {
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.server-info {
  margin-top: 1.5rem;
  padding: 1rem;
  background: white;
  border-radius: 4px;
}

.server-info h3 {
  margin-top: 0;
}

.server-info pre {
  margin: 0;
  font-size: 0.875rem;
  overflow-x: auto;
}

.api-config {
  margin-top: 1.5rem;
  display: flex;
  gap: 1rem;
  align-items: flex-end;
}

.api-config label {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.api-config input {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.api-config button {
  padding: 0.5rem 1rem;
  background: #2196f3;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.api-config button:hover {
  background: #1976d2;
}
</style>
