import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // Hapus tanda comment di sini
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(), // Tambahkan plugin react() di sini
    tailwindcss(),
  ],
})