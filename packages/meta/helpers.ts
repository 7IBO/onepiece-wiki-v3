import type { AttributeRecord } from './schemas'

/**
 * User progress for no-spoil filtering
 */
export interface UserProgress {
  chapter?: number
  episode?: number
}

/**
 * Get the current (most recent) value of an attribute based on user progress
 *
 * @example
 * ```ts
 * const currentBounty = getCurrentAttributeValue<number>(
 *   luffyAttributes,
 *   'bounty',
 *   { chapter: 800 }
 * ) // Returns: 400000000
 * ```
 */
export function getCurrentAttributeValue<T>(
  attributes: readonly AttributeRecord[],
  key: string,
  userProgress: UserProgress
): T | undefined {
  const validAttributes = attributes
    .filter((attr) => attr.key === key)
    .filter((attr) => isAttributeVisibleToUser(attr, userProgress))
    .sort((a, b) => {
      const aValue = a.chapter || a.episode || 0
      const bValue = b.chapter || b.episode || 0
      return bValue - aValue // Most recent first
    })

  return validAttributes[0]?.value as T | undefined
}

/**
 * Get ALL current values of an attribute (for attributes that can have multiple values simultaneously)
 *
 * @example
 * ```ts
 * // Blackbeard has 2 devil fruits
 * const fruits = getAllAttributeValues<string>(
 *   blackbeardAttributes,
 *   'devilFruit',
 *   { chapter: 600 }
 * ) // Returns: ['devil_fruit_yami_yami', 'devil_fruit_gura_gura']
 * ```
 */
export function getAllAttributeValues<T>(
  attributes: readonly AttributeRecord[],
  key: string,
  userProgress: UserProgress
): T[] {
  const validAttributes = attributes
    .filter((attr) => attr.key === key)
    .filter((attr) => isAttributeVisibleToUser(attr, userProgress))
    .filter((attr) => attr.value !== null) // Exclude null values (removed items)

  return validAttributes.map((attr) => attr.value as T)
}

/**
 * Get the complete history of an attribute
 *
 * @example
 * ```ts
 * const bountyHistory = getAttributeHistory<number>(
 *   luffyAttributes,
 *   'bounty',
 *   { chapter: 1100 }
 * )
 * // Returns:
 * // [
 * //   { value: 30000000, chapter: 96 },
 * //   { value: 100000000, chapter: 234 },
 * //   { value: 300000000, chapter: 601 },
 * //   ...
 * // ]
 * ```
 */
export function getAttributeHistory<T>(
  attributes: readonly AttributeRecord[],
  key: string,
  userProgress: UserProgress
): Array<{ value: T; chapter?: number; episode?: number }> {
  return attributes
    .filter((attr) => attr.key === key)
    .filter((attr) => isAttributeVisibleToUser(attr, userProgress))
    .sort((a, b) => {
      const aValue = a.chapter || a.episode || 0
      const bValue = b.chapter || b.episode || 0
      return aValue - bValue // Chronological order
    })
    .map((attr) => ({
      value: attr.value as T,
      chapter: attr.chapter,
      episode: attr.episode,
    }))
}

/**
 * Check if an attribute is visible to the user based on their progress
 */
function isAttributeVisibleToUser(
  attr: AttributeRecord,
  userProgress: UserProgress
): boolean {
  // If attribute has chapter requirement
  if (attr.chapter !== undefined) {
    if (userProgress.chapter === undefined) {
      return false // User hasn't specified chapter progress
    }
    return attr.chapter <= userProgress.chapter
  }

  // If attribute has episode requirement
  if (attr.episode !== undefined) {
    if (userProgress.episode === undefined) {
      return false // User hasn't specified episode progress
    }
    return attr.episode <= userProgress.episode
  }

  // No spoiler info = always visible
  return true
}

/**
 * Get all visible attributes for an entity based on user progress
 * Returns the most recent value for each attribute key
 */
export function getVisibleAttributes(
  attributes: readonly AttributeRecord[],
  userProgress: UserProgress
): Map<string, unknown> {
  const attributeMap = new Map<string, unknown>()

  // Group attributes by key
  const attributesByKey = new Map<string, AttributeRecord[]>()
  for (const attr of attributes) {
    if (isAttributeVisibleToUser(attr, userProgress)) {
      const existing = attributesByKey.get(attr.key) || []
      existing.push(attr)
      attributesByKey.set(attr.key, existing)
    }
  }

  // For each key, get the most recent value
  for (const [key, attrs] of attributesByKey.entries()) {
    const sorted = attrs.sort((a, b) => {
      const aValue = a.chapter || a.episode || 0
      const bValue = b.chapter || b.episode || 0
      return bValue - aValue
    })
    attributeMap.set(key, sorted[0]?.value)
  }

  return attributeMap
}

/**
 * Check if an entity has a specific attribute value at a given point in time
 *
 * @example
 * ```ts
 * hasAttributeValue(
 *   luffyAttributes,
 *   'crew',
 *   'crew_straw_hat',
 *   { chapter: 100 }
 * ) // Returns: true
 * ```
 */
export function hasAttributeValue<T>(
  attributes: readonly AttributeRecord[],
  key: string,
  value: T,
  userProgress: UserProgress
): boolean {
  const currentValue = getCurrentAttributeValue<T>(attributes, key, userProgress)
  return currentValue === value
}
