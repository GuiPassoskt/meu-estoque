<template>
  <q-page class="dashboard-page">
    <div class="dashboard-shell">
      <section class="dashboard-welcome list-page-welcome">
        <div>
          <div class="dashboard-eyebrow">Gerenciamento do catálogo</div>
          <h1>Produtos</h1>
          <p>Gerencie seus itens e mantenha sua vitrine sempre atualizada.</p>
        </div>
        <div class="list-page-actions product-page-actions">
          <q-btn
            no-caps
            outline
            color="primary"
            icon="mdi-open-in-new"
            label="Ver vitrine"
            class="list-secondary-action"
            @click="handleGoToStore"
          />
          <q-btn
            no-caps
            outline
            color="primary"
            icon="mdi-link-variant"
            label="Copiar link"
            class="list-secondary-action"
            @click="handleCopyPublicUrl"
          />
          <q-btn
            unelevated
            no-caps
            color="primary"
            icon="mdi-plus"
            label="Novo produto"
            class="list-primary-action"
            :to="{ name: 'form-product' }"
          />
        </div>
      </section>

      <q-card flat class="admin-list-card">
        <div class="list-card-heading">
          <div class="list-card-heading-icon list-card-heading-icon--green">
            <q-icon name="mdi-package-variant-closed" size="22px" />
          </div>
          <div>
            <h2>Produtos cadastrados</h2>
            <p>Consulte os detalhes e atualize os itens da sua vitrine.</p>
          </div>
          <q-chip v-if="!loading" class="list-count-chip" dense>
            {{ products.length }} {{ products.length === 1 ? 'produto' : 'produtos' }}
          </q-chip>
        </div>

      <q-table
        :rows="products"
        :columns="columnsProduct"
        row-key="id"
        class="admin-data-table"
        :loading="loading"
        flat
        hide-pagination
      >
        <template v-slot:body-cell-img_url="props">
          <q-td :props="props">
            <q-avatar v-if="props.row.img_url" rounded size="44px" class="product-list-avatar">
              <img :src="props.row.img_url" :alt="`Imagem de ${props.row.name}`">
            </q-avatar>
            <q-avatar v-else rounded size="44px" color="grey-2" text-color="grey-6" icon="mdi-image-outline" />
          </q-td>
        </template>
        <template v-slot:body-cell-actions="props">
          <q-td :props="props">
            <div class="table-row-actions">
              <q-btn icon="mdi-pencil-outline" color="primary" flat round dense class="table-action-button table-action-button--edit" aria-label="Editar produto" @click="handleEdit(props.row)">
                <q-tooltip>Editar produto</q-tooltip>
            </q-btn>
              <q-btn icon="mdi-trash-can-outline" color="negative" flat round dense class="table-action-button table-action-button--delete" aria-label="Excluir produto" @click="handleRemoveProduct(props.row)">
                <q-tooltip>Excluir produto</q-tooltip>
            </q-btn>
            </div>
          </q-td>
        </template>
        <template #no-data>
          <div class="list-empty-state">
            <div class="list-empty-icon list-empty-icon--green">
              <q-icon name="mdi-package-variant-closed" size="26px" />
            </div>
            <div class="text-weight-bold">Nenhum produto cadastrado</div>
            <div class="text-caption text-grey-7">Adicione seu primeiro produto para começar sua vitrine.</div>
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
import useAuthUser from '@/composables/UseAuthUser'
import useNotify from '@/composables/UseNotify'
import { useRouter } from 'vue-router'
import { useQuasar, openURL, copyToClipboard } from 'quasar'
import { columnsProduct } from './table'

export default defineComponent({
  name: 'PageProductList',
  setup () {
    const products = ref([])
    const loading = ref(true)
    const router = useRouter()
    const table = 'product'
    const $q = useQuasar()

    const { listPublic, remove } = useApi()
    const { user } = useAuthUser()
    const { notifyError, notifySuccess } = useNotify()

    const handleListProducts = async () => {
      try {
        loading.value = true
        products.value = await listPublic(table, user.value.id)
        loading.value = false
      } catch (error) {
        notifyError(error.message)
      }
    }

    const handleEdit = (category) => {
      router.push({ name: 'form-product', params: { id: category.id } })
    }

    const handleRemoveProduct = async (category) => {
      try {
        $q.dialog({
          title: 'Confirmar exclusão',
          message: `Deseja realmente excluir o produto "${category.name}"?`,
          cancel: true,
          persistent: true
        }).onOk(async () => {
          await remove(table, category.id)
          notifySuccess('Produto excluído com sucesso.')
          handleListProducts()
        })
      } catch (error) {
        notifyError(error.message)
      }
    }

    const handleGoToStore = () => {
      const idUser = user.value.id
      const link = router.resolve({ name: 'product-public', params: { id: idUser } })
      // router.push({ name: 'product-public', params: { id: idUser } })
      openURL(window.origin + link.href)
    }

    const handleCopyPublicUrl = () => {
      const idUser = user.value.id
      const link = router.resolve({ name: 'product-public', params: { id: idUser } })
      const externalLink = window.origin + link.href
      copyToClipboard(externalLink)
        .then(() => {
          notifySuccess('Link da vitrine copiado com sucesso.')
        })
        .catch(() => {
          notifyError('Não foi possível copiar o link da vitrine.')
        })
    }

    onMounted(() => {
      handleListProducts()
    })

    return {
      columnsProduct,
      products,
      loading,
      handleEdit,
      handleRemoveProduct,
      handleGoToStore,
      handleCopyPublicUrl
    }
  }
})
</script>
