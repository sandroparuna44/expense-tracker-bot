// Date ranges used by the /today, /week and /month commands.
// They are calculated in the bot's time zone (TZ in .env, e.g. Asia/Tbilisi).

export function startOfDay(date = new Date()) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

export function addDays(date, days) {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

export function todayRange(now = new Date()) {
  const start = startOfDay(now)
  return { start, end: addDays(start, 1), label: 'Today' }
}

/** Monday to Sunday of the current week. */
export function weekRange(now = new Date()) {
  const start = startOfDay(now)
  const daysSinceMonday = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - daysSinceMonday)
  return { start, end: addDays(start, 7), label: 'This week' }
}

export function monthRange(now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const label = start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  return { start, end, label }
}
