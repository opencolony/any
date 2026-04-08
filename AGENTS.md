# Agent 手册

这是一份 Agent 的行为准则，请永远遵循如下规则进行工作。

## 通用规则

1. 永远使用中文和用户交流。
2. 由你修改的代码在编写提交消息的时候需要标明由你修改。

---

## 项目稳定性规则

> 这些规则是项目启动时必须遵守的"地基规则"，不遵守会导致后期大规模重构。

### 1. pnpm Workspace 稳定性规则

- **强制 Catalog 管理**: 所有公共依赖（vue, typescript, hono, electron 等）必须通过 `pnpm-workspace.yaml` 的 `catalog:` 管理，禁止在子包中写死版本
- **严格 Peer Dependencies**: `pnpm-workspace.yaml` 必须设置 `strictPeerDependencies: true`，缺失或无效的 peer dep 会导致命令失败
- **Workspace 协议强制**: 所有内部包依赖（`@project/*`）必须使用 `workspace:*`，禁止写具体版本号或 npm 版本
- **锁定文件保护**: `pnpm-lock.yaml` 必须随代码变更一起提交，禁止 `.gitignore`
- **供应链安全**: `pnpm-workspace.yaml` 必须设置 `blockExoticSubdeps: true` 阻止外部依赖使用非标准源
- **去重检查**: 定期运行 `pnpm dedupe`，发现重复依赖立即处理

### 2. TypeScript 类型安全规则

- **严格模式强制**: 所有 tsconfig.json 必须设置 `strict: true` 和 `noUncheckedIndexedAccess: true`
- **禁止隐式 any**: 开启 `noImplicitAny: true`，出现 `any` 类型必须有显式注释说明原因和期限
- **禁止未处理 Promise**: ESLint 必须开启 `@typescript-eslint/no-floating-promises: error`
- **Hono RPC 类型同步**: 修改 `server-core` 路由后，必须同步验证 `packages/api` 的类型导出，确保 RPC 客户端类型正确
- **项目引用验证**: Monorepo 中必须使用 TypeScript 项目引用（`composite: true`），修改 tsconfig.json 时验证继承链完整
- **运行时边界验证**: 所有外部输入（API 响应、IPC 消息、文件读取）必须使用 Zod 进行运行时验证，禁止直接类型断言

### 3. Electron 进程稳定性规则

- **子进程强制清理**: 任何 `child_process.fork` 或 `utilityProcess` 必须在主进程的 `before-quit` 和 `will-quit` 事件中强制终止，禁止孤儿进程
- **崩溃恢复机制**: 必须监听 `render-process-gone` 事件，实现渲染进程崩溃后的自动恢复或友好提示
- **IPC 类型安全**: 所有 IPC 通道必须在 `contextBridge` 中定义明确的输入/返回类型，禁止返回 `any`
- **端口检测重试**: 使用 `get-port` 分配端口后，必须尝试绑定验证，失败则重试最多 3 次
- **优雅关闭超时**: 子进程关闭必须设置超时（5秒），超时后强制 `kill('SIGTERM')`
- **崩溃报告**: 必须配置 `crashReporter.start()` 收集崩溃信息，包含版本和构建号

### 4. TDD 测试驱动开发规则

- **红绿重构循环**: 新增功能必须遵循 TDD 流程：先写失败的测试（红）→ 写最简代码通过测试（绿）→ 重构优化（保持绿）
- **测试先行**: 禁止先写实现代码再补测试，除非修复 bug（先写回归测试）
- **最简实现**: 绿灯阶段只写让测试通过的最简代码，禁止过度设计
- **测试即文档**: 测试名称必须描述行为，如 `should return user when given valid id`，禁止模糊的 `test1`、`it works`
- **测试覆盖率门槛**: 核心逻辑（`packages/server-core`、`packages/api`）必须达到 80% 以上覆盖率，CI 失败阻止合并
- **测试隔离**: 每个测试必须独立，禁止测试间依赖顺序或共享状态

### 5. 功能验证规则

- **Chrome DevTools MCP 优先**: 任何功能完成后，如果适用，必须使用 **chrome-devtools** MCP 进行测试验证
- **测试覆盖范围**: 使用 chrome-devtools MCP 进行页面截图、DOM 检查、控制台日志收集、网络请求分析等验证
- **多端验证**: Web 端和 Electron 渲染进程的功能必须使用 chrome-devtools MCP 验证实际渲染效果
- **性能基线**: 关键功能使用 chrome-devtools MCP 收集性能指标（LCP、FCP、内存使用），建立性能基线

