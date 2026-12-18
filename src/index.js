import 'dotenv/config'
import { createBot } from './bot.js'
import { createStore } from './store.js'

const token = process.env.BOT_TOKEN
if (!token) {
  console.error('BOT_TOKEN is missing. Copy .env.example to .env and add your token from @BotFather.')
  process.exit(1)
}

const store = createStore(process.env.DATABASE_FILE || 'expenses.db')
const bot = createBot(token, store, { currency: process.env.CURRENCY || '₾' })

// Show the commands in Telegram's menu.
await bot.api.setMyCommands([
  { command: 'today', description: "Today's spending" },
  { command: 'week', description: "This week's spending" },
  { command: 'month', description: 'This month by category' },
  { command: 'history', description: 'Last 10 expenses' },
  { command: 'undo', description: 'Delete the last expense' },
  { command: 'export', description: 'Download this month as CSV' },
  { command: 'help', description: 'How to use the bot' },
])

// Stop cleanly on Ctrl+C or when the hosting platform shuts the app down.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    await bot.stop()
    store.close()
  })
}

console.log('Bot is running. Press Ctrl+C to stop.')
bot.start()
