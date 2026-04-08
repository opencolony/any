import { app } from 'electron';
import { join } from 'path';
import { readFile, writeFile, access } from 'fs/promises';
import { z } from 'zod';

const ConfigSchema = z.object({
  serverMode: z.enum(['embedded', 'remote']).optional(),
  remoteUrl: z.string().optional()
});

export type AppConfig = z.infer<typeof ConfigSchema>;

const CONFIG_FILE_NAME = 'config.json';

function getConfigPath(): string {
  return join(app.getPath('userData'), CONFIG_FILE_NAME);
}

export async function loadConfig(): Promise<AppConfig | null> {
  try {
    const configPath = getConfigPath();
    await access(configPath);
    const data = await readFile(configPath, 'utf-8');
    const parsed = JSON.parse(data);
    return ConfigSchema.parse(parsed);
  } catch {
    return null;
  }
}

export async function saveConfig(config: AppConfig): Promise<void> {
  const configPath = getConfigPath();
  const validated = ConfigSchema.parse(config);
  await writeFile(configPath, JSON.stringify(validated, null, 2), 'utf-8');
}

export function isFirstLaunch(config: AppConfig | null): boolean {
  return config?.serverMode === undefined;
}
