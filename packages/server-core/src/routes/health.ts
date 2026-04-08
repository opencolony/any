import { Hono } from 'hono';
import { z } from 'zod';

const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  timestamp: z.string(),
  version: z.string()
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const healthRouter = new Hono().get('/', (c) => {
  const response: HealthResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  };

  return c.json(response);
});
