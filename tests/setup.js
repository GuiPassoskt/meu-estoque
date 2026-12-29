import { config } from '@vue/test-utils'
import { Quasar, Dialog, Loading, LocalStorage, Notify } from 'quasar'

globalThis.ResizeObserver = class {
  observe () {}
  unobserve () {}
  disconnect () {}
}

config.global.plugins = [[Quasar, {
  plugins: {
    Dialog,
    Loading,
    LocalStorage,
    Notify
  }
}]]
