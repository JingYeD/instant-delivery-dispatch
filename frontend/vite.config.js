import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: '/',
  build: {
    outDir: '../src/dispatch/web/static',
    emptyOutDir: true,
    minify: false,
  },
})
