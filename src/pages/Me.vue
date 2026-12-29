<template>
  <q-page class="dashboard-page">
    <div class="dashboard-shell">
      <section class="dashboard-welcome">
        <div>
          <div class="dashboard-eyebrow">Painel administrativo</div>
          <h1>Olá, {{ userName }}</h1>
          <p>Acompanhe os principais dados do seu catálogo.</p>
        </div>
        <div class="dashboard-actions">
          <q-btn
            unelevated
            no-caps
            color="primary"
            icon="mdi-plus-circle-outline"
            label="Novo produto"
            :to="{ name: 'form-product' }"
          />
        </div>
      </section>

      <section class="dashboard-grid" aria-label="Resumo do estoque">
        <card-dashboard
          table="category"
          label="Categorias"
          description="Grupos do catálogo"
          icon="mdi-shape-plus-outline"
          tone="violet"
        />
        <card-dashboard
          table="product"
          label="Produtos"
          description="Itens cadastrados"
          icon="mdi-package-variant-closed"
          tone="green"
        />
      </section>
    </div>
  </q-page>
</template>

<script>
import { defineComponent, defineAsyncComponent, computed } from 'vue'
import useAuthUser from '@/composables/UseAuthUser'

export default defineComponent({
  name: 'PageMe',
  components: {
    CardDashboard: defineAsyncComponent(() => import('@/components/CardDashbaord.vue'))
  },
  setup () {
    const { user } = useAuthUser()

    return {
      user,
      userName: computed(() => {
        return user.value?.user_metadata?.name || user.value?.email?.split('@')[0] || 'Administrador'
      })
    }
  }
})
</script>
