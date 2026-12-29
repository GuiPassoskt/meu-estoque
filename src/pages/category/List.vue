<template>
  <q-page class="dashboard-page">
    <div class="dashboard-shell">
      <section class="dashboard-welcome list-page-welcome">
        <div>
          <div class="dashboard-eyebrow">Gerenciamento do catálogo</div>
          <h1>Categorias</h1>
          <p>Organize seus produtos em grupos fáceis de encontrar.</p>
        </div>
        <div class="list-page-actions">
          <q-btn
            unelevated
            no-caps
            color="primary"
            icon="mdi-plus"
            label="Nova categoria"
            class="list-primary-action"
            :to="{ name: 'form-category' }"
          />
        </div>
      </section>

      <q-card flat class="admin-list-card">
        <div class="list-card-heading">
          <div class="list-card-heading-icon list-card-heading-icon--violet">
            <q-icon name="mdi-shape-plus-outline" size="22px" />
          </div>
          <div>
            <h2>Categorias cadastradas</h2>
            <p>Consulte, edite ou remova categorias do seu catálogo.</p>
          </div>
          <q-chip v-if="!loading" class="list-count-chip" dense>
            {{ categories.length }} {{ categories.length === 1 ? 'categoria' : 'categorias' }}
          </q-chip>
        </div>

      <q-table
        :rows="categories"
        :columns="columnsCategory"
        row-key="id"
        class="admin-data-table"
        :loading="loading"
        flat
        hide-pagination
      >
        <template v-slot:body-cell-actions="props">
          <q-td :props="props">
            <div class="table-row-actions">
              <q-btn icon="mdi-pencil-outline" color="primary" flat round dense class="table-action-button table-action-button--edit" aria-label="Editar categoria" @click="handleEdit(props.row)">
                <q-tooltip>Editar categoria</q-tooltip>
            </q-btn>
              <q-btn icon="mdi-trash-can-outline" color="negative" flat round dense class="table-action-button table-action-button--delete" aria-label="Excluir categoria" @click="handleRemoveCategory(props.row)">
                <q-tooltip>Excluir categoria</q-tooltip>
            </q-btn>
            </div>
          </q-td>
        </template>
        <template #no-data>
          <div class="list-empty-state">
            <div class="list-empty-icon list-empty-icon--violet">
              <q-icon name="mdi-shape-outline" size="26px" />
            </div>
            <div class="text-weight-bold">Nenhuma categoria por aqui</div>
            <div class="text-caption text-grey-7">Crie uma categoria para organizar seus produtos.</div>
          </div>
        </template>
      </q-table>
      </q-card>
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref, onMounted } from 'vue'
import useApi from '@/composables/UseApi'
import useNotify from '@/composables/UseNotify'
import useAuthUser from '@/composables/UseAuthUser'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { columnsCategory } from './table'

export default defineComponent({
  name: 'PageCategoryList',
  setup () {
    const categories = ref([])
    const loading = ref(true)
    const router = useRouter()
    const $q = useQuasar()
    const { user } = useAuthUser()
    const table = 'category'

    const { listPublic, remove } = useApi()
    const { notifyError, notifySuccess } = useNotify()

    const handleListCategories = async () => {
      try {
        loading.value = true
        categories.value = await listPublic(table, user.value.id)
        loading.value = false
      } catch (error) {
        notifyError(error.message)
      }
    }

    const handleEdit = (category) => {
      router.push({ name: 'form-category', params: { id: category.id } })
    }

    const handleRemoveCategory = async (category) => {
      try {
        $q.dialog({
          title: 'Confirmar exclusão',
          message: `Deseja realmente excluir a categoria "${category.name}"?`,
          cancel: true,
          persistent: true
        }).onOk(async () => {
          await remove(table, category.id)
          notifySuccess('Categoria excluída com sucesso.')
          handleListCategories()
        })
      } catch (error) {
        notifyError(error.message)
      }
    }

    onMounted(() => {
      handleListCategories()
    })

    return {
      columnsCategory,
      categories,
      loading,
      handleEdit,
      handleRemoveCategory
    }
  }
})
</script>
