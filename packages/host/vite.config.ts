import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { federation } from '@module-federation/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: 'host_shell',
      remotes: {
        remote_feed: {
          type: 'module',
          name: 'remote_feed',
          entry: 'http://localhost:5001/remoteEntry.js',
        },
        remote_article: {
          type: 'module',
          name: 'remote_article',
          entry: 'http://localhost:5002/remoteEntry.js',
        },
        remote_search: {
          type: 'module',
          name: 'remote_search',
          entry: 'http://localhost:5003/remoteEntry.js',
        },
        remote_profile: {
          type: 'module',
          name: 'remote_profile',
          entry: 'http://localhost:5004/remoteEntry.js',
        },
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
    }),
  ],
  build: { target: 'esnext' },
  server: { port: 5000, strictPort: true },
  preview: { port: 5000, strictPort: true },
});
