import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// The single .env is at the root of the repository.
const envDir = '../../';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDir, '');
  // Without it every request would go to the address of the app itself, and fail far from the cause.
  if (!env.VITE_API_URL) throw new Error('VITE_API_URL ausente: copie .env.example para .env');

  return {
    envDir,
    plugins: [
      // Before React: it generates src/routeTree.gen.ts from the files of src/routes.
      tanstackRouter({ target: 'react', addExtensions: true, quoteStyle: 'single', semicolons: true }),
      react(),
      tailwindcss(),
    ],
    // The API only authorizes this origin, so a taken port is an error, never a reason to use the next one.
    server: { port: Number(env.WEB_PORT ?? 15273), strictPort: true },
  };
});
