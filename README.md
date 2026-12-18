# Expense Tracker Bot

![CI](https://github.com/sandroparuna44/expense-tracker-bot/actions/workflows/ci.yml/badge.svg)

A Telegram bot that tracks your daily spending. Send a message like `12.50 coffee` and the bot saves it, picks a category, and shows how much you've spent today. You can ask for weekly and monthly breakdowns, or download a CSV.

<img src="docs/demo.png" alt="Example conversation with the bot" width="380">

<sub>Example conversation, built from the bot's real replies.</sub>

## Features

- 💬 **Natural input.** Send `25 taxi to work`, `82.30 groceries` or `7,5 bus`.
- 🏷️ **Automatic categories** from keywords (coffee → food, taxi → transport, rent → bills), plus inline buttons to fix a wrong guess
- 📊 **Summaries** with `/today`, `/week` and `/month`, including per-category text charts
- 🧾 **History and undo** with `/history` and `/undo`
- 📁 **CSV export.** `/export` sends this month's expenses as a file you can open in Excel or Google Sheets.
- 👥 **Multi-user.** Every Telegram user only sees their own data.
- 💾 **SQLite storage.** Money is stored in cents, so totals never have floating-point errors.
- 🧪 **23 tests** covering parsing, storage, formatting and full bot conversations (with Telegram mocked), run by GitHub Actions
- 🐳 **Dockerfile** for easy deployment

## Commands

| Command | What it does |
|---|---|
| `12.50 coffee` | Save an expense |
| `/today` `/week` `/month` | Spending summary by category |
| `/history` | Last 10 expenses |
| `/undo` | Delete the last expense |
| `/export` | Download this month as CSV |
| `/categories` | List categories and their keywords |
| `/help` | How to use the bot |

## Tech stack

Node.js · [grammY](https://grammy.dev/) (Telegram Bot framework) · SQLite (better-sqlite3) · Vitest · GitHub Actions · Docker

## Running it

1. Create a bot with [@BotFather](https://t.me/BotFather) and copy the token.
2. Then run:

```bash
git clone https://github.com/sandroparuna44/expense-tracker-bot.git
cd expense-tracker-bot
npm install
cp .env.example .env    # paste your BOT_TOKEN
npm start
```

Run the tests with `npm test`.

**With Docker:**

```bash
docker build -t expense-bot .
docker run -d --env-file .env -v expense-data:/data expense-bot
```

## How it's built

```
src/
├── index.js        # starts the bot (reads .env, sets the command menu)
├── bot.js          # all commands and message handlers
├── parse.js        # "12.50 coffee" → { amount, category, note }
├── categories.js   # categories, emojis and keywords
├── store.js        # SQLite database: add, undo, summaries
├── dates.js        # today / this week / this month ranges
└── format.js       # message text, text charts, CSV
```

`createBot()` takes the store as a parameter, so tests can give it an in-memory database and check what the bot replies without connecting to Telegram.

## What I learned

- Building a chat bot with commands, inline keyboards and callback queries
- Designing a small SQL schema and using prepared statements
- Why money should be stored as whole numbers (cents)
- Writing code that is easy to test by passing dependencies in
