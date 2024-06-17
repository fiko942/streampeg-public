import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import VueDevTools from 'vite-plugin-vue-devtools'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
    VueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  transpileDependencies: true,
  css: {
    loaderOptions: {
      less: {
        lessOptions: {  // If you are using less-loader@5 please spread the lessOptions to options directly
          modifyVars: {
                     'primary-color': '#1DA57A',
                     'link-color': '#1DA57A',
                     'border-radius-base': '2px',
                   },
                   javascriptEnabled: true,
                 }
      },
      sass: {
        sassOptions: {
          module: {
            rules: [
              {
                test: /\.s[ac]ss$/i,
                use: [
                  // Creates `style` nodes from JS strings
                  "style-loader",
                  // Translates CSS into CommonJS
                  "css-loader",
                  // Compiles Sass to CSS
                  "sass-loader",
                ],
              },
            ],
          },
        },
      },
    },
  },
})
