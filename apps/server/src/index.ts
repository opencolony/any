import { serve } from '@hono/node-server';
import { createApp } from '@colonyany/server-core';

const DEFAULT_PORT = 3000;
const port = Number(process.env.PORT) || DEFAULT_PORT;

const app = createApp({ mode: 'standalone' });

const server = serve({
  fetch: app.fetch,
  port
});

console.log(`Server running at http://localhost:${port}`);

const gracefulShutdown = (signal: string) => {
  console.log(`Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
