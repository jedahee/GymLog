import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `base: './'` makes the build work both at a custom domain and at
// https://usuario.github.io/nombre-del-repo/ without extra config.
export default defineConfig({
  base: './',
  plugins: [react()],
})
