<template>
  <q-page class="login-page">
    <div class="login-shell">
      <section class="login-showcase" aria-labelledby="register-showcase-title">
        <div class="login-brand">
          <span class="login-brand-mark">
            <q-icon name="mdi-package-variant-closed" size="25px" />
          </span>
          <span class="login-brand-name">Quasar Estoque</span>
        </div>

        <div class="login-showcase-copy">
          <p class="login-eyebrow">COMECE COM MAIS ORGANIZAÇÃO</p>
          <h1 id="register-showcase-title">Um jeito mais simples<br>de cuidar do estoque.</h1>
          <p>Reúna produtos e categorias e tenha uma rotina mais organizada desde o primeiro acesso.</p>
        </div>

        <div class="login-visual" aria-hidden="true">
          <div class="login-visual-heading">
            <span>Tudo em seu lugar</span>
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
          Um começo simples para uma operação mais organizada.
        </p>
      </section>

      <section class="login-main" aria-labelledby="register-title">
        <div class="login-card register-card">
          <div class="login-card-badge">
            <q-icon name="mdi-account-plus-outline" size="16px" />
            Crie seu perfil
          </div>

          <div class="login-card-heading">
            <h2 id="register-title">Crie sua conta</h2>
            <p>Preencha seus dados para começar.</p>
          </div>

          <q-form class="login-form register-form" @submit.prevent="handleRegister">
            <q-input
              v-model="form.name"
              class="login-field"
              label="Nome"
              type="text"
              autocomplete="name"
              lazy-rules
              :rules="[val => (val && val.length > 0) || 'Informe seu nome']"
            >
              <template #prepend>
                <q-icon name="mdi-account-outline" aria-hidden="true" />
              </template>
            </q-input>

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
              autocomplete="new-password"
              lazy-rules
              :rules="[val => (val && val.length >= 6) || 'A senha deve ter pelo menos 6 caracteres']"
            >
              <template #prepend>
                <q-icon name="mdi-lock-outline" aria-hidden="true" />
              </template>
            </q-input>

            <q-btn
              class="login-submit register-submit"
              label="Criar conta"
              color="primary"
              unelevated
              no-caps
              type="submit"
              icon-right="mdi-arrow-right"
            />
          </q-form>

          <div class="login-links">
            <span>Já tem uma conta?</span>
            <q-btn
              label="Entrar"
              color="primary"
              flat
              no-caps
              dense
              :to="{ name: 'login' }"
            />
          </div>
        </div>
      </section>
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref } from 'vue'
import useAuthUser from '@/composables/UseAuthUser'
import useNotify from '@/composables/UseNotify'
import { useRouter } from 'vue-router'

export default defineComponent({
  name: 'PageRegister',

  setup () {
    const router = useRouter()
    const { register } = useAuthUser()
    const { notifyError, notifySuccess } = useNotify()

    const form = ref({
      name: '',
      email: '',
      password: ''
    })

    const handleRegister = async () => {
      try {
        await register(form.value)
        notifySuccess('Cadastro realizado. Confira seu e-mail para confirmar a conta.')
        router.push({
          name: 'email-confirmation',
          query: { email: form.value.email }
        })
      } catch (error) {
        notifyError(error.message)
      }
    }

    return {
      form,
      handleRegister
    }
  }
})
</script>
