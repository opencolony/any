# 修复 pnpm Catalog 合规问题

## TL;DR

> **快速摘要**: 修复 pnpm catalog 配置，使根目录 package.json 使用 `catalog:` 协议，并扩展 catalog 内容覆盖所有共享依赖。
> 
> **交付物**: 更新后的 pnpm-workspace.yaml 和 package.json 文件
> 
> **预估工作量**: Quick（5 分钟）

---

## Context

### 问题分析

根据 AGENTS.md 规则："所有公共依赖（vue, typescript, hono, electron 等）必须通过 `pnpm-workspace.yaml` 的 `catalog:` 管理，禁止在子包中写死版本"

**当前违规项**：

| 文件 | 问题 | 严重性 |
|------|------|--------|
| `package.json` (根目录) | `typescript: "^5.3.0"` 未使用 `catalog:` | **必须修复** |
| `apps/web/package.json` | `vite: "^5.0.0"` 等未入 catalog | 建议 |
| `packages/server-core/package.json` | `@hono/zod-validator: "^0.2.0"` 等未入 catalog | 建议 |

### 社区最佳实践参考

来源：pnpm 官方文档 + Vue.js Core + Anthony Fu 的分类实践

**应该放入 catalog 的依赖**：
1. 跨多个包共享的公共依赖（vue, typescript, vite 等）
2. 需要保持版本一致的依赖
3. 构建工具、测试工具、代码质量工具

**命名 catalog 高级用法**（可选）：
```yaml
catalogs:
  test:    vitest: ^1.0.0
  lint:    eslint: ^9.0.0
```

---

## Work Objectives

### Core Objective

确保所有公共依赖使用 `catalog:` 协议，符合 AGENTS.md 规则。

### Concrete Deliverables

1. 更新 `pnpm-workspace.yaml` 扩展 catalog 内容
2. 更新根目录 `package.json` 使用 `catalog:`
3. 更新各子包 `package.json` 使用 `catalog:`

### Must Have

- 根目录 package.json 的 typescript 使用 `catalog:`
- 所有共享依赖（vite, eslint 等）加入 catalog
- 子包中对应依赖使用 `catalog:`

### Must NOT Have

- 不要在 package.json 中写死已在 catalog 中的依赖版本
- 不要将单包独用依赖强制放入 catalog（可选）

---

## TODOs

- [ ] 1. 扩展 pnpm-workspace.yaml 的 catalog 内容

  **What to do**:
  在 `pnpm-workspace.yaml` 中添加以下依赖到 catalog：
  
  ```yaml
  catalog:
    # TypeScript
    typescript: ^5.3.0
    
    # Vue 生态
    vue: ^3.4.0
    
    # Hono 生态
    hono: ^4.0.0
    '@hono/node-server': ^1.8.0
    
    # 构建工具（新增）
    vite: ^5.0.0
    '@vitejs/plugin-vue': ^5.0.0
    
    # Electron
    electron: ^28.0.0
    electron-vite: ^2.0.0
    electron-builder: ^24.0.0
    
    # 测试
    vitest: ^1.0.0
    '@vitest/coverage-v8': ^1.0.0
    
    # 代码质量（新增）
    eslint: ^9.0.0
    '@eslint/js': ^9.0.0
    typescript-eslint: ^7.0.0
    
    # 数据验证
    zod: ^3.22.0
    get-port: ^7.0.0
    
    # Vue 工具（新增）
    vue-tsc: ^1.8.0
  ```

  **Acceptance Criteria**:
  - [ ] pnpm-workspace.yaml 包含新增的 catalog 条目
  - [ ] 格式正确，使用 `^` 版本范围

  **Commit**: YES (合并到任务 3)

- [ ] 2. 更新根目录 package.json 使用 catalog

  **What to do**:
  修改根目录 `package.json`：
  
  ```json
  {
    "devDependencies": {
      "typescript": "catalog:",
      "eslint": "catalog:",
      "@eslint/js": "catalog:",
      "typescript-eslint": "catalog:"
    }
  }
  ```

  **Acceptance Criteria**:
  - [ ] 根目录 package.json 使用 `catalog:` 协议
  - [ ] 无写死的版本号

  **Commit**: YES (合并到任务 3)

- [ ] 3. 更新子包 package.json 使用 catalog

  **What to do**:
  
  **apps/web/package.json**：
  ```json
  {
    "devDependencies": {
      "typescript": "catalog:",
      "vite": "catalog:",
      "@vitejs/plugin-vue": "catalog:",
      "vue-tsc": "catalog:"
    }
  }
  ```

  **apps/desktop/package.json**：
  检查并更新相应依赖使用 `catalog:`

  **packages/server-core/package.json**：
  ```json
  {
    "devDependencies": {
      "typescript": "catalog:",
      "vitest": "catalog:",
      "@vitest/coverage-v8": "catalog:"
    }
  }
  ```

  **packages/api/package.json**：
  检查并更新相应依赖使用 `catalog:`

  **Acceptance Criteria**:
  - [ ] 所有子包的共享依赖使用 `catalog:`
  - [ ] 无写死版本号（除非不在 catalog 中）

  **Commit**: YES
  - Message: `fix(workspace): use catalog protocol for all shared dependencies (由 Agent 修改)`
  - Files: `pnpm-workspace.yaml`, `package.json`, `apps/*/package.json`, `packages/*/package.json`
  - Pre-commit: `pnpm install && pnpm build`

- [ ] 4. 验证修复结果

  **What to do**:
  运行验证命令确保配置正确：
  ```bash
  pnpm install
  pnpm build
  pnpm test
  ```

  **QA Scenarios**:
  ```
  Scenario: 验证 catalog 合规
    Tool: Bash
    Steps:
      1. grep "catalog:" pnpm-workspace.yaml
      2. grep '"typescript": "catalog:"' package.json
      3. grep '"typescript": "catalog:"' apps/web/package.json
      4. grep '"typescript": "catalog:"' packages/server-core/package.json
      5. pnpm install
      6. pnpm build
    Expected Result: 所有检查通过，构建成功
    Evidence: .sisyphus/evidence/fix-catalog-compliance.txt
  ```

  **Acceptance Criteria**:
  - [ ] `pnpm install` 成功
  - [ ] `pnpm build` 成功
  - [ ] 无依赖版本冲突警告
  - [ ] 所有共享依赖使用 `catalog:`

  **Commit**: YES (合并到任务 3)

---

## Final Verification Wave

- [ ] F1. 检查 AGENTS.md 规则合规
  - 验证所有公共依赖使用 catalog
  - 验证根目录和子包都使用 `catalog:` 协议

---

## Commit Strategy

```
一次性提交：
fix(workspace): use catalog protocol for all shared dependencies (由 Agent 修改)

- 在 pnpm-workspace.yaml 中添加 vite, eslint 等共享依赖
- 根目录 package.json 使用 catalog: 协议
- 子包 package.json 使用 catalog: 协议
- 符合 AGENTS.md "强制 Catalog 管理" 规则
```

---

## Success Criteria

```bash
# 验证命令
grep '"typescript": "catalog:"' package.json
grep '"typescript": "catalog:"' apps/web/package.json
grep '"vite": "catalog:"' apps/web/package.json
pnpm install
pnpm build

# Expected: 所有检查通过，无错误
```