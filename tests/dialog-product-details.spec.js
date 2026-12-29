import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  openURL: vi.fn()
}))

vi.mock('quasar', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    openURL: mocks.openURL
  }
})

vi.mock('@/composables/UseApi', () => ({
  default: () => ({
    brand: {
      phone: '(11) 98765-4321',
      value: { phone: '(11) 98765-4321' }
    }
  })
}))

import DialogProductDetails from '@/components/DialogProductDetails.vue'

describe('product detail WhatsApp link', () => {
  it('sends the original product message without links', async () => {
    const wrapper = mount(DialogProductDetails, {
      props: {
        show: true,
        product: {
          id: 'product-1',
          name: 'Café especial',
          price: 19.9,
          img_url: 'https://storage.example/product-image.png'
        }
      },
      global: {
        stubs: {
          QDialog: { template: '<div><slot /></div>' }
        }
      }
    })

    await wrapper.get('.product-detail-buy').trigger('click')

    const whatsappUrl = new URL(mocks.openURL.mock.calls[0][0])
    const message = whatsappUrl.searchParams.get('text')
    expect(whatsappUrl.searchParams.get('phone')).toBe('5511987654321')
    expect(message).toMatch(/^Olá! Tenho interesse neste produto: - Café especial - R\$\s19,90$/)
    expect(message).not.toContain('http')

    wrapper.unmount()
  })
})
