import Database from 'better-sqlite3'

/**
 * Saves expenses in a SQLite file. Use ':memory:' for tests.
 * Amounts are stored in cents (whole numbers) to avoid rounding errors like 0.1 + 0.2.
 */
export function createStore(filename = 'expenses.db') {
  const db = new Database(filename)
  db.pragma('journal_mode = WAL')

  db.exec(`
    CREATE TABLE IF NOT EXISTS expenses (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL,
      cents      INTEGER NOT NULL CHECK (cents > 0),
      category   TEXT    NOT NULL,
      note       TEXT    NOT NULL DEFAULT '',
      created_at TEXT    NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_expenses_user_date ON expenses (user_id, created_at);
  `)

  const insert = db.prepare(
    'INSERT INTO expenses (user_id, cents, category, note, created_at) VALUES (?, ?, ?, ?, ?)',
  )
  const recent = db.prepare('SELECT * FROM expenses WHERE user_id = ? ORDER BY id DESC LIMIT ?')
  const latest = db.prepare('SELECT * FROM expenses WHERE user_id = ? ORDER BY id DESC LIMIT 1')
  const remove = db.prepare('DELETE FROM expenses WHERE id = ?')
  const byId = db.prepare('SELECT * FROM expenses WHERE id = ? AND user_id = ?')
  const updateCategory = db.prepare('UPDATE expenses SET category = ? WHERE id = ? AND user_id = ?')
  const between = db.prepare(
    'SELECT * FROM expenses WHERE user_id = ? AND created_at >= ? AND created_at < ? ORDER BY created_at',
  )
  const totals = db.prepare(`
    SELECT category, SUM(cents) AS cents, COUNT(*) AS count
    FROM expenses
    WHERE user_id = ? AND created_at >= ? AND created_at < ?
    GROUP BY category
    ORDER BY cents DESC
  `)

  const toExpense = (row) => ({
    id: row.id,
    amount: row.cents / 100,
    category: row.category,
    note: row.note,
    createdAt: new Date(row.created_at),
  })

  return {
    add(userId, { amount, category, note = '' }, date = new Date()) {
      const result = insert.run(userId, Math.round(amount * 100), category, note, date.toISOString())
      return { id: Number(result.lastInsertRowid), amount, category, note, createdAt: date }
    },

    recent(userId, limit = 10) {
      return recent.all(userId, limit).map(toExpense)
    },

    /** Deletes the user's most recent expense and returns it (or null). */
    undo(userId) {
      const row = latest.get(userId)
      if (!row) return null
      remove.run(row.id)
      return toExpense(row)
    },

    /** Changes the category of one of the user's expenses. Returns the updated expense or null. */
    setCategory(userId, id, category) {
      const result = updateCategory.run(category, id, userId)
      if (result.changes === 0) return null
      return toExpense(byId.get(id, userId))
    },

    /** Expenses between two dates: start included, end excluded. */
    list(userId, start, end) {
      return between.all(userId, start.toISOString(), end.toISOString()).map(toExpense)
    },

    /** Total per category between two dates, biggest first. */
    summary(userId, start, end) {
      const rows = totals.all(userId, start.toISOString(), end.toISOString())
      const categories = rows.map((row) => ({ category: row.category, amount: row.cents / 100, count: row.count }))
      const total = rows.reduce((sum, row) => sum + row.cents, 0) / 100
      return { total, categories }
    },

    close() {
      db.close()
    },
  }
}
