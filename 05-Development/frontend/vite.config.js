import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      ignored: [
        '**/Backend/**',
        '**/Docs/**',
        '**/SDS/**',
        '**/SRS/**',
        '**/TaiLieu/**',
        '**/*.pdf',
        '**/*.rtf',
        '**/*.docx',
        '**/*.xlsx'
      ]
    }
  }
})
