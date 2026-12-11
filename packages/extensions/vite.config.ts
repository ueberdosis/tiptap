import { defineConfig } from 'vite-plus'
import { buildTask, tsupCompatibleExtensions } from '../../pack.config.mjs'

const entries = [
  'src/character-count/index.ts',
  'src/drop-cursor/index.ts',
  'src/focus/index.ts',
  'src/gap-cursor/index.ts',
  'src/undo-redo/index.ts',
  'src/placeholder/index.ts',
  'src/selection/index.ts',
  'src/trailing-node/index.ts',
  'src/index.ts',
]

export default defineConfig({
  run: { tasks: { build: buildTask } },
  pack: entries.map(entry => ({
    entry: [entry],
    tsconfig: './tsconfig.build.json',
    outDir: `dist${entry.replace('src', '').split('/').slice(0, -1).join('/')}`,
    dts: { sourcemap: true },
    sourcemap: true,
    target: 'es2022',
    format: ['esm', 'cjs'],
    deps: { neverBundle: [/^[^./]/] },
    outExtensions: tsupCompatibleExtensions,
  })),
})
