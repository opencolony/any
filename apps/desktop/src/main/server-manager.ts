import { fork, ChildProcess } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import getPort from 'get-port';
import { createServer } from 'net';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const SHUTDOWN_TIMEOUT_MS = 5000;

export interface EmbeddedServerConfig {
  port?: number;
}

export interface ServerState {
  isRunning: boolean;
  port: number | null;
  url: string | null;
  error: string | null;
}

export class ServerManager {
  private process: ChildProcess | null = null;
  private state: ServerState = {
    isRunning: false,
    port: null,
    url: null,
    error: null
  };

  async start(config: EmbeddedServerConfig = {}): Promise<{ success: boolean; url?: string; error?: string }> {
    if (this.state.isRunning) {
      return { success: true, url: this.state.url ?? undefined };
    }

    try {
      let port = config.port ?? await getPort();
      port = await this.verifyPortAvailable(port, 3);
      const url = `http://localhost:${port}`;

      const serverScript = join(__dirname, 'server-process.js');

      this.process = fork(serverScript, [], {
        env: { ...process.env, PORT: String(port), MODE: 'embedded' },
        silent: true
      });

      this.process.on('exit', (code) => {
        this.state.isRunning = false;
        this.state.error = code !== 0 ? `Server exited with code ${code}` : null;
      });

      this.process.on('error', (err) => {
        this.state.isRunning = false;
        this.state.error = err.message;
      });

      await this.waitForServerReady(url);

      this.state = {
        isRunning: true,
        port,
        url,
        error: null
      };

      return { success: true, url };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.state.error = errorMessage;
      return { success: false, error: errorMessage };
    }
  }

  async stop(): Promise<{ success: boolean; error?: string }> {
    if (!this.process || !this.state.isRunning) {
      return { success: true };
    }

    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        this.process?.kill('SIGTERM');
        resolve({ success: false, error: 'Shutdown timeout exceeded' });
      }, SHUTDOWN_TIMEOUT_MS);

      this.process?.once('exit', () => {
        clearTimeout(timeout);
        this.state = { isRunning: false, port: null, url: null, error: null };
        this.process = null;
        resolve({ success: true });
      });

      this.process?.send({ type: 'shutdown' });
    });
  }

  isRunning(): boolean {
    return this.state.isRunning;
  }

  getState(): ServerState {
    return { ...this.state };
  }

  private async verifyPortAvailable(port: number, maxRetries = 3): Promise<number> {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        // 尝试绑定端口验证
        await new Promise<void>((resolve, reject) => {
          const server = createServer();
          server.once('error', (err) => {
            server.close();
            reject(err);
          });
          server.once('listening', () => {
            server.close();
            resolve();
          });
          server.listen(port);
        });
        
        console.log(`Port ${port} verified available (attempt ${attempt + 1}/${maxRetries})`);
        return port;
      } catch (error) {
        console.warn(`Port ${port} verification failed (attempt ${attempt + 1}/${maxRetries}):`, error);
        
        if (attempt < maxRetries - 1) {
          // 获取新端口重试
          port = await getPort();
          console.log(`Retrying with new port: ${port}`);
        } else {
          throw new Error(`Failed to find available port after ${maxRetries} attempts`);
        }
      }
    }
    
    return port;
  }

  private async waitForServerReady(url: string, timeoutMs = 10000): Promise<void> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      try {
        const response = await fetch(`${url}/health`);
        if (response.ok) {
          return;
        }
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }

    throw new Error('Server failed to start within timeout');
  }
}
