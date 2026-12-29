import { describe, expect, it } from 'vitest'
import { formatCurrency } from '@/utils/format'

describe('formatCurrency', () => {
  it('formats values as Brazilian reais', () => {
    expect(formatCurrency(1234.5)).toBe(
      new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(1234.5)
    )
  })

  it('formats zero without losing decimal precision', () => {
    expect(formatCurrency(0)).toBe(
      new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(0)
    )
  })
})
