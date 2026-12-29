<template>
  <q-layout view="lHh Lpr lFf" class="admin-layout">
    <q-header class="admin-header">
      <q-toolbar class="admin-toolbar">
        <q-btn
          flat
          dense
          round
          icon="mdi-menu"
          aria-label="Abrir menu"
          class="header-menu-button"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title class="header-title">
          <div class="header-brand-mark">
            <q-icon name="mdi-view-dashboard-outline" size="23px" />
          </div>
          <div>
            <div class="header-brand-name">{{ brand.name || 'Estoque' }}</div>
            <div class="header-page-name">{{ currentPageLabel }}</div>
          </div>
        </q-toolbar-title>

        <div class="header-actions">
          <dark-mode-toogle />
          <q-separator vertical inset class="header-separator" />
          <q-btn-dropdown
            flat
            no-caps
            dropdown-icon="mdi-chevron-down"
            class="profile-button"
          >
            <template #label>
              <q-avatar size="34px" color="green-1" text-color="primary">
                {{ userInitials }}
              </q-avatar>
              <div class="gt-xs q-ml-sm text-left">
                <div class="profile-name">{{ userName }}</div>
                <div class="profile-role">Administrador</div>
              </div>
            </template>
            <q-list separator class="profile-menu">
              <q-item clickable v-close-popup :to="{ name: 'me' }">
                <q-item-section avatar>
                  <q-icon name="mdi-account-circle-outline" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Minha conta</q-item-label>
                </q-item-section>
              </q-item>
            <q-item clickable v-close-popup @click="handleLogout">
                <q-item-section avatar>
                  <q-icon name="mdi-logout-variant" color="negative" />
                </q-item-section>
              <q-item-section>
                  <q-item-label class="text-negative">Sair</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
          </q-btn-dropdown>
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      :width="254"
      class="admin-drawer"
    >
      <div class="drawer-brand">
        <div class="drawer-logo">
          <q-icon name="mdi-view-grid-outline" size="28px" />
        </div>
        <div>
          <div class="drawer-brand-name">{{ brand.name || 'Estoque' }}</div>
          <div class="drawer-brand-caption">Painel administrativo</div>
        </div>
      </div>

      <div class="drawer-section-label">Gerenciamento</div>
      <q-list class="drawer-menu">
        <EssentialLink
          v-for="link in essentialLinks"
          :key="link.title"
          v-bind="link"
        />
      </q-list>

      <div class="drawer-footer">
        <div class="drawer-footer-icon">
          <q-icon name="mdi-cloud-check-outline" size="21px" />
        </div>
        <div>
          <div class="drawer-footer-title">Sistema ativo</div>
          <div class="drawer-footer-status">
            <span /> Operacional
          </div>
        </div>
      </div>
    </q-drawer>

    <q-page-container>
      <router-view v-slot="{ Component }">
        <transition
          appear
          enter-active-class="animated fadeInUp"
          leave-active-class="animated fadeOutDown"
        >
          <component :is="Component" />
        </transition>
      </router-view>
    </q-page-container>
  </q-layout>
</template>

<script>
import EssentialLink from '@/components/EssentialLink.vue'
import DarkModeToogle from '@/components/DarkModeToggle.vue'

const linksList = [
  {
    title: 'Visão geral',
    caption: '',
    icon: 'mdi-home-outline',
    routeName: 'me'
  },
  {
    title: 'Categorias',
    caption: '',
    icon: 'mdi-shape-plus-outline',
    routeName: 'category'
  },
  {
    title: 'Produtos',
    caption: '',
    icon: 'mdi-package-variant-closed',
    routeName: 'product'
  },
  {
    title: 'Configurações',
    caption: '',
    icon: 'mdi-cog-outline',
    routeName: 'form-config'
  }
]

import { defineComponent, ref, onMounted, computed } from 'vue'
import useAuthUser from '@/composables/UseAuthUser'
import useApi from '@/composables/UseApi'
import { useRouter, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'

export default defineComponent({
  name: 'MainLayout',

  components: {
    EssentialLink,
    DarkModeToogle
  },

  setup () {
    const leftDrawerOpen = ref(false)

    const $q = useQuasar()
    const router = useRouter()
    const route = useRoute()
    const { logout, user } = useAuthUser()
    const { getBrand, brand } = useApi()

    const userName = computed(() => {
      return user.value?.user_metadata?.name || user.value?.email?.split('@')[0] || 'Usuário'
    })

    const userInitials = computed(() => {
      return userName.value
        .split(/[\s._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0])
        .join('')
        .toUpperCase() || 'U'
    })

    const currentPageLabel = computed(() => {
      const labels = {
        me: 'Visão geral',
        category: 'Categorias',
        'form-category': 'Categoria',
        product: 'Produtos',
        'form-product': 'Produto',
        'form-config': 'Configurações'
      }
      return labels[route.name] || 'Painel'
    })

    onMounted(() => {
      getBrand()
    })

    const handleLogout = async () => {
      $q.dialog({
        title: 'Sair da conta',
        message: 'Tem certeza de que deseja sair?',
        cancel: true,
        persistent: true
      }).onOk(async () => {
        await logout()
        router.replace({ name: 'login' })
      })
    }

    return {
      essentialLinks: linksList,
      leftDrawerOpen,
      brand,
      userName,
      userInitials,
      currentPageLabel,
      toggleLeftDrawer () {
        leftDrawerOpen.value = !leftDrawerOpen.value
      },
      handleLogout
    }
  }
})
</script>
