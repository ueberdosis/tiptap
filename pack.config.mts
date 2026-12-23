import type { UserConfig } from 'vite-plus'
import type { OutExtensionFactory, PackUserConfig } from 'vite-plus/pack'

export const buildTask = {
  command: 'vp pack',
  // Build workspace declarations before resolving dependency types.
  dependsOn: [{ task: 'build', from: ['dependencies', 'devDependencies', 'peerDependencies'] }],
} satisfies NonNullable<NonNullable<UserConfig['run']>['tasks']>[string]

export const menuBuildTask = {
  ...buildTask,
  // Vite+ leaves optional menu dependencies out of the build order.
  dependsOn: [
    ...buildTask.dependsOn,
    '@tiptap/extension-bubble-menu#build',
    '@tiptap/extension-floating-menu#build',
  ],
}

/**
 * Shared output extension mapping that matches tsup's naming so the
 * published package.json fields (main/module/types/exports) keep working.
 *
 * tsup emits `index.js`/`index.d.ts` for ESM and `index.cjs`/`index.d.cts`
 * for CJS. tsdown defaults to `.mjs`/`.d.mts`, so we override it here.
 */
export const tsupCompatibleExtensions: OutExtensionFactory = ({ format }) => {
  if (format === 'es') {
    return { js: '.js', dts: '.d.ts' }
  }
  return { js: '.cjs', dts: '.d.cts' }
}

/**
 * Base pack config for a single-entry package, matching the old tsup config.
 */
export const basePackConfig = (): PackUserConfig => ({
  // Each package has its own build tsconfig so tsgo emits declarations only for its sources.
  tsconfig: './tsconfig.build.json',
  outDir: 'dist',
  dts: { sourcemap: true },
  clean: true,
  sourcemap: true,
  target: 'es2022',
  format: ['esm', 'cjs'],
  outExtensions: tsupCompatibleExtensions,
})
