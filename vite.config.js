import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// IMPORTANT: base must match your GitHub repo name exactly (with leading/trailing slashes)
// e.g. if your repo is github.com/ShaneIMPI/impi-site-plan-designer, this is correct as-is.
// If you name the repo differently, update this to match: '/your-repo-name/'
export default defineConfig({
  base: '/impi-site-plan-designer/',
  plugins: [react()],
})
