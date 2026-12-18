import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createBot } from '../src/bot.js'
import { createStore } from '../src/store.js'

// Instead of calling Telegram, we record what the bot tries to send.
function setup() {
  const store = createStore(':memory:')
  const bot = createBot('test-token', store, {
    botInfo: { id: 42, is_bot: true, first_name: 'Test', username: 'test_bot' },
  })

  const sent = []
  bot.api.config.use(async (_prev, method, payload) => {
    sent.push({ method, payload })
    return { ok: true, result: true }
  })

  let updateId = 0
  const send = (text) =>
    bot.handleUpdate({
      update_id: ++updateId,
      message: {
        message_id: updateId,
        date: Math.floor(Date.now() / 1000),
        chat: { id: 7, type: 'private' },
        from: { id: 7, is_bot: false, first_name: 'Sandro' },
        text,
        ...(text.startsWith('/') ? { entities: [{ type: 'bot_command', offset: 0, length: text.split(' ')[0].length }] } : {}),
      },
    })

  const lastReply = () => sent.filter((s) => s.method === 'sendMessage').at(-1)?.payload.text
  return { store, send, sent, lastReply }
}

let ctx
beforeEach(() => {
  ctx = setup()
})
afterEach(() => ctx.store.close())

describe('bot', () => {
  it('saves an expense from a normal message', async () => {
    await ctx.send('12.50 coffee')

    expect(ctx.lastReply()).toContain('✅ Saved')
    expect(ctx.lastReply()).toContain('🍔 food')
    expect(ctx.store.recent(7)).toHaveLength(1)
  })

  it('explains the format when the message is not an expense', async () => {
    await ctx.send('hello')
    expect(ctx.lastReply()).toContain('Start the message with an amount')
  })

  it('shows a summary for today', async () => {
    await ctx.send('10 lunch')
    await ctx.send('5 bus')
    await ctx.send('/today')

    expect(ctx.lastReply()).toContain('📊 Today')
    expect(ctx.lastReply()).toContain('Total: 15.00 ₾')
  })

  it('undoes the last expense', async () => {
    await ctx.send('10 lunch')
    await ctx.send('/undo')

    expect(ctx.lastReply()).toContain('↩️ Deleted')
    expect(ctx.store.recent(7)).toHaveLength(0)
  })

  it('sends a CSV file on /export', async () => {
    await ctx.send('10 lunch')
    await ctx.send('/export')

    const doc = ctx.sent.find((s) => s.method === 'sendDocument')
    const now = new Date()
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    expect(doc.payload.document.filename).toBe(`expenses-${month}.csv`)
  })
})
