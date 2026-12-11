import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
const dns = require('node:dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    react(),
    tailwindcss(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  server: {
    port: 5500,
    proxy: {
      '/api': {
        target: 'https://onerm-nsib.onrender.com',
        changeOrigin: true,
      },
    },
    allowedHosts: ['onerm-1.onrender.com']
  },
  preview: {
    proxy: {
      '/api': {
        target: 'https://onerm-nsib.onrender.com',
        changeOrigin: true,
      },
    },
  },
})
