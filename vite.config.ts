import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: './', // relative asset paths: the same build works on GitHub Pages and locally
  plugins: [react()],
})
