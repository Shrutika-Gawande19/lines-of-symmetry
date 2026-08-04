import { defineConfig, searchForWorkspaceRoot } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    fs: {
      allow: [
        searchForWorkspaceRoot(process.cwd()),
        'c:/rhombus grade 5',
        'C:/Users/hp/.gemini/antigravity-ide/brain',
        'c:/Users/hp/OneDrive/Desktop/square grade 5'
      ]
    }
  },
})
