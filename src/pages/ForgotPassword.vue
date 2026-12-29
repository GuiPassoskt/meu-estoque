<template>
  <q-page class="login-page">
    <div class="login-shell">
      <section class="login-showcase" aria-labelledby="forgot-showcase-title">
        <div class="login-brand">
          <span class="login-brand-mark">
            <q-icon name="mdi-package-variant-closed" size="25px" />
          </span>
          <span class="login-brand-name">Quasar Estoque</span>
        </div>

        <div class="login-showcase-copy">
          <p class="login-eyebrow">RECUPERE O ACESSO À SUA CONTA</p>
          <h1 id="forgot-showcase-title">Volte a cuidar<br>do seu estoque.</h1>
          <p>Vamos ajudar você a recuperar o acesso e continuar organizando seus produtos.</p>
        </div>

        <div class="login-visual" aria-hidden="true">
          <div class="login-visual-heading">
            <span>Recuperação de acesso</span>
            <q-icon name="mdi-dots-horizontal" size="20px" />
          </div>
          <div class="login-visual-row">
            <span class="login-visual-icon login-visual-icon--green">
              <q-icon name="mdi-email-check-outline" size="19px" />
            </span>
            <span class="login-visual-label">Verifique seu e-mail</span>
            <q-icon name="mdi-arrow-top-right" class="login-visual-arrow" size="18px" />
          </div>
          <div class="login-visual-row">
            <span class="login-visual-icon login-visual-icon--mint">
              <q-icon name="mdi-lock-reset" size="19px" />
            </span>
            <span class="login-visual-label">Crie uma nova senha</span>
            <q-icon name="mdi-arrow-top-right" class="login-visual-arrow" size="18px" />
          </div>
          <div class="login-visual-progress">
            <span />
          </div>
        </div>

        <p class="login-showcase-footer">
          <q-icon name="mdi-check-circle-outline" size="17px" />
          Um caminho seguro para voltar.
        </p>
      </section>

      <section class="login-main" aria-labelledby="forgot-title">
        <div class="login-card">
          <div class="login-card-badge">
            <q-icon name="mdi-lock-reset" size="16px" />
            Recuperação de acesso
          </div>

          <div class="login-card-heading">
            <h2 id="forgot-title">Redefina sua senha</h2>
            <p>Informe seu e-mail para receber o link de redefinição.</p>
          </div>

          <q-form class="login-form" @submit.prevent="handleForgotPassowrd">
            <q-input
              v-model="email"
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

            <q-btn
              class="login-submit"
              label="Enviar link de redefinição"
              color="primary"
              unelevated
              no-caps
              type="submit"
              icon-right="mdi-arrow-right"
            />
          </q-form>

          <div class="login-links">
            <q-btn
              label="Voltar para o acesso"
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

export default defineComponent({
  setup () {
    const { sendPasswordRestEmail } = useAuthUser()
    const { notifyError, notifySuccess } = useNotify()

    const email = ref('')

    const handleForgotPassowrd = async () => {
      try {
        await sendPasswordRestEmail(email.value)
        notifySuccess(`Enviamos um link de redefinição para: ${email.value}`)
      } catch (error) {
        notifyError(error.message)
      }
    }

    return {
      email,
      handleForgotPassowrd
    }
  }
})
</script>
