import { hc } from 'hono/client';
import type { AppType } from '@colonyany/server-core';

export interface ApiClientConfig {
  baseUrl: string;
}

export function createApiClient(config: ApiClientConfig) {
  const { baseUrl } = config;
  return hc<AppType>(baseUrl);
}

export type ApiClient = ReturnType<typeof createApiClient>;

export type { AppType } from '@colonyany/server-core';
