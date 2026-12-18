import { describe, expect, it } from 'vitest'
import { parseExpense } from '../src/parse.js'

describe('parseExpense', () => {
  it('reads the amount, category and note', () => {
    expect(parseExpense('12.50 coffee with Nika')).toEqual({ amount: 12.5, category: 'food', note: 'coffee with Nika' })
  })

  it('accepts a comma as the decimal point', () => {
    expect(parseExpense('7,5 bus').amount).toBe(7.5)
  })

  it('finds the category anywhere in the note', () => {
    expect(parseExpense('30 ride home by taxi').category).toBe('transport')
  })

  it('uses "other" when no keyword matches', () => {
    expect(parseExpense('15 something random')).toEqual({ amount: 15, category: 'other', note: 'something random' })
  })

  it('works with just a number', () => {
    expect(parseExpense('20')).toEqual({ amount: 20, category: 'other', note: '' })
  })

  it('rejects messages without an amount', () => {
    expect(parseExpense('coffee 12').error).toMatch(/Start the message with an amount/)
  })

  it('rejects zero and huge amounts', () => {
    expect(parseExpense('0 coffee').error).toBeDefined()
    expect(parseExpense('99999999 car').error).toBeDefined()
  })
})
