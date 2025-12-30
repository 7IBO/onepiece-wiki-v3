/**
 * Generate a URL-friendly slug from a string
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD') // Decompose accented characters
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^a-z0-9]+/g, '_') // Replace non-alphanumeric with underscores
    .replace(/^_+|_+$/g, '') // Remove leading/trailing underscores
    .replace(/_+/g, '_') // Replace multiple underscores with single
}

/**
 * Generate an entity ID from type and name
 * @example generateEntityId('character', 'Monkey D. Luffy') => 'character_monkey_d_luffy'
 */
export function generateEntityId(type: string, name: string): string {
  const slug = slugify(name)
  return `${type}_${slug}`
}
