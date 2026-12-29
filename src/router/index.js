import { defineRouter } from '#q-app'
import { createRouter, createMemoryHistory, createWebHistory } from 'vue-router'
import routes from './routes'
import useAuthUser from '@/composables/UseAuthUser'

/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default defineRouter(function () {
  const history = import.meta.env.QUASAR_SSR_MODE
    ? createMemoryHistory()
    : createWebHistory(import.meta.env.BASE_URL)

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,

    history
  })

  Router.beforeEach((to) => {
    const { isLoggedIn } = useAuthUser()

    if (
      to.hash.includes('type=recovery') &&
      to.name !== 'reset-password'
    ) {
      const accessToken = to.hash.split('&')[0]
      const token = accessToken.replace('#access_token=', '')
      return { name: 'reset-password', query: { token } }
    }
    if (
      !isLoggedIn() &&
      to.meta.requiresAuth &&
      !Object.keys(to.query).includes('fromEmail')
    ) {
      return { name: 'login' }
    }
  })

  return Router
})
