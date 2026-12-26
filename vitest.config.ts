import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Resolves ~/ like Nuxt does
  resolve: { tsconfigPaths: true },
  test: {
    include: ['tests/**/*.test.ts'],
  },
})
