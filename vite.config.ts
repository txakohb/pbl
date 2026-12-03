import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Project site on GitHub Pages: https://<user>.github.io/pbl/
export default defineConfig({
  plugins: [react()],
  base: '/pbl/',
})
