// Each category has an emoji and words that point to it.
// "12 coffee" → food, "30 taxi" → transport, and so on.
export const CATEGORIES = {
  food: { emoji: '🍔', keywords: ['food', 'lunch', 'dinner', 'breakfast', 'coffee', 'groceries', 'restaurant', 'snack', 'pizza'] },
  transport: { emoji: '🚕', keywords: ['transport', 'taxi', 'bolt', 'uber', 'bus', 'metro', 'fuel', 'gas', 'parking'] },
  shopping: { emoji: '🛍️', keywords: ['shopping', 'clothes', 'shoes', 'gift', 'amazon'] },
  bills: { emoji: '🧾', keywords: ['bills', 'rent', 'electricity', 'water', 'internet', 'phone', 'subscription'] },
  fun: { emoji: '🎮', keywords: ['fun', 'cinema', 'movie', 'game', 'games', 'concert', 'party', 'bar'] },
  health: { emoji: '💊', keywords: ['health', 'pharmacy', 'doctor', 'gym', 'medicine'] },
  education: { emoji: '📚', keywords: ['education', 'books', 'book', 'course', 'school', 'university'] },
  other: { emoji: '📦', keywords: ['other'] },
}

/** Finds the category for a word, or null if nothing matches. */
export function findCategory(word) {
  const lower = word.toLowerCase()
  for (const [name, { keywords }] of Object.entries(CATEGORIES)) {
    if (name === lower || keywords.includes(lower)) return name
  }
  return null
}

export function categoryLabel(name) {
  const category = CATEGORIES[name] ?? CATEGORIES.other
  return `${category.emoji} ${name}`
}
