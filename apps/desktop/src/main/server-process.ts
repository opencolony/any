import { serve } from '@hono/node-server';
import { createApp } from '@colonyany/server-core';

const port = Number(process.env.PORT) || 3456;

const app = createApp({ mode: 'embedded' });

const server = serve({
  fetch: app.fetch,
  port
});

process.on('message', (message: { type: string }) => {
  if (message.type === 'shutdown') {
    server.close(() => {
      process.exit(0);
    });
  }
});

process.on('SIGTERM', () => {
  server.close(() => {
    process.exit(0);
  });
});
