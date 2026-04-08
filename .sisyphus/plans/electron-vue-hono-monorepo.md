# ColonyAny - Electron + Vue + Hono Monorepo 搭建计划

## TL;DR

> **快速摘要**: 搭建 **ColonyAny** 项目，一个包含 Web端、桌面端、服务端的多平台 Monorepo 项目，使用 Electron + Vue 3 + Hono 技术栈。桌面端支持内嵌服务端和远程连接两种模式。严格遵循 AGENTS.md 中的项目稳定性规则。
> 
> **交付物**:
> - 可运行的 Web 应用 (Vue 3 + Vite)
> - 可运行的桌面应用 (Electron + Vue 3，支持内嵌/远程服务端)
> - 可运行的服务端 (Hono，支持独立部署和内嵌)
> - 共享的 API 类型和工具
> - 符合项目稳定性规则的配置
>
> **预估工作量**: Large (约 6-8 小时)
> **并行执行**: YES - Phase 1 任务可并行
> **关键路径**: 1.1 → 1.4 → 2.1 → 2.3 → 3.1 → 3.3

---

## Context

### Original Request

用户希望搭建 **ColonyAny** Monorepo 项目，技术栈为 Electron + Vue + Hono，包含 Web端、桌面端、服务端。移动端暂时不做。桌面端需要支持首次启动选择内嵌服务端或连接远程服务端。

### AGENTS.md 规则摘要

**必须遵循的规则**:

1. **pnpm Workspace 稳定性规则**:
   - 强制 Catalog 管理：所有公共依赖通过 `pnpm-workspace.yaml` 的 `catalog:` 管理
   - 严格 Peer Dependencies：`strictPeerDependencies: true`
   - Workspace 协议强制：内部包依赖使用 `workspace:*`
   - 锁定文件保护：`pnpm-lock.yaml` 必须提交
   - 供应链安全：`blockExoticSubdeps: true`

2. **TypeScript 类型安全规则**:
   - 严格模式强制：`strict: true` 和 `noUncheckedIndexedAccess: true`
   - 禁止隐式 any：`noImplicitAny: true`
   - 禁止未处理 Promise：ESLint `@typescript-eslint/no-floating-promises: error`
   - Hono RPC 类型同步：修改 server-core 路由后同步验证 api 类型导出
   - 项目引用验证：使用 `composite: true`
   - 运行时边界验证：外部输入使用 Zod 验证

3. **Electron 进程稳定性规则**:
   - 子进程强制清理：`before-quit` 和 `will-quit` 事件中强制终止
   - 崩溃恢复机制：监听 `render-process-gone` 事件
   - IPC 类型安全：`contextBridge` 中定义明确类型
   - 端口检测重试：`get-port` 分配后绑定验证，失败重试最多 3 次
   - 优雅关闭超时：5秒超时后强制 `kill('SIGTERM')`
   - 崩溃报告：配置 `crashReporter.start()`

4. **TDD 测试驱动开发规则**:
   - 红绿重构循环：先写失败测试 → 写最简代码 → 重构
   - 测试先行：禁止先写实现再补测试
   - 测试覆盖率门槛：核心逻辑 80% 以上

---

## Work Objectives

### Core Objective

搭建 **ColonyAny** - 一个可运行的 Electron + Vue + Hono Monorepo 基础项目，严格遵循项目稳定性规则，支持 Web端、桌面端、服务端三端开发，桌面端支持内嵌服务端和远程连接两种模式。

### Concrete Deliverables

- `pnpm-workspace.yaml` - Monorepo 工作区配置（包含 catalog 和严格规则）
- `packages/api/` - Hono RPC 类型定义（`@colonyany/api`）
- `packages/server-core/` - 可嵌入的 Hono 服务端核心（`@colonyany/server-core`）
- `apps/server/` - 独立部署的 Hono 服务端
- `apps/web/` - Vue 3 + Vite Web 应用
- `apps/desktop/` - Electron + Vue 3 桌面应用（符合进程稳定性规则）

### Definition of Done

- [ ] `pnpm install` 成功，所有包正确安装
- [ ] `pnpm-workspace.yaml` 包含 catalog、strictPeerDependencies、blockExoticSubdeps
- [ ] 所有 tsconfig.json 包含 `strict: true` 和 `noUncheckedIndexedAccess: true`
- [ ] `apps/server` 可独立运行，访问 `/health` 返回正常
- [ ] `apps/web` 可运行，页面正常显示
- [ ] `apps/desktop` 可运行，首次启动显示服务端模式选择对话框
- [ ] 选择内嵌模式时，桌面端成功启动内嵌服务端
- [ ] 选择远程模式时，桌面端可连接到独立服务端
- [ ] Electron 主进程包含子进程清理逻辑（before-quit、will-quit）
- [ ] 核心逻辑测试覆盖率达到 80%

### Must Have

- 完整的 Monorepo 结构
- 可运行的三个应用（web, desktop, server）
- 桌面端支持内嵌/远程服务端切换
- 共享的 API 类型定义
- 符合 AGENTS.md 所有稳定性规则

### Must NOT Have (Guardrails)

- 不要使用 `vite-plugin-electron`（使用 `electron-vite`）
- 不要启用 `nodeIntegration: true`（安全风险）
- 不要直接暴露 `ipcRenderer`（使用 `contextBridge`）
- 不要硬编码端口（使用 `get-port`）
- 不要在子包中写死公共依赖版本（使用 catalog）
- 不要使用具体版本号引用内部包（使用 `workspace:*`）
- 不要忽略 `pnpm-lock.yaml`
- 移动端暂不实现

---

## Verification Strategy

### Test Decision

- **Infrastructure exists**: NO（新项目）
- **Automated tests**: YES（核心逻辑必须 TDD）
- **Framework**: Vitest
- **Agent-Executed QA**: YES - 每个任务包含手动验证步骤

### QA Policy

每个任务必须包含：
1. **TDD 流程**：先写测试（红）→ 写代码（绿）→ 验证
2. **QA 验证步骤**：运行命令检查、API 响应验证、应用启动验证
3. **规则合规检查**：验证是否符合 AGENTS.md 规则

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Phase 1 - Foundation, 可并行执行):
├── Task 1: 初始化 pnpm workspace (含 catalog) [quick]
├── Task 2: 创建 TypeScript 配置 (strict 模式) [quick]
├── Task 3: 创建 packages/api (Hono RPC 类型) [quick]
└── Task 4: 创建 packages/server-core (可嵌入 Hono) [unspecified-high]

Wave 2 (Phase 2 - Applications, 部分可并行):
├── Task 5: 创建 apps/server (独立服务端) [quick]
├── Task 6: 创建 apps/web (Vue 3 + Vite) [quick]
└── Task 7: 创建 apps/desktop (Electron + Vue 3) [unspecified-high]

Wave 3 (Phase 3 - Desktop Integration, 顺序执行):
├── Task 8: 实现 ServerManager (含进程清理) [unspecified-high]
├── Task 9: 实现首次启动对话框 [quick]
└── Task 10: 实现内嵌/远程服务端连接 [unspecified-high]

Wave 4 (Phase 4 - Verification):
└── Task 11: 端到端验证 + 规则合规检查 [quick]
```

---

## TODOs

### Phase 1: Monorepo Foundation

- [ ] 1. 初始化 pnpm Monorepo 工作区（符合稳定性规则）

  **What to do**:
  - 创建 `pnpm-workspace.yaml` 文件
    - 定义 `packages` 范围
    - 定义 `catalog` 管理公共依赖版本
    - 设置 `strictPeerDependencies: true`
    - 设置 `blockExoticSubdeps: true`
  - 创建根目录 `package.json`
  - 创建目录结构：`apps/` 和 `packages/`
  - 运行 `pnpm install` 验证工作区配置

  **Must NOT do**:
  - 不要在子包中写死公共依赖版本
  - 不要忽略 `pnpm-lock.yaml`

  **AGENTS.md 规则合规**:
  - ✅ 强制 Catalog 管理
  - ✅ 严格 Peer Dependencies
  - ✅ 供应链安全

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1
  - **Blocks**: Task 2, 3, 4
  - **Blocked By**: None

  **Acceptance Criteria**:
  - [ ] `pnpm-workspace.yaml` 文件存在
  - [ ] 包含 `catalog:` 定义公共依赖版本
  - [ ] 包含 `strictPeerDependencies: true`
  - [ ] 包含 `blockExoticSubdeps: true`
  - [ ] 根 `package.json` 文件存在
  - [ ] `apps/` 和 `packages/` 目录存在
  - [ ] `pnpm install` 成功执行

  **QA Scenarios**:
  ```
  Scenario: 验证 Monorepo 初始化和规则合规
    Tool: Bash
    Steps:
      1. cat pnpm-workspace.yaml
      2. grep "catalog:" pnpm-workspace.yaml
      3. grep "strictPeerDependencies: true" pnpm-workspace.yaml
      4. grep "blockExoticSubdeps: true" pnpm-workspace.yaml
      5. cat package.json
      6. ls -la
      7. pnpm install
    Expected Result: 所有文件存在，规则配置正确，pnpm install 成功
    Evidence: .sisyphus/evidence/task-1-monorepo-init.txt
  ```

  **Commit**: YES
  - Message: `chore(workspace): initialize colonyany monorepo with stability rules`
  - Files: `pnpm-workspace.yaml`, `package.json`

- [ ] 2. 创建 TypeScript 配置（严格模式）

  **What to do**:
  - 创建根目录 `tsconfig.json`（base config）
    - 设置 `strict: true`
    - 设置 `noUncheckedIndexedAccess: true`
    - 设置 `noImplicitAny: true`
    - 配置 `composite: true` 支持项目引用
  - 创建 `tsconfig.build.json`（构建配置）
  - 在各 package 中创建继承的 tsconfig

  **Must NOT do**:
  - 不要关闭严格模式
  - 不要配置 paths（由各 package 自己配置）

  **AGENTS.md 规则合规**:
  - ✅ 严格模式强制
  - ✅ 禁止隐式 any
  - ✅ 项目引用验证

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1
  - **Blocks**: Task 3, 4
  - **Blocked By**: Task 1

  **Acceptance Criteria**:
  - [ ] `tsconfig.json` 存在且配置正确
  - [ ] 包含 `strict: true`
  - [ ] 包含 `noUncheckedIndexedAccess: true`
  - [ ] 包含 `noImplicitAny: true`
  - [ ] 包含 `composite: true`

  **QA Scenarios**:
  ```
  Scenario: 验证 TypeScript 配置和严格模式
    Tool: Bash
    Steps:
      1. cat tsconfig.json
      2. grep "strict.*true" tsconfig.json
      3. grep "noUncheckedIndexedAccess.*true" tsconfig.json
      4. grep "noImplicitAny.*true" tsconfig.json
      5. grep "composite.*true" tsconfig.json
      6. pnpm tsc --version
    Expected Result: 所有严格模式配置存在
    Evidence: .sisyphus/evidence/task-2-tsconfig.txt
  ```

  **Commit**: YES
  - Message: `chore(config): add TypeScript configuration with strict mode`
  - Files: `tsconfig.json`, `tsconfig.build.json`

- [ ] 3. 创建 packages/api (Hono RPC 类型)

  **What to do**:
  - 创建 `packages/api/` 目录结构
  - 创建 `package.json`
    - 依赖 `hono`（从 catalog）
    - 依赖 `@colonyany/server-core`（`workspace:*`）
  - 创建 `tsconfig.json`（继承根配置）
  - 创建 `src/index.ts`（导出 Hono RPC 类型）
  - 实现 API 客户端封装（使用 `hc`）
  - **TDD**: 先写类型测试

  **Must NOT do**:
  - 不要定义具体的 API 路由（在 server-core 中定义）
  - 不要使用具体版本号引用 server-core

  **AGENTS.md 规则合规**:
  - ✅ Workspace 协议强制
  - ✅ Hono RPC 类型同步

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1
  - **Blocks**: Task 5, 6, 7
  - **Blocked By**: Task 1, 2

  **References**:
  - Hono RPC 文档: https://hono.dev/docs/guides/rpc

  **Acceptance Criteria**:
  - [ ] `packages/api/package.json` 存在
  - [ ] 依赖使用 `workspace:*` 协议
  - [ ] 导出 `AppType` 类型（从 server-core）
  - [ ] 导出 `createApiClient` 函数
  - [ ] TypeScript 编译成功

  **QA Scenarios**:
  ```
  Scenario: 验证 API 包和 workspace 协议
    Tool: Bash
    Steps:
      1. cat packages/api/package.json
      2. grep "workspace:\*" packages/api/package.json
      3. cd packages/api && pnpm build
      4. cat dist/index.js
    Expected Result: 使用 workspace 协议，编译成功
    Evidence: .sisyphus/evidence/task-3-api-build.txt
  ```

  **Commit**: YES
  - Message: `feat(api): add Hono RPC types and client (@colonyany/api)`
  - Files: `packages/api/**`

- [ ] 4. 创建 packages/server-core (可嵌入的 Hono 服务端)

  **What to do**:
  - 创建 `packages/server-core/` 目录结构
  - 创建 `package.json`
    - 依赖 `hono`, `@hono/node-server`（从 catalog）
  - 创建 `tsconfig.json`（严格模式）
  - 创建 `src/index.ts`（导出核心）
  - 创建 `src/app.ts`（Hono 应用工厂函数）
  - 创建 `src/routes/health.ts`（健康检查路由）
  - 创建 `src/routes/users.ts`（示例 CRUD 路由）
  - 实现 `createApp` 工厂函数（支持 embedded/standalone 模式）
  - 使用 Zod 进行运行时验证
  - **TDD**: 先写测试，覆盖率 > 80%

  **Must NOT do**:
  - 不要启动服务器（由 apps/server 和 apps/desktop 负责）
  - 不要硬编码端口
  - 不要绕过 Zod 验证

  **AGENTS.md 规则合规**:
  - ✅ 运行时边界验证（Zod）
  - ✅ TDD 测试驱动开发
  - ✅ 测试覆盖率门槛 80%

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1
  - **Blocks**: Task 5, 7
  - **Blocked By**: Task 1, 2

  **References**:
  - Hono 文档: https://hono.dev/docs/getting-started/nodejs
  - Zod 文档: https://zod.dev/

  **Acceptance Criteria**:
  - [ ] `packages/server-core/package.json` 存在
  - [ ] 导出 `createApp` 函数
  - [ ] 导出 `AppType` 类型（用于 RPC）
  - [ ] 支持健康检查路由 `/health`
  - [ ] 支持示例路由 `/api/users`
  - [ ] 使用 Zod 验证输入
  - [ ] TypeScript 编译成功
  - [ ] 测试覆盖率 > 80%

  **QA Scenarios**:
  ```
  Scenario: 验证 server-core 构建、Zod 验证和测试覆盖率
    Tool: Bash
    Steps:
      1. cd packages/server-core && pnpm build
      2. cat dist/index.js
      3. pnpm test
      4. pnpm test -- --coverage
    Expected Result: 编译成功，测试通过，覆盖率 > 80%
    Evidence: .sisyphus/evidence/task-4-server-core-build.txt
  ```

  **Commit**: YES
  - Message: `feat(server-core): create embeddable Hono server with Zod validation (@colonyany/server-core)`
  - Files: `packages/server-core/**`

---

### Phase 2: Applications

- [ ] 5. 创建 apps/server (独立服务端)

  **What to do**:
  - 创建 `apps/server/` 目录结构
  - 创建 `package.json`
    - 依赖 `@colonyany/server-core`（`workspace:*`）
    - 依赖 `@hono/node-server`（从 catalog）
  - 创建 `tsconfig.json`（严格模式）
  - 创建 `src/index.ts`（启动 Hono 服务器）
  - 配置端口（默认 3000）
  - 实现优雅关闭（SIGTERM, SIGINT）

  **Must NOT do**:
  - 不要添加复杂的配置
  - 不要实现内嵌模式

  **AGENTS.md 规则合规**:
  - ✅ Workspace 协议强制

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2
  - **Blocks**: Task 11
  - **Blocked By**: Task 3, 4

  **Acceptance Criteria**:
  - [ ] `apps/server/package.json` 存在
  - [ ] 使用 `workspace:*` 协议
  - [ ] 可通过 `pnpm dev` 启动
  - [ ] 访问 `/health` 返回正常
  - [ ] 访问 `/api/users` 返回正常
  - [ ] 支持优雅关闭

  **QA Scenarios**:
  ```
  Scenario: 验证独立服务端运行
    Tool: Bash
    Steps:
      1. cat apps/server/package.json
      2. grep "workspace:\*" apps/server/package.json
      3. cd apps/server && pnpm dev &
      4. sleep 2
      5. curl http://localhost:3000/health
      6. curl http://localhost:3000/api/users
      7. pkill -f "apps/server"
    Expected Result: 所有请求返回正常
    Evidence: .sisyphus/evidence/task-5-server-running.txt
  ```

  **Commit**: YES
  - Message: `feat(server): create standalone Hono server`
  - Files: `apps/server/**`

- [ ] 6. 创建 apps/web (Vue 3 + Vite)

  **What to do**:
  - 创建 `apps/web/` 目录结构
  - 使用 Vite 初始化 Vue 3 项目
  - 创建 `package.json`
    - 依赖 `vue`（从 catalog）
    - 依赖 `@colonyany/api`（`workspace:*`）
  - 配置 Vite 开发服务器
  - 创建基础页面（显示 API 连接状态）
  - 集成 API 客户端（调用 server 的健康检查接口）

  **Must NOT do**:
  - 不要添加复杂的 UI 组件
  - 不要实现路由（MVP 阶段单页面）
  - 不要配置 Electron 特定功能

  **AGENTS.md 规则合规**:
  - ✅ Workspace 协议强制

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2
  - **Blocks**: Task 11
  - **Blocked By**: Task 3

  **Acceptance Criteria**:
  - [ ] `apps/web/package.json` 存在
  - [ ] 使用 `workspace:*` 协议
  - [ ] 可通过 `pnpm dev` 启动
  - [ ] 浏览器访问显示页面
  - [ ] 可以调用 API（如果 server 运行）

  **QA Scenarios**:
  ```
  Scenario: 验证 Web 应用运行
    Tool: Bash
    Steps:
      1. cat apps/web/package.json
      2. grep "workspace:\*" apps/web/package.json
      3. cd apps/web && pnpm dev &
      4. sleep 3
      5. curl http://localhost:5173
      6. pkill -f "apps/web"
    Expected Result: 返回 HTML 页面
    Evidence: .sisyphus/evidence/task-6-web-running.txt
  ```

  **Commit**: YES
  - Message: `feat(web): create Vue 3 web application`
  - Files: `apps/web/**`

- [ ] 7. 创建 apps/desktop (Electron + Vue 3)

  **What to do**:
  - 创建 `apps/desktop/` 目录结构
  - 创建 `package.json`
    - 依赖 `electron`, `vue`（从 catalog）
    - 依赖 `@colonyany/api`, `@colonyany/server-core`（`workspace:*`）
    - 依赖 `get-port`（端口管理）
  - 配置 `electron-vite`（主进程、预加载脚本、渲染进程）
  - 创建 `src/main/` (Electron 主进程)
    - 配置 `crashReporter.start()`
    - 监听 `render-process-gone` 事件
    - 设置 `before-quit` 和 `will-quit` 事件处理器
  - 创建 `src/preload/` (预加载脚本)
    - 使用 `contextBridge` 暴露 IPC
    - 定义明确的类型
  - 创建 `src/renderer/` (Vue 3 渲染进程)
  - 配置 BrowserWindow
    - `contextIsolation: true`
    - `nodeIntegration: false`
    - `sandbox: true`

  **Must NOT do**:
  - 不要实现内嵌服务端（在后续任务中实现）
  - 不要启用 `nodeIntegration: true`
  - 不要在预加载脚本中暴露完整 Node.js API
  - 不要返回 `any` 类型

  **AGENTS.md 规则合规**:
  - ✅ 子进程强制清理
  - ✅ 崩溃恢复机制
  - ✅ IPC 类型安全
  - ✅ Workspace 协议强制

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 2
  - **Blocks**: Task 8, 9
  - **Blocked By**: Task 4

  **References**:
  - electron-vite 文档: https://electron-vite.org/
  - Electron 安全最佳实践: https://www.electronjs.org/docs/latest/tutorial/security

  **Acceptance Criteria**:
  - [ ] `apps/desktop/package.json` 存在
  - [ ] 使用 `workspace:*` 协议
  - [ ] `electron.vite.config.ts` 配置正确
  - [ ] 主进程包含 `crashReporter.start()`
  - [ ] 主进程包含 `before-quit` 和 `will-quit` 处理
  - [ ] 主进程包含 `render-process-gone` 监听
  - [ ] 预加载脚本使用 `contextBridge`
  - [ ] IPC 类型定义明确（无 `any`）
  - [ ] BrowserWindow 安全配置正确
  - [ ] 可通过 `pnpm dev` 启动 Electron 窗口

  **QA Scenarios**:
  ```
  Scenario: 验证桌面应用启动和进程稳定性配置
    Tool: Bash
    Steps:
      1. cat apps/desktop/package.json
      2. grep "crashReporter" apps/desktop/src/main/index.ts
      3. grep "before-quit" apps/desktop/src/main/index.ts
      4. grep "will-quit" apps/desktop/src/main/index.ts
      5. grep "render-process-gone" apps/desktop/src/main/index.ts
      6. grep "contextIsolation.*true" apps/desktop/src/main/index.ts
      7. grep "nodeIntegration.*false" apps/desktop/src/main/index.ts
      8. cd apps/desktop && timeout 10 pnpm dev || true
    Expected Result: 所有进程稳定性配置存在，Electron 窗口打开
    Evidence: .sisyphus/evidence/task-7-desktop-start.txt
  ```

  **Commit**: YES
  - Message: `feat(desktop): create Electron + Vue desktop application with stability rules`
  - Files: `apps/desktop/**`

---

### Phase 3: Desktop Integration

- [ ] 8. 实现 ServerManager (服务端生命周期管理)

  **What to do**:
  - 在 `apps/desktop/src/main/` 创建 `server-manager.ts`
  - 实现 `EmbeddedServerManager` 类
  - 实现 `start(config)` 方法
    - 使用 `child_process.fork`
    - 使用 `get-port` 分配端口
    - 绑定验证，失败重试最多 3 次
  - 实现 `stop()` 方法
    - 优雅关闭
    - 5秒超时后强制 `kill('SIGTERM')`
  - 实现 `isRunning()` 方法
  - 处理进程生命周期事件（exit, error）
  - **在主进程的 `before-quit` 和 `will-quit` 中调用 `stop()`**

  **Must NOT do**:
  - 不要在 start 时阻塞主进程
  - 不要忘记错误处理
  - 不要忘记在退出时清理子进程

  **AGENTS.md 规则合规**:
  - ✅ 子进程强制清理
  - ✅ 端口检测重试
  - ✅ 优雅关闭超时

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Blocks**: Task 10
  - **Blocked By**: Task 7

  **References**:
  - Node.js child_process: https://nodejs.org/api/child_process.html
  - get-port 库: https://github.com/sindresorhus/get-port

  **Acceptance Criteria**:
  - [ ] `server-manager.ts` 存在
  - [ ] `EmbeddedServerManager` 类实现完整
  - [ ] 可启动服务端子进程
  - [ ] 可停止服务端子进程
  - [ ] 可检测服务端状态
  - [ ] 端口自动分配工作正常
  - [ ] 端口绑定验证和重试逻辑存在
  - [ ] 5秒超时强制关闭逻辑存在
  - [ ] 在 `before-quit` 和 `will-quit` 中调用清理

  **QA Scenarios**:
  ```
  Scenario: 验证 ServerManager 功能和进程清理
    Tool: Bash
    Steps:
      1. grep "get-port" apps/desktop/src/main/server-manager.ts
      2. grep "重试" apps/desktop/src/main/server-manager.ts
      3. grep "SIGTERM" apps/desktop/src/main/server-manager.ts
      4. grep "5.*秒" apps/desktop/src/main/server-manager.ts
      5. grep "before-quit" apps/desktop/src/main/index.ts
      6. grep "will-quit" apps/desktop/src/main/index.ts
      7. grep "serverManager.stop" apps/desktop/src/main/index.ts
    Expected Result: 所有进程管理逻辑存在
    Evidence: .sisyphus/evidence/task-8-server-manager.txt
  ```

  **Commit**: YES
  - Message: `feat(desktop): implement ServerManager with process cleanup`
  - Files: `apps/desktop/src/main/server-manager.ts`, `apps/desktop/src/main/index.ts`

- [ ] 9. 实现首次启动对话框和模式选择

  **What to do**:
  - 在 Electron 主进程添加首次启动检测
  - 使用 Electron `dialog.showMessageBox()` 显示选择对话框
  - 实现"启动内嵌服务端"选项
  - 实现"连接远程服务端"选项
  - 保存用户选择到本地配置（`app.getPath('userData')/config.json`）
  - 在后续启动时读取配置

  **Must NOT do**:
  - 不要创建复杂的 Vue 设置页面
  - 不要在每次启动时都显示对话框
  - 不要硬编码配置路径

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Blocks**: Task 10
  - **Blocked By**: Task 7

  **Acceptance Criteria**:
  - [ ] 首次启动时显示对话框
  - [ ] 对话框包含两个选项
  - [ ] 用户选择保存到配置文件
  - [ ] 再次启动时读取配置，不显示对话框

  **QA Scenarios**:
  ```
  Scenario: 验证首次启动对话框
    Tool: Bash
    Steps:
      1. 删除配置文件（如果存在）
      2. 启动 Electron 应用
      3. 观察是否显示对话框
      4. 选择一个选项
      5. 关闭应用
      6. 再次启动
      7. 观察是否不再显示对话框
    Expected Result: 对话框行为符合预期
    Evidence: .sisyphus/evidence/task-9-first-launch-dialog.txt
  ```

  **Commit**: YES
  - Message: `feat(desktop): add first launch dialog for server mode selection`
  - Files: `apps/desktop/src/main/index.ts`, `apps/desktop/src/main/config.ts`

- [ ] 10. 实现内嵌服务端启动和远程连接

  **What to do**:
  - 在 Electron 主进程中集成 ServerManager
  - 根据配置选择启动内嵌服务端或连接远程
  - 内嵌模式：
    - 调用 `ServerManager.start()`
    - 等待服务端就绪
  - 远程模式：
    - 测试远程服务端连接（健康检查）
    - 使用 Zod 验证响应
  - 通过 IPC 暴露服务端状态给渲染进程
  - 在渲染进程显示服务端状态（URL、状态）

  **Must NOT do**:
  - 不要阻塞主进程（使用 async/await）
  - 不要忘记错误处理
  - 不要在渲染进程中直接访问服务端
  - 不要绕过 Zod 验证

  **AGENTS.md 规则合规**:
  - ✅ IPC 类型安全
  - ✅ 运行时边界验证（Zod）

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Blocks**: Task 11
  - **Blocked By**: Task 8, 9

  **References**:
  - Electron IPC: https://www.electronjs.org/docs/latest/tutorial/ipc

  **Acceptance Criteria**:
  - [ ] 选择内嵌模式时，服务端成功启动
  - [ ] 选择远程模式时，成功连接远程服务端
  - [ ] 渲染进程可获取服务端状态
  - [ ] API 调用正常工作
  - [ ] IPC 类型定义明确（无 `any`）
  - [ ] 使用 Zod 验证外部响应

  **QA Scenarios**:
  ```
  Scenario: 验证内嵌服务端启动
    Tool: Bash
    Steps:
      1. 删除配置文件
      2. 启动 Electron 应用
      3. 选择"内嵌服务端"
      4. 等待服务端启动
      5. 访问服务端健康检查接口
      6. 在渲染进程查看服务端状态
    Expected Result: 内嵌服务端正常运行
    Evidence: .sisyphus/evidence/task-10-embedded-server.txt
  
  Scenario: 验证远程服务端连接
    Tool: Bash
    Steps:
      1. 删除配置文件
      2. 先启动独立服务端（apps/server）
      3. 启动 Electron 应用
      4. 选择"连接远程服务端"
      5. 输入服务端 URL
      6. 验证连接成功
    Expected Result: 成功连接远程服务端
    Evidence: .sisyphus/evidence/task-10-remote-connection.txt
  ```

  **Commit**: YES
  - Message: `feat(desktop): implement embedded server and remote connection with type safety`
  - Files: `apps/desktop/src/main/**`, `apps/desktop/src/renderer/**`, `apps/desktop/src/preload/**`

---

### Phase 4: Verification

- [ ] 11. 端到端验证 + AGENTS.md 规则合规检查

  **What to do**:
  - 运行所有应用的构建命令
  - 测试独立服务端运行
  - 测试 Web 应用运行
  - 测试桌面应用完整流程
  - 验证所有功能点
  - **验证 AGENTS.md 所有规则合规**:
    - pnpm workspace 稳定性规则
    - TypeScript 类型安全规则
    - Electron 进程稳定性规则
    - TDD 测试驱动开发规则

  **Must NOT do**:
  - 不要跳过任何验证步骤
  - 不要假设功能工作

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Blocked By**: Task 5, 6, 10

  **Acceptance Criteria**:
  - [ ] 所有包构建成功
  - [ ] 独立服务端可运行且 API 正常
  - [ ] Web 应用可运行且可调用 API
  - [ ] 桌面应用可运行且支持内嵌/远程模式
  - [ ] 所有功能点验证通过
  - [ ] AGENTS.md 所有规则验证通过

  **QA Scenarios**:
  ```
  Scenario: 完整流程验证
    Tool: Bash
    Steps:
      1. pnpm run build
      2. cd apps/server && pnpm dev &
      3. curl http://localhost:3000/health
      4. cd apps/web && pnpm dev &
      5. curl http://localhost:5173
      6. cd apps/desktop && pnpm dev
      7. 手动测试桌面应用完整流程
    Expected Result: 所有功能正常工作
    Evidence: .sisyphus/evidence/task-11-e2e-verification.txt
  
  Scenario: AGENTS.md 规则合规检查
    Tool: Bash
    Steps:
      1. grep "catalog:" pnpm-workspace.yaml
      2. grep "strictPeerDependencies.*true" pnpm-workspace.yaml
      3. grep "strict.*true" tsconfig.json
      4. grep "noUncheckedIndexedAccess.*true" tsconfig.json
      5. grep "workspace:\*" packages/api/package.json
      6. grep "crashReporter" apps/desktop/src/main/index.ts
      7. grep "before-quit" apps/desktop/src/main/index.ts
      8. grep "contextIsolation.*true" apps/desktop/src/main/index.ts
    Expected Result: 所有规则配置正确
    Evidence: .sisyphus/evidence/task-11-rules-compliance.txt
  ```

  **Commit**: NO

---

## Final Verification Wave

验证 AGENTS.md 规则合规性：

- [ ] **pnpm Workspace 稳定性规则**
  - [ ] catalog 管理公共依赖
  - [ ] strictPeerDependencies: true
  - [ ] blockExoticSubdeps: true
  - [ ] 内部包使用 workspace:*
  - [ ] pnpm-lock.yaml 已提交

- [ ] **TypeScript 类型安全规则**
  - [ ] strict: true
  - [ ] noUncheckedIndexedAccess: true
  - [ ] noImplicitAny: true
  - [ ] composite: true
  - [ ] 使用 Zod 验证外部输入

- [ ] **Electron 进程稳定性规则**
  - [ ] crashReporter.start() 配置
  - [ ] before-quit 和 will-quit 清理
  - [ ] render-process-gone 监听
  - [ ] contextIsolation: true
  - [ ] nodeIntegration: false
  - [ ] IPC 类型定义明确
  - [ ] get-port 绑定验证和重试
  - [ ] 5秒超时强制关闭

- [ ] **TDD 测试驱动开发规则**
  - [ ] 核心逻辑测试覆盖率 > 80%

---

## Commit Strategy

```
Phase 1:
1. chore(workspace): initialize colonyany monorepo with stability rules
2. chore(config): add TypeScript configuration with strict mode
3. feat(api): add Hono RPC types and client (@colonyany/api)
4. feat(server-core): create embeddable Hono server with Zod validation (@colonyany/server-core)

Phase 2:
5. feat(server): create standalone Hono server
6. feat(web): create Vue 3 web application
7. feat(desktop): create Electron + Vue desktop application with stability rules

Phase 3:
8. feat(desktop): implement ServerManager with process cleanup
9. feat(desktop): add first launch dialog for server mode selection
10. feat(desktop): implement embedded server and remote connection with type safety
```

---

## Success Criteria

### Verification Commands

```bash
# 安装依赖
pnpm install

# 构建所有包
pnpm run build

# 验证 pnpm workspace 规则
grep "catalog:" pnpm-workspace.yaml
grep "strictPeerDependencies.*true" pnpm-workspace.yaml

# 验证 TypeScript 严格模式
grep "strict.*true" tsconfig.json
grep "noUncheckedIndexedAccess.*true" tsconfig.json

# 验证 workspace 协议
grep "workspace:\*" packages/api/package.json

# 运行独立服务端
cd apps/server && pnpm dev
curl http://localhost:3000/health

# 运行 Web 应用
cd apps/web && pnpm dev
# 浏览器访问 http://localhost:5173

# 运行桌面应用
cd apps/desktop && pnpm dev
# 测试首次启动对话框
# 测试内嵌服务端模式
# 测试远程服务端模式

# 验证 Electron 进程稳定性规则
grep "crashReporter" apps/desktop/src/main/index.ts
grep "before-quit" apps/desktop/src/main/index.ts
grep "will-quit" apps/desktop/src/main/index.ts

# 验证测试覆盖率
cd packages/server-core && pnpm test -- --coverage
```

### Final Checklist

- [ ] 所有 "Must Have" 存在
- [ ] 所有 "Must NOT Have" 缺失
- [ ] 所有应用可运行
- [ ] 内嵌服务端工作正常
- [ ] 远程连接工作正常
- [ ] AGENTS.md 所有规则合规