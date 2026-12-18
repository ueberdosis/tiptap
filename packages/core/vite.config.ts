import { defineConfig } from 'vite-plus'
import { tsupCompatibleExtensions } from '../../pack.config.mjs'

const pmEntries = [
  'changeset',
  'commands',
  'dropcursor',
  'gapcursor',
  'history',
  'inputrules',
  'keymap',
  'model',
  'schema-list',
  'state',
  'tables',
  'transform',
  'view',
]

export default defineConfig({
  pack: [
    {
      entry: ['src/index.ts'],
      tsconfig: './tsconfig.build.json',
      outDir: 'dist',
      dts: { sourcemap: true },
      clean: true,
      sourcemap: true,
      target: 'es2022',
      format: ['esm', 'cjs'],
      outExtensions: tsupCompatibleExtensions,
      deps: { neverBundle: [/^[^./]/] },
    },
    {
      entry: ['src/jsx-runtime.ts'],
      tsconfig: '../../tsconfig.build.json',
      outDir: 'dist/jsx-runtime',
      dts: { sourcemap: true },
      clean: true,
      sourcemap: true,
      target: 'es2022',
      format: ['esm', 'cjs'],
      outExtensions: tsupCompatibleExtensions,
    },
    ...pmEntries.map(name => ({
      entry: [`src/pm/${name}/index.ts`],
      tsconfig: '../../tsconfig.build.json',
      outDir: `dist/pm/${name}`,
      dts: { sourcemap: true },
      clean: true,
      target: 'es2022' as const,
      format: ['esm', 'cjs'] as ('esm' | 'cjs')[],
      outExtensions: tsupCompatibleExtensions,
      deps: { neverBundle: [/^[^./]/] },
    })),
  ],
})
