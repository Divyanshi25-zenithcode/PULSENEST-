import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, isPreview }) => {
  // Use VITE_BASE_PATH when provided (e.g. GitHub Actions sets /<repo-name>/).
  // Use '/pulsenest/' for both production builds and `vite preview` so local preview
  // mirrors GitHub Pages under /pulsenest/ while `vite` dev stays at '/'.
  const base =
    process.env.VITE_BASE_PATH || (command === 'build' || isPreview ? '/pulsenest/' : '/');

  return {
    base,
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true,
        },
      },
    },
  };
});
