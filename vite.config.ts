import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { serviceWorker } from './pwa/plugin.ts';

// Relative addresses: the same build works at / and under /zil-caldi/ (GitHub Pages).
export default defineConfig({ base: './', plugins: [react(), serviceWorker()] });
