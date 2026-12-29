<template>
  <q-btn
    round
    flat
    :icon="darkMode ? 'mdi-weather-sunny' : 'mdi-moon-waning-crescent'"
    :aria-label="darkMode ? 'Ativar modo claro' : 'Ativar modo escuro'"
    class="theme-toggle"
    @click="toggleTheme"
  >
    <q-tooltip>{{ darkMode ? 'Ativar modo claro' : 'Ativar modo escuro' }}</q-tooltip>
  </q-btn>
</template>

<script>
import { defineComponent, ref } from 'vue'
import { useQuasar } from 'quasar'

export default defineComponent({
  setup () {
    const $q = useQuasar()
    const darkMode = ref($q.dark.isActive)

    const toggleTheme = () => {
      darkMode.value = !darkMode.value
      $q.dark.set(darkMode.value)
      $q.localStorage.set('darkMode', darkMode.value)
    }

    return {
      darkMode,
      toggleTheme
    }
  }
})
</script>
