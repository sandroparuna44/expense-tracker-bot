import { Bot, InlineKeyboard, InputFile } from 'grammy'
import { CATEGORIES } from './categories.js'
import { parseExpense } from './parse.js'
import { monthRange, todayRange, weekRange } from './dates.js'
import { formatExpense, formatMoney, formatSummary, toCsv } from './format.js'

const HELP = `💸 *Expense Tracker*

Send an amount and what it was for:
\`12.50 coffee\`
\`30 taxi to the airport\`
\`120 groceries\`

The category is picked from your words (coffee → food, taxi → transport).

*Commands*
/today – today's spending
/week – this week
/month – this month, by category
/history – last 10 expenses
/undo – delete the last expense
/export – download this month as CSV
/categories – list categories and keywords`

/**
 * Creates the bot with all its commands.
 * `store` is where expenses are saved (see store.js).
 */
export function createBot(token, store, { currency = '₾', botInfo } = {}) {
  // botInfo can be passed in tests so the bot doesn't call Telegram on startup.
  const bot = new Bot(token, botInfo ? { botInfo } : undefined)

  bot.command(['start', 'help'], (ctx) => ctx.reply(HELP, { parse_mode: 'Markdown' }))

  bot.command('categories', (ctx) => {
    const lines = Object.entries(CATEGORIES).map(
      ([name, { emoji, keywords }]) => `${emoji} *${name}*: ${keywords.filter((k) => k !== name).join(', ')}`,
    )
    return ctx.reply(lines.join('\n'), { parse_mode: 'Markdown' })
  })

  const summaryCommand = (getRange) => (ctx) => {
    const { start, end, label } = getRange()
    const summary = store.summary(ctx.from.id, start, end)
    return ctx.reply(formatSummary(summary, label, currency))
  }
  bot.command('today', summaryCommand(todayRange))
  bot.command('week', summaryCommand(weekRange))
  bot.command('month', summaryCommand(monthRange))

  bot.command('history', (ctx) => {
    const expenses = store.recent(ctx.from.id, 10)
    if (expenses.length === 0) return ctx.reply('No expenses yet. Send something like: 12.50 coffee')
    return ctx.reply(['🧾 Last expenses', '', ...expenses.map((e) => formatExpense(e, currency))].join('\n'))
  })

  bot.command('undo', (ctx) => {
    const removed = store.undo(ctx.from.id)
    if (!removed) return ctx.reply('Nothing to undo.')
    return ctx.reply(`↩️ Deleted: ${formatExpense(removed, currency)}`)
  })

  bot.command('export', (ctx) => {
    const { start, end, label } = monthRange()
    const expenses = store.list(ctx.from.id, start, end)
    if (expenses.length === 0) return ctx.reply(`No expenses in ${label} to export.`)

    // Use the local year and month: toISOString() is in UTC and can give the previous month.
    const month = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`
    const file = new InputFile(Buffer.from(toCsv(expenses)), `expenses-${month}.csv`)
    return ctx.replyWithDocument(file, { caption: `${expenses.length} expenses from ${label}` })
  })

  // Any other text message is treated as a new expense.
  bot.on('message:text', (ctx) => {
    if (ctx.message.text.startsWith('/')) return ctx.reply('Unknown command. Send /help to see what I can do.')

    const parsed = parseExpense(ctx.message.text)
    if (parsed.error) return ctx.reply(`🤔 ${parsed.error}`)

    const expense = store.add(ctx.from.id, parsed)
    const { total } = store.summary(ctx.from.id, todayRange().start, todayRange().end)

    // Buttons to fix the category if the guess was wrong.
    const keyboard = new InlineKeyboard()
    Object.entries(CATEGORIES).forEach(([name, { emoji }], i) => {
      keyboard.text(emoji, `cat:${expense.id}:${name}`)
      if (i % 4 === 3) keyboard.row()
    })

    return ctx.reply(
      `✅ Saved ${formatExpense(expense, currency)}\nToday so far: ${formatMoney(total, currency)}\n\nWrong category? Tap to change:`,
      { reply_markup: keyboard },
    )
  })

  // Handles taps on the category buttons.
  bot.callbackQuery(/^cat:(\d+):(\w+)$/, async (ctx) => {
    const [, id, category] = ctx.match
    if (!CATEGORIES[category]) return ctx.answerCallbackQuery('Unknown category')
    const updated = store.setCategory(ctx.from.id, Number(id), category)
    await ctx.answerCallbackQuery(updated ? `Moved to ${category}` : 'Expense not found')
    if (updated) await ctx.editMessageText(`✅ Saved ${formatExpense(updated, currency)}`)
  })

  bot.catch((err) => console.error('Bot error:', err.error))

  return bot
}
