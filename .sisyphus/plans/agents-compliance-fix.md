# AGENTS.md 规则合规修复计划

## 检查时间
2026-04-08

## 发现的问题

### 1. pnpm Workspace 稳定性规则

#### ❌ 问题 1.1: 子包依赖未使用 catalog:

**受影响的文件:**
- `packages/server-core/package.json`
- `packages/api/package.json`
- `apps/server/package.json`
- `apps/web/package.json`
- `apps/desktop/package.json`

**当前状态:**
```json
// packages/server-core/package.json
"dependencies": {
  "hono": "^4.0.0",  // ❌ 应该是 "catalog:"
  "zod": "^3.22.0"   // ❌ 应该是 "catalog:"
}
"devDependencies": {
  "typescript": "^5.3.0",  // ❌ 应该是 "catalog:"
  "vitest": "^1.0.0"       // ❌ 应该是 "catalog:"
}
```

**修复方案:**

修改 `packages/server-core/package.json`:
```json
{
  "dependencies": {
    "hono": "catalog:",
    "zod": "catalog:"
  },
  "devDependencies": {
    "@hono/zod-validator": "^0.2.0",
    "typescript": "catalog:",
    "vitest": "catalog:",
    "@vitest/coverage-v8": "^1.0.0"
  }
}
```

修改 `packages/api/package.json`:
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

修改 `apps/server/package.json`:
```json
{
  "dependencies": {
    "@colonyany/server-core": "workspace:*",
    "@hono/node-server": "catalog:"
  },
  "devDependencies": {
    "typescript": "catalog:"
  }
}
```

修改 `apps/web/package.json`:
```json
{
  "dependencies": {
    "vue": "catalog:"
  },
  "devDependencies": {
    "typescript": "catalog:",
    "vite": "^5.0.0",
    "@vitejs/plugin-vue": "^5.0.0"
  }
}
```

修改 `apps/desktop/package.json`:
```json
{
  "dependencies": {
    "get-port": "catalog:",
    "zod": "catalog:"
  },
  "devDependencies": {
    "electron": "catalog:",
    "electron-vite": "catalog:",
    "typescript": "catalog:",
    "vite": "^5.0.0",
    "vue": "catalog:",
    "@vitejs/plugin-vue": "^5.0.0"
  }
}
```

---

### 2. TypeScript 类型安全规则

#### ❌ 问题 2.1: 缺少 ESLint 配置

**当前状态:** 项目没有 `.eslintrc.js` 或 `eslint.config.js`

**AGENTS.md 要求:** 
> 禁止未处理 Promise: ESLint 必须开启 `@typescript-eslint/no-floating-promises: error`

**修复方案:**

创建 `/home/yuexiaoliang/projects/colonyany/eslint.config.mjs`:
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

修改根 `package.json` 添加 ESLint 依赖:
```json
{
  "devDependencies": {
    "typescript": "^5.3.0",
    "eslint": "^9.0.0",
    "@eslint/js": "^9.0.0",
    "typescript-eslint": "^7.0.0"
  },
  "scripts": {
    "lint": "eslint .",
    "lint:fix": "eslint . --fix"
  }
}
```

---

### 3. Electron 进程稳定性规则

#### ❌ 问题 3.1: 端口检测缺少绑定验证和重试

**AGENTS.md 要求:**
> 端口检测重试: 使用 `get-port` 分配端口后，必须尝试绑定验证，失败则重试最多 3 次

**当前状态:**
```typescript
// apps/desktop/src/main/server-manager.ts
const port = await getPort();
// ❌ 缺少绑定验证和重试
```

**修复方案:**

修改 `apps/desktop/src/main/server-manager.ts`:
```typescript
import getPort from 'get-port';
import { createServer } from 'net';

// 添加端口绑定验证函数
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

// 修改 start 方法
async start(): Promise<{ success: boolean; port?: number; error?: string }> {
  try {
    // 获取端口并验证
    let port = await getPort();
    port = await this.verifyPortAvailable(port, 3);
    
    this.state.isRunning = true;
    this.state.url = `http://localhost:${port}`;
    
    // ... 其余启动逻辑保持不变
  } catch (error) {
    // ... 错误处理
  }
}
```

#### ⚠️ 问题 3.2: crashReporter 缺少版本和构建号

**AGENTS.md 要求:**
> 崩溃报告: 必须配置 `crashReporter.start()` 收集崩溃信息，包含版本和构建号

**当前状态:**
```typescript
crashReporter.start({
  submitUrl: '',
  uploadToServer: false
});
// ❌ 缺少版本和构建号
```

**修复方案:**

修改 `apps/desktop/src/main/index.ts`:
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

### 4. TDD 测试驱动开发规则

#### ❌ 问题 4.1: 缺少测试覆盖率依赖

**当前状态:**
```
MISSING DEPENDENCY  Cannot find dependency '@vitest/coverage-v8'
```

**修复方案:**

已包含在问题 1.1 的修复中，添加 `@vitest/coverage-v8` 到 `packages/server-core/package.json`

---

## 执行顺序

1. ✅ 修改 `packages/server-core/package.json` - 使用 catalog: + 添加 @vitest/coverage-v8
2. ✅ 修改 `packages/api/package.json` - 使用 catalog:
3. ✅ 修改 `apps/server/package.json` - 使用 catalog:
4. ✅ 修改 `apps/web/package.json` - 使用 catalog:
5. ✅ 修改 `apps/desktop/package.json` - 使用 catalog:
6. ✅ 创建 `eslint.config.mjs` - 配置 ESLint
7. ✅ 修改根 `package.json` - 添加 ESLint 依赖和脚本
8. ✅ 修改 `apps/desktop/src/main/server-manager.ts` - 添加端口验证重试
9. ✅ 修改 `apps/desktop/src/main/index.ts` - 完善 crashReporter 配置
10. ✅ 运行 `pnpm install`
11. ✅ 运行 `pnpm build`
12. ✅ 运行 `pnpm test`
13. ✅ 运行 `pnpm lint`

---

## 验证命令

```bash
# 验证 catalog 使用
grep -r "catalog:" packages/*/package.json apps/*/package.json

# 验证 ESLint 配置
cat eslint.config.mjs
pnpm lint

# 验证端口重试逻辑
grep -A 20 "verifyPortAvailable" apps/desktop/src/main/server-manager.ts

# 验证 crashReporter 配置
grep -A 10 "crashReporter.start" apps/desktop/src/main/index.ts

# 验证测试覆盖率
cd packages/server-core && pnpm test -- --coverage
```