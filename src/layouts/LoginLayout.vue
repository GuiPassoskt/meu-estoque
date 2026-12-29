<template>
  <q-layout view="lHh Lpr lFf" :class="{ 'storefront-layout': isPublicStore }">
    <q-header v-if="!isAuthLandingPage" elevated :class="{ 'storefront-header': isPublicStore }">
      <q-toolbar class="storefront-toolbar">
        <q-toolbar-title class="storefront-toolbar-title">
          <div v-if="isPublicStore" class="storefront-header-mark">
            <q-icon name="mdi-storefront-outline" size="21px" />
          </div>
          <span>{{ isPublicStore ? (brand.name || 'Vitrine da loja') : 'Quasar Estoque Supabase' }}</span>
        </q-toolbar-title>
        <q-chip v-if="isPublicStore" dense class="storefront-header-tag">
          <q-icon name="mdi-check-decagram-outline" size="15px" class="q-mr-xs" />
          Catálogo online
        </q-chip>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script>
import { defineComponent, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import useApi from '@/composables/UseApi'

export default defineComponent({
  name: 'LoginLayout',

  setup () {
    const route = useRoute()
    const { getBrand, brand } = useApi()
    const isPublicStore = computed(() => route.name === 'product-public')
    const isAuthLandingPage = computed(() => ['login', 'loginDefault', 'register', 'forgot-password'].includes(route.name))

    onMounted(() => {
      getBrand()
    })

    return {
      brand,
      isPublicStore,
      isAuthLandingPage
    }
  }
})
</script>
