import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: "./",
  plugins: [react()],
  // Usa siempre el React de este proyecto, aunque haya otro node_modules en una carpeta superior.
  resolve: { dedupe: ['react', 'react-dom'] },
  build: {
    minify: false,
    cssMinify: false,
    modulePreload: { polyfill: false },
    rolldownOptions: {
      output: {
        entryFileNames: 'assets/app.js',
        assetFileNames: (archivo) => {
          if (archivo.names.some((nombre) => nombre.endsWith('.css'))) {
            return 'assets/estilos.css';
          }
          return 'assets/[name][extname]';
        },
      },
    },
  },
});
