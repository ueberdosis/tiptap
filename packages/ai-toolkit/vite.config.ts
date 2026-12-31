import { defineConfig } from 'vite-plus'
import { buildTask, basePackConfig } from '../../pack.config.mjs'

export default defineConfig({
  run: { tasks: { build: buildTask } },
  pack: {
    entry: ['src/index.ts', 'src/streaming-reveal.ts'],
    ...basePackConfig(),
  },
})
