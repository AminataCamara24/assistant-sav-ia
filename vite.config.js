import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base relative : le site fonctionne sur GitHub Pages quel que soit le nom du dépôt.
export default defineConfig({
  base: './',
  plugins: [vue()],
  test: { environment: 'node' }
})
