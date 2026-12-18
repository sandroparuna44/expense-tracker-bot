import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createStore } from '../src/store.js'

let store
const USER = 1
const OTHER_USER = 2

beforeEach(() => {
  store = createStore(':memory:')
})
afterEach(() => store.close())

const day = (d) => new Date(`2026-12-${d}T12:00:00Z`)

describe('store', () => {
  it('saves and lists recent expenses, newest first', () => {
    store.add(USER, { amount: 5, category: 'food', note: 'coffee' })
    store.add(USER, { amount: 20, category: 'transport', note: 'taxi' })

    expect(store.recent(USER).map((e) => e.note)).toEqual(['taxi', 'coffee'])
  })

  it('adds up money without floating point errors', () => {
    store.add(USER, { amount: 0.1, category: 'food' })
    store.add(USER, { amount: 0.2, category: 'food' })

    const { total } = store.summary(USER, day('01'), day('31'))
    expect(total).toBe(0.3)
  })

  it('summarises by category within a date range', () => {
    store.add(USER, { amount: 10, category: 'food' }, day('05'))
    store.add(USER, { amount: 15, category: 'food' }, day('06'))
    store.add(USER, { amount: 40, category: 'bills' }, day('06'))
    store.add(USER, { amount: 99, category: 'fun' }, day('20')) // outside the range

    const summary = store.summary(USER, day('01'), day('10'))
    expect(summary.total).toBe(65)
    expect(summary.categories).toEqual([
      { category: 'bills', amount: 40, count: 1 },
      { category: 'food', amount: 25, count: 2 },
    ])
  })

  it('keeps users separate', () => {
    store.add(USER, { amount: 10, category: 'food' })
    expect(store.recent(OTHER_USER)).toEqual([])
    expect(store.undo(OTHER_USER)).toBeNull()
  })

  it('undo removes only the latest expense', () => {
    store.add(USER, { amount: 1, category: 'food', note: 'first' })
    store.add(USER, { amount: 2, category: 'food', note: 'second' })

    expect(store.undo(USER).note).toBe('second')
    expect(store.recent(USER).map((e) => e.note)).toEqual(['first'])
  })

  it("changes a category only for the expense's owner", () => {
    const expense = store.add(USER, { amount: 8, category: 'other' })

    expect(store.setCategory(OTHER_USER, expense.id, 'food')).toBeNull()
    expect(store.setCategory(USER, expense.id, 'food').category).toBe('food')
  })
})
