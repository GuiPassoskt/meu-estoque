import { register } from 'register-service-worker'
import { Notify } from 'quasar'

register(import.meta.env.QUASAR_SERVICE_WORKER_FILE, {
  ready () {},
  registered () {},
  cached () {},
  updatefound () {},
  updated () {
    Notify.create({
      message: 'Nova atualização disponível',
      icon: 'mdi-cloud-download-outline',
      closeBtn: 'Atualizar',
      timeout: 10000,
      onDismiss () {
        window.location.reload()
      }
    })
  },
  offline () {},
  error () {}
})
