import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    target: ['es2020', 'safari16'],
    // Rapier compat embeds its WASM binary in its ESM module.
    chunkSizeWarningLimit: 2500,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          physics: ['@dimforge/rapier3d-compat'],
        },
      },
    },
  },
})
