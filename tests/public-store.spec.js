import { defineComponent, h } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QLayout, QPageContainer } from 'quasar'

const mocks = vi.hoisted(() => ({
  listPublic: vi.fn(),
  notifyError: vi.fn()
}))

vi.mock('@/composables/UseApi', () => ({
  default: () => ({
    listPublic: mocks.listPublic,
    brand: { name: 'Loja da Vila', paralax_url: '' }
  })
}))

vi.mock('@/composables/UseNotify', () => ({
  default: () => ({ notifyError: mocks.notifyError })
}))

vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { id: 'store-1' } })
}))

vi.mock('@/components/DialogProductDetails.vue', () => ({
  default: {
    name: 'DialogProductDetailsStub',
    props: ['show', 'product'],
    template: '<div data-testid="product-details" :data-visible="show" :data-product="product.name" />'
  }
}))

import PublicPage from '@/pages/product/Public.vue'

const StoreLayout = defineComponent({
  setup () {
    return () => h(QLayout, { view: 'hHh lpR fFf' }, {
      default: () => h(QPageContainer, null, {
        default: () => h(PublicPage)
      })
    })
  }
})

const sampleProducts = [
  { id: 'p-1', name: 'Café especial', price: 19.9, img_url: '', category_id: 'c-1' },
  { id: 'p-2', name: 'Caneca artesanal', price: 32, img_url: '', category_id: 'c-2' }
]

const mountPage = () => mount(StoreLayout)

describe('public product storefront', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.listPublic.mockImplementation(async (table) => (
      table === 'category' ? [{ id: 'c-1', name: 'Bebidas' }] : sampleProducts
    ))
    window.scrollTo = vi.fn()
  })

  it('loads the public catalog and opens the selected product details', async () => {
    const wrapper = mountPage()
    await flushPromises()

    expect(mocks.listPublic).toHaveBeenCalledWith('category', 'store-1')
    expect(mocks.listPublic).toHaveBeenCalledWith('product', 'store-1')
    expect(wrapper.text()).toContain('Loja da Vila')
    expect(wrapper.text()).toContain('Café especial')
    expect(wrapper.text()).toContain('Caneca artesanal')

    await wrapper.get('[aria-label="Ver detalhes de Café especial"]').trigger('click')
    const details = wrapper.get('[data-testid="product-details"]')
    expect(details.attributes('data-visible')).toBe('true')
    expect(details.attributes('data-product')).toBe('Café especial')
    wrapper.unmount()
  })

  it('requests products again when a category is selected', async () => {
    const wrapper = mountPage()
    await flushPromises()

    wrapper.findComponent({ name: 'QSelect' }).vm.$emit('update:modelValue', 'c-1')
    await flushPromises()

    expect(mocks.listPublic).toHaveBeenCalledWith('product', 'store-1', 'category_id', 'c-1')
    wrapper.unmount()
  })

  it('shows a retryable error state when the catalog request fails', async () => {
    mocks.listPublic.mockImplementation(async (table) => {
      if (table === 'product') throw new Error('Falha ao carregar')
      return []
    })
    const wrapper = mountPage()
    await flushPromises()

    expect(wrapper.text()).toContain('Falha ao carregar')
    expect(wrapper.get('[role="alert"]').exists()).toBe(true)
    expect(mocks.notifyError).toHaveBeenCalledWith('Falha ao carregar')
    wrapper.unmount()
  })
})
