import { defineConfig } from 'vite-plus'
import { buildTask, tsupCompatibleExtensions } from '../../pack.config.mjs'

const entries = ['src/index.ts', 'src/menus/index.ts']

export default defineConfig({
  run: {
    tasks: {
      build: {
        ...buildTask,
        // The menus are optional dependencies, which Vite+ leaves out of the build order.
        dependsOn: [
          ...buildTask.dependsOn,
          '@tiptap/extension-bubble-menu#build',
          '@tiptap/extension-floating-menu#build',
        ],
      },
    },
  },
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
