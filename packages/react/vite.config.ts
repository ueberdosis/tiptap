import { defineConfig } from 'vite-plus'
import { menuBuildTask, tsupCompatibleExtensions } from '../../pack.config.mjs'

const entries = ['src/index.ts', 'src/menus/index.ts']

export default defineConfig({
  run: { tasks: { build: menuBuildTask } },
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
