import { defineBoot } from '#q-app'
import { LocalStorage } from 'quasar'

export default defineBoot(({ app }) => {
  const savedTheme = LocalStorage.getItem('darkMode')
  if (savedTheme !== null) {
    app.config.globalProperties.$q.dark.set(savedTheme === true || savedTheme === 'true')
  }
})
