<template>
  <q-card class="dashboard-stat-card" flat>
    <q-card-section class="dashboard-stat-content">
      <div :class="['dashboard-stat-icon', `dashboard-stat-icon--${tone}`]">
        <q-icon :name="icon" size="26px" />
      </div>
      <div class="dashboard-stat-copy">
        <div class="dashboard-stat-label">{{ label }}</div>
        <div v-if="load" class="dashboard-stat-loading">
          <q-skeleton type="text" width="72px" height="34px" />
        </div>
        <div v-else class="dashboard-stat-value">{{ count }}</div>
        <div class="dashboard-stat-description">{{ description }}</div>
      </div>
      <q-icon name="mdi-chevron-right" class="dashboard-stat-arrow" />
    </q-card-section>
  </q-card>
</template>

<script>
import useApi from '@/composables/UseApi'
import useAuthUser from '@/composables/UseAuthUser'
import { defineComponent, ref, onMounted } from 'vue'

export default defineComponent({
  name: 'CardDashboard',
  props: {
    table: {
      type: String,
      required: true
    },
    label: {
      type: String,
      required: true
    },
    icon: {
      type: String,
      required: false,
      default: 'mdi-database-outline'
    },
    description: {
      type: String,
      default: ''
    },
    tone: {
      type: String,
      default: 'green'
    }
  },
  setup (props) {
    const count = ref(0)
    const load = ref(true)
    const { user } = useAuthUser()
    const { fetchCount } = useApi()

    onMounted(async () => {
      if (!user.value?.id) {
        load.value = false
        return
      }
      try {
        const response = await fetchCount(props.table, user.value.id)
        count.value = response.count
      } finally {
        load.value = false
      }
    })
    return {
      count,
      load
    }
  }
})
</script>
