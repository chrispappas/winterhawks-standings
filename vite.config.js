import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Files in public/ (data.json, logo, icons, manifest) are copied to dist/ as-is.
// `npm run dev` serves them too, so /data.json works while developing.
export default defineConfig({
  plugins: [react()],
});
