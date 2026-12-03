import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// User site (Tristan-P3.github.io) is served from the domain root, so base stays '/'.
export default defineConfig({
	plugins: [react()],
	server: { open: true },
});
