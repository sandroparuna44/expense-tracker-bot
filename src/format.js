import { categoryLabel } from './categories.js'

export function formatMoney(amount, currency = '₾') {
  return `${amount.toFixed(2)} ${currency}`
}

/** A text progress bar, e.g. "██████░░░░" for 60%. */
export function bar(share, width = 10) {
  const filled = Math.round(share * width)
  return '█'.repeat(filled) + '░'.repeat(width - filled)
}

/** Builds the message for /today, /week and /month. */
export function formatSummary({ total, categories }, label, currency) {
  if (categories.length === 0) return `📊 ${label}\n\nNo expenses yet.`

  const lines = categories.map(({ category, amount }) => {
    const share = amount / total
    return `${categoryLabel(category)}\n${bar(share)} ${formatMoney(amount, currency)} (${Math.round(share * 100)}%)`
  })

  return [`📊 ${label}`, '', ...lines, '', `Total: ${formatMoney(total, currency)}`].join('\n')
}

export function formatExpense(expense, currency) {
  const time = expense.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const note = expense.note ? ` · ${expense.note}` : ''
  return `${time} · ${categoryLabel(expense.category)} · ${formatMoney(expense.amount, currency)}${note}`
}

/** CSV with a header row. Notes are quoted so commas inside them don't break the file. */
export function toCsv(expenses) {
  const quote = (value) => `"${String(value).replaceAll('"', '""')}"`
  const rows = expenses.map((e) => [e.createdAt.toISOString(), e.amount.toFixed(2), e.category, quote(e.note)].join(','))
  return ['date,amount,category,note', ...rows].join('\n')
}
