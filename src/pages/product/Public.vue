<template>
  <q-page class="public-store-page" padding>
    <div class="store-shell">
      <header class="store-hero q-mb-lg">
        <q-img
          v-if="brand.paralax_url"
          :src="brand.paralax_url"
          class="store-hero-image"
          aria-hidden="true"
        />
        <div class="store-hero-overlay" />
        <div class="store-hero-content">
          <q-chip
            dense
            icon="mdi-check-decagram-outline"
            class="store-eyebrow"
          >
            Loja online
          </q-chip>
          <h1 class="store-title">
            {{ brand.name || 'Encontre algo especial' }}
          </h1>
          <p class="store-description">
            Descubra produtos selecionados especialmente para você.
          </p>
          <a
            v-if="brand.phone"
            class="store-contact-link"
            :href="`tel:${brand.phone}`"
          >
            <q-icon name="mdi-phone-outline" size="18px" />
            Fale com a loja
            <q-icon name="mdi-arrow-up-right" size="16px" />
          </a>
        </div>
        <div class="store-hero-decoration" aria-hidden="true" />
      </header>

      <section class="store-catalog" aria-labelledby="catalog-title">
        <div class="catalog-heading q-mb-md">
          <div>
            <div class="catalog-eyebrow">
              <span class="catalog-eyebrow-dot" />
              Catálogo da loja
            </div>
            <h2 id="catalog-title" class="catalog-title q-mt-none q-mb-xs">
              Escolha o seu próximo favorito
            </h2>
            <p class="text-body2 text-grey-7 q-ma-none">
              Explore os produtos e encontre o que combina com você.
            </p>
          </div>
          <q-chip
            v-if="!loading && !errorMessage && products.length"
            color="primary"
            text-color="white"
            icon="mdi-package-variant"
            class="product-count"
          >
            {{ filteredProductsCount }} {{ filteredProductsCount === 1 ? 'produto' : 'produtos' }}
          </q-chip>
        </div>

        <div class="row q-col-gutter-md q-mb-lg catalog-filters">
          <div class="col-12 col-md-5">
            <q-select
              v-model="categoryId"
              :options="optionsCategories"
              label="Filtrar por categoria"
              option-label="name"
              option-value="id"
              map-options
              emit-value
              clearable
              outlined
              dense
              bg-color="white"
              aria-label="Filtrar produtos por categoria"
              @update:model-value="handleListProducts(route.params.id)"
            >
              <template #prepend>
                <q-icon name="mdi-shape-outline" color="primary" />
              </template>
            </q-select>
          </div>
          <div class="col-12 col-md-7">
            <q-input
              v-model="filter"
              outlined
              dense
              debounce="300"
              clearable
              bg-color="white"
              label="Buscar produtos"
              aria-label="Buscar produtos na vitrine"
            >
              <template #prepend>
                <q-icon name="mdi-magnify" color="primary" />
              </template>
            </q-input>
          </div>
        </div>

        <div
          v-if="loading"
          class="row q-col-gutter-md"
          aria-busy="true"
          aria-label="Carregando produtos"
        >
          <div v-for="index in 8" :key="index" class="col-12 col-sm-6 col-md-4 col-lg-3">
            <q-card flat bordered class="product-skeleton">
              <q-skeleton height="180px" />
              <q-card-section>
                <q-skeleton type="text" width="75%" />
                <q-skeleton type="text" width="40%" class="q-mt-sm" />
              </q-card-section>
            </q-card>
          </div>
        </div>

        <q-banner
          v-else-if="errorMessage"
          rounded
          class="store-message bg-red-1 text-negative"
          role="alert"
        >
          <template #avatar>
            <q-icon name="mdi-alert-circle-outline" />
          </template>
          <div class="text-weight-medium">{{ errorMessage }}</div>
          <template #action>
            <q-btn
              flat
              color="negative"
              label="Tentar novamente"
              @click="handleListProducts(route.params.id)"
            />
          </template>
        </q-banner>

        <section
          v-else-if="products.length === 0"
          class="store-empty text-center q-pa-xl"
          aria-live="polite"
        >
          <q-icon name="mdi-package-variant-closed" size="48px" color="grey-6" />
          <h3 class="text-h6 q-mt-md q-mb-sm">Ainda não há produtos nesta vitrine</h3>
          <p class="text-body2 text-grey-7 q-ma-none">
            Volte em breve para conferir as novidades.
          </p>
        </section>

        <q-table
          v-else
          ref="tableRef"
          :rows="products"
          :columns="columnsProduct"
          v-model:pagination="initialPagination"
          row-key="id"
          :filter="filter"
          grid
          hide-pagination
          class="product-table"
          aria-label="Produtos disponíveis"
        >
          <template #item="props">
            <div class="q-pa-sm col-12 col-sm-6 col-md-4 col-lg-3" :key="props.row.id">
              <q-card
                flat
                bordered
                class="product-card full-height cursor-pointer"
                role="button"
                tabindex="0"
                :aria-label="`Ver detalhes de ${props.row.name}`"
                @click="handleShowDetails(props.row)"
                @keydown.enter.prevent="handleShowDetails(props.row)"
                @keydown.space.prevent="handleShowDetails(props.row)"
              >
                <q-img
                  :src="props.row.img_url"
                  :alt="`Imagem de ${props.row.name}`"
                  :ratio="1.25"
                  fit="contain"
                  class="product-image"
                >
                  <template #error>
                    <div class="full-width full-height flex flex-center bg-grey-2 text-grey-6">
                      <q-icon name="mdi-image-off-outline" size="36px" />
                    </div>
                  </template>
                </q-img>
                <q-card-section class="product-card-content">
                  <div class="product-name ellipsis-2-lines">
                    {{ props.row.name }}
                  </div>
                  <div class="product-price">
                    {{ formatCurrency(props.row.price) }}
                  </div>
                  <div class="product-details-hint">
                    Ver detalhes
                    <q-icon name="mdi-arrow-right" size="16px" />
                  </div>
                </q-card-section>
              </q-card>
            </div>

          </template>

          <template #no-data>
            <div class="full-width row flex-center q-pa-xl text-center" aria-live="polite">
              <div>
                <q-icon name="mdi-magnify" size="40px" color="grey-6" />
                <div class="text-h6 q-mt-sm">Nenhum produto encontrado</div>
                <div class="text-body2 text-grey-7">
                  Tente outro termo de busca ou selecione uma categoria diferente.
                </div>
              </div>
            </div>
          </template>
          <template #no-results>
            <div class="full-width row flex-center q-pa-xl text-center" aria-live="polite">
              <div>
                <q-icon name="mdi-magnify" size="40px" color="grey-6" />
                <div class="text-h6 q-mt-sm">Nenhum produto encontrado</div>
                <div class="text-body2 text-grey-7">
                  Tente outro termo de busca ou selecione uma categoria diferente.
                </div>
              </div>
            </div>
          </template>
        </q-table>

        <div
          v-if="!loading && !errorMessage && products.length && pagesNumber > 1"
          class="row justify-center q-mt-lg"
        >
          <q-pagination
            v-model="initialPagination.page"
            :max="pagesNumber"
            :max-pages="5"
            direction-links
            boundary-numbers
            color="primary"
            aria-label="Paginação dos produtos"
            @update:model-value="handleScrollToTop"
          />
        </div>
      </section>
    </div>

    <dialog-product-details
      :show="showDialogDetails"
      :product="productDetails"
      @hide-dialog="showDialogDetails = false"
    />
  </q-page>
</template>

<script>
import { defineComponent, ref, onMounted, computed, watch } from 'vue'
import useApi from '@/composables/UseApi'
import useNotify from '@/composables/UseNotify'
import { useRoute } from 'vue-router'
import { columnsProduct, initialPagination } from './table'
import { formatCurrency } from '@/utils/format'
import DialogProductDetails from '@/components/DialogProductDetails.vue'

export default defineComponent({
  name: 'PageProductPublic',
  components: {
    DialogProductDetails
  },
  setup () {
    const products = ref([])
    const loading = ref(true)
    const filter = ref('')
    const table = 'product'
    const tableRef = ref(null)
    const showDialogDetails = ref(false)
    const productDetails = ref({})
    const optionsCategories = ref([])
    const categoryId = ref('')
    const errorMessage = ref('')

    const { listPublic, brand } = useApi()
    const { notifyError } = useNotify()
    const route = useRoute()

    const handleListProducts = async (userId) => {
      if (!userId) {
        loading.value = false
        errorMessage.value = 'Não foi possível identificar esta vitrine.'
        return
      }

      try {
        loading.value = true
        errorMessage.value = ''
        products.value = categoryId.value
          ? await listPublic(table, userId, 'category_id', categoryId.value)
          : await listPublic(table, userId)
      } catch (error) {
        products.value = []
        errorMessage.value = error.message || 'Não foi possível carregar os produtos. Tente novamente.'
        notifyError(errorMessage.value)
      } finally {
        loading.value = false
      }
    }

    const handleShowDetails = (product) => {
      productDetails.value = product
      showDialogDetails.value = true
    }

    const handleListCategories = async (userId) => {
      try {
        optionsCategories.value = await listPublic('category', userId)
      } catch (error) {
        notifyError(error.message || 'Não foi possível carregar as categorias.')
      }
    }

    const handleScrollToTop = () => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const filteredProductsCount = computed(() => {
      if (tableRef.value && tableRef.value.filteredSortedRows) {
        return tableRef.value.filteredSortedRows.length
      }
      return products.value.length
    })

    const pagesNumber = computed(() => {
      const rowsPerPage = initialPagination.value.rowsPerPage
      return Math.max(1, Math.ceil(filteredProductsCount.value / rowsPerPage))
    })

    watch([categoryId, filter], () => {
      initialPagination.value.page = 1
    })

    onMounted(() => {
      if (route.params.id) {
        handleListCategories(route.params.id)
        handleListProducts(route.params.id)
      } else {
        loading.value = false
        errorMessage.value = 'Não foi possível identificar esta vitrine.'
      }
    })

    return {
      columnsProduct,
      products,
      loading,
      filter,
      formatCurrency,
      showDialogDetails,
      productDetails,
      handleShowDetails,
      handleListProducts,
      brand,
      optionsCategories,
      categoryId,
      route,
      initialPagination,
      handleScrollToTop,
      tableRef,
      errorMessage,
      filteredProductsCount,
      pagesNumber
    }
  }
})
</script>

<style scoped>
.public-store-page {
  min-height: 100vh;
  padding: clamp(18px, 3vw, 36px);
  background:
    radial-gradient(circle at 8% 0, rgba(44, 156, 106, 0.06), transparent 25rem),
    #f3f6f4;
}

.store-shell {
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
}

.store-hero {
  position: relative;
  overflow: hidden;
  min-height: 270px;
  display: flex;
  align-items: center;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 22px;
  padding: 40px clamp(24px, 6vw, 72px);
  color: #fff;
  background: linear-gradient(125deg, var(--q-primary), var(--q-secondary, #258b68));
  box-shadow: 0 18px 42px rgba(34, 88, 63, 0.18);
}

.store-hero-image,
.store-hero-overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.store-hero-image {
  opacity: 0.4;
}

.store-hero-image :deep(img) {
  object-position: center 45%;
}

.store-hero-overlay {
  background:
    linear-gradient(90deg, rgba(17, 69, 49, 0.88) 0%, rgba(24, 112, 76, 0.72) 58%, rgba(31, 121, 92, 0.26) 100%),
    linear-gradient(0deg, rgba(15, 53, 43, 0.2), transparent 65%);
}

.store-hero-decoration {
  position: absolute;
  right: 12%;
  bottom: -180px;
  width: 300px;
  height: 300px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 50%;
  box-shadow: 0 0 0 28px rgba(255, 255, 255, 0.04), 0 0 0 56px rgba(255, 255, 255, 0.035);
}

.store-hero-content {
  position: relative;
  z-index: 1;
  max-width: 680px;
}

.store-eyebrow {
  margin: 0 0 16px;
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.24);
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
  font-weight: 650;
}

.store-title {
  margin: 0;
  font-size: clamp(2rem, 5vw, 3.25rem);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.035em;
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.store-description {
  max-width: 520px;
  margin: 14px 0 0;
  color: rgba(255, 255, 255, 0.86);
  font-size: 1rem;
  line-height: 1.6;
}

.store-contact-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 20px;
  padding: 10px 15px;
  border: 1px solid rgba(255, 255, 255, 0.36);
  border-radius: 11px;
  color: #fff;
  background: rgba(255, 255, 255, 0.13);
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
  backdrop-filter: blur(8px);
  transition: background 160ms ease, transform 160ms ease;
}

.store-contact-link:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.22);
  transform: translateY(-1px);
}

.store-catalog {
  padding: clamp(18px, 3vw, 32px);
  border: 1px solid #e5ebe7;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 12px 34px rgba(32, 63, 47, 0.055);
}

.catalog-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}

.catalog-eyebrow {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 5px;
  color: var(--q-primary);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.catalog-eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--q-primary);
  box-shadow: 0 0 0 3px rgba(44, 156, 106, 0.12);
}

.catalog-title {
  color: #26352d;
  font-size: clamp(1.4rem, 3vw, 1.85rem);
  font-weight: 750;
  letter-spacing: -0.025em;
}

.product-count {
  flex: 0 0 auto;
  padding: 0 12px;
  border: 1px solid rgba(44, 156, 106, 0.12);
  border-radius: 999px;
  font-weight: 700;
  box-shadow: 0 5px 13px rgba(44, 156, 106, 0.13);
}

.catalog-filters .q-field__control {
  min-height: 48px;
  border-radius: 11px;
  background: #fff;
}

.catalog-filters .q-field--outlined .q-field__control:before {
  border-color: #e0e8e3;
}

.product-table {
  background: transparent;
  box-shadow: none;
}

.product-card {
  overflow: hidden;
  border-color: #e5ebe7;
  border-radius: 17px;
  background: #fff;
  transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
}

.product-card:hover,
.product-card:focus-visible {
  transform: translateY(-4px);
  border-color: var(--q-primary);
  box-shadow: 0 15px 32px rgba(34, 80, 57, 0.14);
  outline: none;
}

.product-image {
  background: linear-gradient(145deg, #f8faf9, #eef3f0);
}

.product-card-content {
  padding: 18px;
}

.product-name {
  min-height: 48px;
  color: #25342c;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.5;
}

.product-price {
  margin-top: 8px;
  color: var(--q-primary);
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.product-details-hint {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #edf1ee;
  color: #748179;
  font-size: 0.85rem;
  font-weight: 600;
}

.product-skeleton {
  overflow: hidden;
  border-color: #e5ebe7;
  border-radius: 17px;
}

.store-empty,
.store-message {
  border-radius: 14px;
}

.store-empty {
  border: 1px dashed #d6e2da;
  background: #f8fbf9;
}

.body--dark .public-store-page {
  color: #edf5f0;
  background: #111815;
}

.body--dark .store-catalog {
  border-color: #2b3932;
  background: #19221e;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
}

.body--dark .catalog-title,
.body--dark .product-name {
  color: #edf5f0;
}

.body--dark .catalog-filters .q-field__control {
  background: #202b25;
}

.body--dark .catalog-filters .q-field--outlined .q-field__control:before {
  border-color: #3a4b41;
}

.body--dark .store-catalog .text-grey-7,
.body--dark .product-details-hint {
  color: #9aada2 !important;
}

.body--dark .store-catalog .bg-white {
  color: #edf5f0 !important;
  background: #202b25 !important;
}

.body--dark .product-card,
.body--dark .product-skeleton {
  border-color: #2b3932;
  background: #1d2923;
}

.body--dark .product-image {
  background: linear-gradient(145deg, #202b25, #18211c);
}

.body--dark .product-details-hint {
  border-color: #303936;
}

.body--dark .product-card:hover,
.body--dark .product-card:focus-visible {
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.32);
}

.body--dark .store-empty {
  border-color: #3a4b41;
  background: #202b25;
}

@media (max-width: 599px) {
  .public-store-page {
    padding: 14px 12px 22px;
  }

  .store-hero {
    min-height: 220px;
    border-radius: 17px;
    padding: 26px 22px;
  }

  .catalog-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .product-count {
    margin: 0;
  }

  .store-catalog {
    border-radius: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .product-card {
    transition: none;
  }

  .product-card:hover,
  .product-card:focus-visible {
    transform: none;
  }
}
</style>
