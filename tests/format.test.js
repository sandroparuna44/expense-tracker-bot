import { describe, expect, it } from 'vitest'
import { bar, formatMoney, formatSummary, toCsv } from '../src/format.js'

describe('format', () => {
  it('formats money with two decimals', () => {
    expect(formatMoney(3)).toBe('3.00 ₾')
    expect(formatMoney(12.5, '$')).toBe('12.50 $')
  })

  it('draws a proportional bar', () => {
    expect(bar(0.6)).toBe('██████░░░░')
    expect(bar(0)).toBe('░░░░░░░░░░')
  })

  it('builds a summary message', () => {
    const text = formatSummary(
      { total: 50, categories: [{ category: 'food', amount: 30, count: 2 }, { category: 'transport', amount: 20, count: 1 }] },
      'Today',
    )
    expect(text).toContain('📊 Today')
    expect(text).toContain('🍔 food')
    expect(text).toContain('30.00 ₾ (60%)')
    expect(text).toContain('Total: 50.00 ₾')
  })

  it('says when there is nothing to show', () => {
    expect(formatSummary({ total: 0, categories: [] }, 'Today')).toContain('No expenses yet')
  })

  it('escapes quotes and commas in CSV notes', () => {
    const csv = toCsv([
      { createdAt: new Date('2026-12-18T10:00:00Z'), amount: 4.5, category: 'food', note: 'tea, "green"' },
    ])
    expect(csv).toBe('date,amount,category,note\n2026-12-18T10:00:00.000Z,4.50,food,"tea, ""green"""')
  })
})
