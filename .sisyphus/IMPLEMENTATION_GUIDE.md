# AGENTS.md 合规修复 - 实施指南

## 概述
本指南详细描述了如何执行 AGENTS.md 规则合规修复任务。

---

## 任务 1: 修改 packages/server-core/package.json

**文件路径**: `/home/yuexiaoliang/projects/colonyany/packages/server-core/package.json`

**修改内容**:
```json
{
  "dependencies": {
    "hono": "catalog:",
    "zod": "catalog:"
  },
  "devDependencies": {
    "@hono/zod-validator": "^0.2.0",
    "@vitest/coverage-v8": "^1.0.0",
    "typescript": "catalog:",
    "vitest": "catalog:"
  }
}
```

---

## 任务 2: 修改 packages/api/package.json

**文件路径**: `/home/yuexiaoliang/projects/colonyany/packages/api/package.json`

**修改内容**:
```json
{
  "dependencies": {
    "hono": "catalog:"
  },
  "devDependencies": {
    "typescript": "catalog:"
  }
}
```

---

## 任务 3: 修改 apps/server/package.json

**文件路径**: `/home/yuexiaoliang/projects/colonyany/apps/server/package.json`

**修改内容**:
```json
{
  "dependencies": {
    "@colonyany/server-core": "workspace:*",
    "@hono/node-server": "catalog:"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "catalog:",
    "tsx": "^4.7.0"
  }
}
```

---

## 任务 4: 修改 apps/web/package.json

**文件路径**: `/home/yuexiaoliang/projects/colonyany/apps/web/package.json`

**修改内容**:
```json
{
  "dependencies": {
    "@colonyany/api": "workspace:*",
    "vue": "catalog:"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "typescript": "catalog:",
    "vite": "^5.0.0",
    "vue-tsc": "^1.8.0"
  }
}
```

---

## 任务 5: 修改 apps/desktop/package.json

**文件路径**: `/home/yuexiaoliang/projects/colonyany/apps/desktop/package.json`

**修改内容**:
```json
{
  "dependencies": {
    "@colonyany/api": "workspace:*",
    "@colonyany/server-core": "workspace:*",
    "@electron-toolkit/preload": "^3.0.0",
    "@electron-toolkit/utils": "^3.0.0",
    "electron-updater": "^6.1.0",
    "get-port": "catalog:",
    "zod": "catalog:"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "electron": "catalog:",
    "electron-vite": "catalog:",
    "typescript": "catalog:",
    "vite": "^5.0.0",
    "vue": "catalog:"
  }
}
```

---

## 任务 6: 创建 eslint.config.mjs

**文件路径**: `/home/yuexiaoliang/projects/colonyany/eslint.config.mjs`

**完整内容**:
```javascript
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      // AGENTS.md 要求：禁止未处理 Promise
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    ignores: ['dist/**', 'out/**', 'node_modules/**', '*.config.js', '*.config.mjs', '*.config.ts'],
  }
);
```

---

## 任务 7: 修改根 package.json

**文件路径**: `/home/yuexiaoliang/projects/colonyany/package.json`

**修改后完整内容**:
```json
{
  "name": "colonyany",
  "version": "1.0.0",
  "private": true,
  "description": "ColonyAny - Electron + Vue + Hono Monorepo",
  "scripts": {
    "dev": "pnpm run --parallel dev",
    "build": "pnpm run --parallel build",
    "clean": "pnpm run --parallel clean",
    "test": "pnpm run --parallel test",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "packageManager": "pnpm@8.15.0",
  "devDependencies": {
    "typescript": "^5.3.0",
    "eslint": "^9.0.0",
    "@eslint/js": "^9.0.0",
    "typescript-eslint": "^7.0.0"
  }
}
```

---

## 任务 8: 修改 server-manager.ts

**文件路径**: `/home/yuexiaoliang/projects/colonyany/apps/desktop/src/main/server-manager.ts`

**需要添加的导入**:
```typescript
import { createServer } from 'net';
```

**需要添加的方法** (在 ServerManager 类中):
```typescript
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
```

**修改 start 方法中的端口分配**:
将:
```typescript
const port = config.port ?? await this.allocatePortWithRetry();
```

改为:
```typescript
let port = config.port ?? await getPort();
port = await this.verifyPortAvailable(port, 3);
```

**可以删除的方法**: `allocatePortWithRetry` (可选，因为新的验证方法替代了它)

---

## 任务 9: 修改 index.ts (crashReporter)

**文件路径**: `/home/yuexiaoliang/projects/colonyany/apps/desktop/src/main/index.ts`

**需要添加的导入**:
确保已有: `import { app, shell, BrowserWindow, dialog, ipcMain } from 'electron';`

**修改 crashReporter.start()**:
将:
```typescript
crashReporter.start({
  submitUrl: '',
  uploadToServer: false
});
```

改为:
```typescript
crashReporter.start({
  productName: 'ColonyAny',
  companyName: 'ColonyAny',
  submitURL: '', // 如果有崩溃报告服务器，填写 URL
  uploadToServer: false,
  extra: {
    version: app.getVersion(),
    buildNumber: process.env.BUILD_NUMBER || 'dev',
    platform: process.platform,
  }
});
```

---

## 任务 10: 运行验证命令

按顺序执行:
```bash
cd /home/yuexiaoliang/projects/colonyany

# 1. 安装依赖
pnpm install

# 2. 构建项目
pnpm build

# 3. 运行测试
pnpm test

# 4. 运行 lint (如果 ESLint 配置正确)
pnpm lint
```

---

## 验证检查清单

修复完成后，运行以下命令验证:

```bash
# 验证 catalog 使用
grep -r "catalog:" packages/*/package.json apps/*/package.json

# 验证 ESLint 配置
cat eslint.config.mjs

# 验证端口重试逻辑
grep -A 20 "verifyPortAvailable" apps/desktop/src/main/server-manager.ts

# 验证 crashReporter 配置
grep -A 10 "crashReporter.start" apps/desktop/src/main/index.ts
```

---

## 注意事项

1. **catalog:** 语法需要 pnpm 支持，确保使用 pnpm@8.15.0+
2. **@vitest/coverage-v8** 是新的依赖，需要安装
3. **server-manager.ts** 修改后要确保端口分配逻辑正常工作
4. **crashReporter** 配置添加了敏感信息，确保不会泄露到不应该去的地方
