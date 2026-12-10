import { defineConfig } from 'vite';

export default defineConfig({
  base: "./",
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
