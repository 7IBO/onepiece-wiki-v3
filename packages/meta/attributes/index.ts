import type { AttributeDefinition } from '../schemas'
import { COMMON_ATTRIBUTES } from './common'
import { CHARACTER_ATTRIBUTES } from './character'
import { CREW_ATTRIBUTES } from './crew'
import { CHAPTER_ATTRIBUTES } from './chapter'
import { EPISODE_ATTRIBUTES } from './episode'
import { ARC_ATTRIBUTES } from './arc'
import { SAGA_ATTRIBUTES } from './saga'
import { LOCATION_ATTRIBUTES } from './location'
import { TECHNIQUE_ATTRIBUTES } from './technique'
import { DEVIL_FRUIT_ATTRIBUTES } from './devil-fruit'
import { SHIP_ATTRIBUTES } from './ship'
import { WEAPON_ATTRIBUTES } from './weapon'
import { ALLIANCE_ATTRIBUTES } from './alliance'
import { ORGANIZATION_ATTRIBUTES } from './organization'

/**
 * All attribute definitions aggregated
 * This is the single source of truth for all available attributes
 */
export const ALL_ATTRIBUTES: readonly AttributeDefinition[] = [
  ...COMMON_ATTRIBUTES,
  ...CHARACTER_ATTRIBUTES,
  ...CREW_ATTRIBUTES,
  ...CHAPTER_ATTRIBUTES,
  ...EPISODE_ATTRIBUTES,
  ...ARC_ATTRIBUTES,
  ...SAGA_ATTRIBUTES,
  ...LOCATION_ATTRIBUTES,
  ...TECHNIQUE_ATTRIBUTES,
  ...DEVIL_FRUIT_ATTRIBUTES,
  ...SHIP_ATTRIBUTES,
  ...WEAPON_ATTRIBUTES,
  ...ALLIANCE_ATTRIBUTES,
  ...ORGANIZATION_ATTRIBUTES,
] as const

/**
 * Get attributes applicable to a specific entity type
 */
export function getAttributesForType(
  entityTypeId: string
): readonly AttributeDefinition[] {
  return ALL_ATTRIBUTES.filter((attr) =>
    attr.appliesToTypes.includes(entityTypeId)
  )
}

/**
 * Get attribute definition by key
 */
export function getAttributeByKey(
  key: string
): AttributeDefinition | undefined {
  return ALL_ATTRIBUTES.find((attr) => attr.key === key)
}

/**
 * Check if an attribute key is valid
 */
export function isValidAttributeKey(key: string): boolean {
  return ALL_ATTRIBUTES.some((attr) => attr.key === key)
}

/**
 * Get required attributes for a specific entity type
 */
export function getRequiredAttributesForType(
  entityTypeId: string
): readonly AttributeDefinition[] {
  return getAttributesForType(entityTypeId).filter((attr) => attr.required)
}

// Re-export individual attribute groups for convenience
export {
  COMMON_ATTRIBUTES,
  CHARACTER_ATTRIBUTES,
  CREW_ATTRIBUTES,
  CHAPTER_ATTRIBUTES,
  EPISODE_ATTRIBUTES,
  ARC_ATTRIBUTES,
  SAGA_ATTRIBUTES,
  LOCATION_ATTRIBUTES,
  TECHNIQUE_ATTRIBUTES,
  DEVIL_FRUIT_ATTRIBUTES,
  SHIP_ATTRIBUTES,
  WEAPON_ATTRIBUTES,
  ALLIANCE_ATTRIBUTES,
  ORGANIZATION_ATTRIBUTES,
}
