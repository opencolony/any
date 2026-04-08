import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { healthRouter } from './routes/health.js';
import { usersRouter } from './routes/users.js';

export interface AppConfig {
  mode?: 'embedded' | 'standalone';
  corsOrigin?: string;
}

export function createApp(config: AppConfig = {}): Hono {
  const { mode = 'standalone', corsOrigin = '*' } = config;

  const app = new Hono();

  app.use(logger());
  app.use(cors({ origin: corsOrigin }));

  app.get('/', (c) => {
    return c.json({
      name: 'ColonyAny Server',
      version: '1.0.0',
      mode
    });
  });

  app.route('/health', healthRouter);
  app.route('/api/users', usersRouter);

  return app;
}

export type AppType = ReturnType<typeof createApp>;
