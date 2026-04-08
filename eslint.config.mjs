import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default [
  // Global ignores - must be a separate config object with only 'ignores'
  {
    ignores: [
      '**/dist/**',
      '**/out/**',
      '**/node_modules/**',
      '**/*.d.ts',
      '**/test/**',
      '**/*.test.ts',
      '**/vite-env.d.ts',
      '**/electron.vite.config.*.mjs',
      '**/vitest.config.ts',
    ],
  },
  // JavaScript recommended rules
  js.configs.recommended,
  // TypeScript recommended rules (without type checking)
  ...tseslint.configs.recommended,
  // TypeScript type-aware rules - only for source files
  {
    files: ['**/src/**/*.ts', '**/src/**/*.tsx'],
    languageOptions: {
      parserOptions: {
        project: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // AGENTS.md 要求：禁止未处理 Promise
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
];
