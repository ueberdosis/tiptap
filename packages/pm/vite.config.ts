import { defineConfig } from 'vite-plus'
import { buildTask, tsupCompatibleExtensions } from '../../pack.config.mjs'

export default defineConfig({
  run: { tasks: { build: buildTask } },
  pack: {
    entry: [
      'changeset/index.ts',
      'commands/index.ts',
      'dropcursor/index.ts',
      'gapcursor/index.ts',
      'history/index.ts',
      'inputrules/index.ts',
      'keymap/index.ts',
      'model/index.ts',
      'schema-list/index.ts',
      'state/index.ts',
      'tables/index.ts',
      'transform/index.ts',
      'view/index.ts',
    ],
    tsconfig: './tsconfig.build.json',
    outDir: 'dist',
    dts: { sourcemap: true },
    clean: true,
    target: 'es2022',
    format: ['esm', 'cjs'],
    outExtensions: tsupCompatibleExtensions,
  },
})
