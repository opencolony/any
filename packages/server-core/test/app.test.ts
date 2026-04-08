import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createApp } from '../src/app.js';
import type { Hono } from 'hono';

describe('createApp', () => {
  let app: Hono;

  beforeAll(() => {
    app = createApp();
  });

  describe('root endpoint', () => {
    it('should return server info', async () => {
      const res = await app.request('/');
      expect(res.status).toBe(200);

      const json = await res.json();
      expect(json).toHaveProperty('name', 'ColonyAny Server');
      expect(json).toHaveProperty('version', '1.0.0');
      expect(json).toHaveProperty('mode');
    });

    it('should default to standalone mode', async () => {
      const res = await app.request('/');
      const json = await res.json();
      expect(json.mode).toBe('standalone');
    });

    it('should respect embedded mode config', async () => {
      const embeddedApp = createApp({ mode: 'embedded' });
      const res = await embeddedApp.request('/');
      const json = await res.json();
      expect(json.mode).toBe('embedded');
    });
  });

  describe('health endpoint', () => {
    it('should return health status', async () => {
      const res = await app.request('/health');
      expect(res.status).toBe(200);

      const json = await res.json();
      expect(json).toHaveProperty('status', 'ok');
      expect(json).toHaveProperty('timestamp');
      expect(json).toHaveProperty('version');
    });

    it('should return valid ISO timestamp', async () => {
      const res = await app.request('/health');
      const json = await res.json();
      const timestamp = new Date(json.timestamp);
      expect(timestamp.toISOString()).toBe(json.timestamp);
    });
  });
});
