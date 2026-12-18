import { findCategory } from './categories.js'

const MAX_AMOUNT = 1_000_000

/**
 * Reads a message like "12.50 coffee with Nika" and returns
 * { amount: 12.5, category: 'food', note: 'coffee with Nika' }.
 *
 * Rules:
 * - the message must start with a positive number (a comma works as a decimal point too)
 * - the first word that matches a category sets the category, otherwise it's "other"
 * - everything after the number is kept as the note
 *
 * Returns { error } if the message can't be understood.
 */
export function parseExpense(text) {
  const match = text.trim().match(/^(\d+(?:[.,]\d{1,2})?)\s*(.*)$/s)
  if (!match) {
    return { error: 'Start the message with an amount, for example: 12.50 coffee' }
  }

  const amount = Number(match[1].replace(',', '.'))
  if (amount <= 0) return { error: 'The amount must be more than 0' }
  if (amount > MAX_AMOUNT) return { error: 'That amount looks too big. Check it and try again.' }

  const note = match[2].trim()
  const words = note.split(/\s+/).filter(Boolean)
  const category = words.map(findCategory).find(Boolean) ?? 'other'

  return { amount, category, note }
}
