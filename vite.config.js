import { defineConfig } from 'vite';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({

  base: '/PETPAWN/',

  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main:    resolve(__dirname, 'index.html'),
        login:   resolve(__dirname, 'pages/login.html'),
        inicio:  resolve(__dirname, 'pages/inicio.html'),
        pets:    resolve(__dirname, 'pages/pets.html'),
        vacinas: resolve(__dirname, 'pages/vacinas.html'),
        racas:   resolve(__dirname, 'pages/racas.html'),
      },
    },
  },
});
