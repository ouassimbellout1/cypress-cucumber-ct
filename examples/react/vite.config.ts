import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: { entry: 'src/Button.ts', formats: ['es'], fileName: 'button' },
    rolldownOptions: { external: ['react'] },
  },
});
