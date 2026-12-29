<template>
  <q-page class="dashboard-page">
    <div class="dashboard-shell config-shell">
      <section class="dashboard-welcome config-welcome">
        <div>
          <div class="dashboard-eyebrow">Personalização</div>
          <h1>Configurações da loja</h1>
          <p>Defina como sua marca aparece na vitrine pública.</p>
        </div>
        <div class="config-preview-badge">
          <q-icon name="mdi-eye-outline" size="18px" />
          <span>Vitrine pública</span>
        </div>
      </section>

      <q-form class="config-form" @submit.prevent="handleSubmit">
        <q-card flat class="config-card">
          <q-card-section class="config-section-heading">
            <div class="config-section-icon config-section-icon--green">
              <q-icon name="mdi-storefront-outline" size="22px" />
            </div>
            <div>
              <h2>Informações da loja</h2>
              <p>Os dados que seus clientes verão na vitrine.</p>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-section class="config-fields">
            <div class="row q-col-gutter-lg">
              <div class="col-12 col-md-6">
                <q-input
                  v-model="form.name"
                  outlined
                  label="Nome da loja"
                  placeholder="Ex.: Minha Loja"
                  :rules="[val => (val && val.length > 0) || 'O nome da loja é obrigatório']"
                >
                  <template #prepend>
                    <q-icon name="mdi-store-outline" color="primary" />
                  </template>
                </q-input>
              </div>

              <div class="col-12 col-md-6">
                <q-input
                  v-model="form.phone"
                  outlined
                  label="Telefone para contato"
                  placeholder="(00) 00000-0000"
                  mask="(##) #####-####"
                  unmasked-value
                >
                  <template #prepend>
                    <q-icon name="mdi-phone-outline" color="primary" />
                  </template>
                </q-input>
              </div>

              <div class="col-12">
                <q-input
                  v-model="paralax"
                  outlined
                  stack-label
                  type="file"
                  accept="image/*"
                  label="Imagem de destaque"
                  hint="Escolha uma imagem para o banner da sua vitrine."
                  class="config-file-input"
                >
                  <template #prepend>
                    <q-icon name="mdi-image-plus-outline" color="primary" />
                  </template>
                </q-input>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card flat class="config-card">
          <q-card-section class="config-section-heading">
            <div class="config-section-icon config-section-icon--violet">
              <q-icon name="mdi-palette-outline" size="22px" />
            </div>
            <div>
              <h2>Identidade visual</h2>
              <p>Escolha as cores que representam sua marca.</p>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-section>
            <div class="config-color-grid">
              <div class="config-color-card">
                <div class="config-color-heading">
                  <div>
                    <div class="config-color-title">Cor principal</div>
                    <div class="config-color-caption">Botões e destaques</div>
                  </div>
                  <div
                    class="config-color-swatch"
                    :style="{ backgroundColor: form.primary || '#2c9c6a' }"
                    :aria-label="`Cor principal ${form.primary || '#2c9c6a'}`"
                  />
                </div>
                <q-color
                  v-model="form.primary"
                  class="config-color-picker"
                  aria-label="Selecionar cor principal"
                />
              </div>

              <div class="config-color-card">
                <div class="config-color-heading">
                  <div>
                    <div class="config-color-title">Cor secundária</div>
                    <div class="config-color-caption">Elementos de apoio</div>
                  </div>
                  <div
                    class="config-color-swatch"
                    :style="{ backgroundColor: form.secondary || '#26a69a' }"
                    :aria-label="`Cor secundária ${form.secondary || '#26a69a'}`"
                  />
                </div>
                <q-color
                  v-model="form.secondary"
                  class="config-color-picker"
                  aria-label="Selecionar cor secundária"
                />
              </div>
            </div>
          </q-card-section>
        </q-card>

        <div class="config-form-actions">
          <q-btn
            no-caps
            outline
            color="primary"
            icon="mdi-arrow-left"
            label="Cancelar"
            :to="{ name: 'category' }"
          />
          <q-btn
            unelevated
            no-caps
            color="primary"
            icon="mdi-content-save-outline"
            label="Salvar configurações"
            type="submit"
            class="list-primary-action"
          />
        </div>
      </q-form>
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import useApi from '@/composables/UseApi'
import useNotify from '@/composables/UseNotify'
import useBrand from '@/composables/UseBrand'
import userAuthUser from '@/composables/UseAuthUser'

export default defineComponent({
  name: 'PageFormConfig',
  setup () {
    const table = 'config'
    const router = useRouter()
    const { post, listPublic, update, uploadImg } = useApi()
    const { notifyError, notifySuccess } = useNotify()
    const { setBrand } = useBrand()
    const { user } = userAuthUser()

    let config = {}
    const paralax = ref([])
    const form = ref({
      name: '',
      phone: '',
      primary: '',
      secondary: '',
      paralax_url: ''
    })

    onMounted(() => {
      handleGetConfig()
    })

    const handleSubmit = async () => {
      try {
        if (paralax.value.length > 0) {
          const paralaxUrl = await uploadImg(paralax.value[0], 'paralax')
          form.value.paralax_url = paralaxUrl
        }
        if (form.value.id) {
          await update(table, form.value)
          notifySuccess('Configurações da loja atualizadas com sucesso.')
        } else {
          await post(table, form.value)
          notifySuccess('Configurações da loja salvas com sucesso.')
        }
        setBrand(form.value.primary, form.value.secondary)
        router.push({ name: 'me' })
      } catch (error) {
        notifyError(error.message)
      }
    }

    const handleGetConfig = async () => {
      try {
        config = await listPublic(table, user.value.id)
        if (config.length > 0) {
          form.value = config[0]
        }
      } catch (error) {
        notifyError(error.message)
      }
    }

    return {
      handleSubmit,
      form,
      paralax
    }
  }
})
</script>
