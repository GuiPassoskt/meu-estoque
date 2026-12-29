<template>
  <q-page class="login-page">
    <div class="login-shell">
      <section class="login-showcase" aria-labelledby="login-showcase-title">
        <div class="login-brand">
          <span class="login-brand-mark">
            <q-icon name="mdi-package-variant-closed" size="25px" />
          </span>
          <span class="login-brand-name">Quasar Estoque</span>
        </div>

        <div class="login-showcase-copy">
          <p class="login-eyebrow">GESTÃO DE ESTOQUE SEM COMPLICAÇÃO</p>
          <h1 id="login-showcase-title">Seu estoque,<br>sob controle.</h1>
          <p>Organize produtos e categorias em um só lugar e tenha mais clareza no dia a dia.</p>
        </div>

        <div class="login-visual" aria-hidden="true">
          <div class="login-visual-heading">
            <span>Visão geral</span>
            <q-icon name="mdi-dots-horizontal" size="20px" />
          </div>
          <div class="login-visual-row">
            <span class="login-visual-icon login-visual-icon--green">
              <q-icon name="mdi-package-variant-closed" size="19px" />
            </span>
            <span class="login-visual-label">Produtos</span>
            <q-icon name="mdi-arrow-top-right" class="login-visual-arrow" size="18px" />
          </div>
          <div class="login-visual-row">
            <span class="login-visual-icon login-visual-icon--mint">
              <q-icon name="mdi-tag-outline" size="19px" />
            </span>
            <span class="login-visual-label">Categorias</span>
            <q-icon name="mdi-arrow-top-right" class="login-visual-arrow" size="18px" />
          </div>
          <div class="login-visual-progress">
            <span />
          </div>
        </div>

        <p class="login-showcase-footer">
          <q-icon name="mdi-check-circle-outline" size="17px" />
          Tudo organizado para o seu dia a dia.
        </p>
      </section>

      <section class="login-main" aria-labelledby="login-title">
        <div class="login-card">
          <div class="login-card-badge">
            <q-icon name="mdi-shield-check-outline" size="16px" />
            Acesso seguro
          </div>

          <div class="login-card-heading">
            <h2 id="login-title">Boas-vindas de volta</h2>
            <p>Acesse sua conta para continuar.</p>
          </div>

          <q-form class="login-form" @submit.prevent="handleLogin">
            <q-input
              v-model="form.email"
              class="login-field"
              label="E-mail"
              type="email"
              autocomplete="email"
              lazy-rules
              :rules="[val => (val && val.length > 0) || 'Informe seu e-mail']"
            >
              <template #prepend>
                <q-icon name="mdi-email-outline" aria-hidden="true" />
              </template>
            </q-input>

            <q-input
              v-model="form.password"
              class="login-field"
              label="Senha"
              type="password"
              autocomplete="current-password"
              lazy-rules
              :rules="[val => (val && val.length > 0) || 'Informe sua senha']"
            >
              <template #prepend>
                <q-icon name="mdi-lock-outline" aria-hidden="true" />
              </template>
            </q-input>

            <q-btn
              class="login-submit"
              label="Entrar"
              color="primary"
              unelevated
              no-caps
              type="submit"
              icon-right="mdi-arrow-right"
            />
          </q-form>

          <div class="login-links">
            <span>Ainda não tem uma conta?</span>
            <q-btn
              label="Criar conta"
              color="primary"
              flat
              no-caps
              dense
              to="/register"
            />
          </div>

          <q-btn
            class="login-forgot"
            label="Esqueceu a senha?"
            color="grey-7"
            flat
            no-caps
            :to="{ name: 'forgot-password' }"
          />
        </div>
      </section>
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref, onMounted } from 'vue'
import useAuthUser from '@/composables/UseAuthUser'
import useNotify from '@/composables/UseNotify'
import { useRouter } from 'vue-router'

export default defineComponent({
  name: 'PageLogin',

  setup () {
    const router = useRouter()

    const { login, isLoggedIn } = useAuthUser()

    const { notifyError, notifySuccess } = useNotify()

    const form = ref({
      email: '',
      password: ''
    })

    onMounted(() => {
      if (isLoggedIn()) {
        router.push({ name: 'me' })
      }
    })

    const handleLogin = async () => {
      try {
        await login(form.value)
        notifySuccess('Acesso realizado com sucesso!')
        router.push({ name: 'me' })
      } catch (error) {
        notifyError(error.message)
      }
    }

    return {
      form,
      handleLogin
    }
  }
})
</script>
