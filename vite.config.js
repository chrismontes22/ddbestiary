import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  build: {
    target: 'es2020',
    // Enemy data is split per dungeon, so this only warns about real bloat
    chunkSizeWarningLimit: 400,
  },
});
