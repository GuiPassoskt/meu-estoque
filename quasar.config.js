import { defineConfig } from '#q-app'

export default defineConfig(() => ({
  boot: [
    'theme',
    'supabase',
    'axios'
  ],

  css: [
    'app.css'
  ],

  extras: [
    'roboto-font',
    'material-icons',
    'mdi-v7'
  ],

  build: {
    vueRouterMode: 'history',
    target: {
      node: 'node24'
    },
    defineEnv: {
      SUPABASE_URL: 'https://erhyrofyjbwaylvqsmhq.supabase.co',
      SUPABASE_KEY: 'sb_publishable_DJi7msh13X7rppgsWBVYJw_TAJJ9WGv'
    }
  },

  devServer: {
    port: 8080,
    open: true
  },

  framework: {
    lang: 'pt-BR',
    config: {
      brand: {
        primary: '#2c9c6a',
        secondary: '#26A69A',
        accent: '#9C27B0',
        dark: '#1d1d1d',
        positive: '#21BA45',
        negative: '#C10015',
        info: '#31CCEC',
        warning: '#F2C037'
      }
    },
    plugins: [
      'Dialog',
      'Notify',
      'Loading',
      'LocalStorage'
    ]
  },

  animations: 'all',

  pwa: {
    workboxMode: 'GenerateSW',
    extendPWAGenerateSWOptions (workboxOptions) {
      workboxOptions.skipWaiting = true
      workboxOptions.clientsClaim = true
    }
  },

  sourceFiles: {
    pwaRegisterServiceWorker: 'src-pwa/register-sw'
  }
}))
