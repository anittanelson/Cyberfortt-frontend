import { fileURLToPath, URL } from 'node:url';

import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools'

import LegoVitePlugin from 'lego-css/src/loader/LegoSCSSVitePlugin.js';
import DefaultThemeParameters from "./theme.json" with { type: "json" };

export default defineConfig((command, mode) => {
  /* eslint-disable no-undef */
  const env = loadEnv(mode, process.cwd(), 'VUE_');
  const formattedVars = Object.assign({}, env);
  console.log("Environment Variables loaded with mode:", mode);
  console.log('Env Variables:', formattedVars);

  return {
    base:'/',
    plugins: [
      LegoVitePlugin(DefaultThemeParameters),
      vueDevTools(),
      vue(),
    ],

    css: {
      preprocessorOptions: {
        scss: false // Disable SCSS, as this is being done by Lego SCSS Converter Plugin.
      }
    },

    server: {
     proxy: {
    '/api': {
      target: 'https://cyberfortuat.xeoscript.com',
      changeOrigin: true,
      secure: true,
      // ❗ do not rewrite if backend expects `/api`
      // rewrite: path => path.replace(/^\/api/, '')
    },
        '/api': {
          target: 'https://cyberfortuat.xeoscript.com', // Replace with your backend URL
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
          // secure: true,
          // agent: new https.Agent({ /* options */ }) // If HTTPS, uncomment and configure agent
        }
      }
    },

    define: { APP_ENV: JSON.stringify(formattedVars) },

    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      }
    }
  };
});
