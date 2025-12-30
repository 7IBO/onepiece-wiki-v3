/**
 * Main entry point for meta configuration
 * Import everything you need from this file
 *
 * @example
 * import { ENTITY_TYPES, ALL_ATTRIBUTES, LANGUAGES } from '@/meta'
 */

// Languages
export {
  LANGUAGES,
  LANGUAGE_LABELS,
  DEFAULT_LANGUAGE,
  type Language,
} from './languages'

// Entity types
export {
  ENTITY_TYPES,
  getEntityType,
  isValidEntityType,
  ENTITY_TYPES_WITH_APPEARANCES,
  supportsAppearances,
  type EntityTypeId,
} from './entity-types'

// Attributes
export {
  ALL_ATTRIBUTES,
  getAttributesForType,
  getAttributeByKey,
  isValidAttributeKey,
  getRequiredAttributesForType,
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
} from './attributes'

// Schemas (Zod + TypeScript types)
export {
  LanguageSchema,
  TranslatableTextSchema,
  TranslatableTextArraySchema,
  AttributeTypeSchema,
  AttributeDefinitionSchema,
  EntityTypeSchema,
  EntitySchema,
  AttributeValueSchema,
  AttributeRecordSchema,
  EntityAttributesSchema,
  AppearanceTypeSchema,
  AppearanceRecordSchema,
  ValidityStatusSchema,
  ValidUntilSchema,
  type AttributeType,
  type AttributeDefinition,
  type EntityType,
  type Entity,
  type AttributeRecord,
  type EntityAttributes,
  type AppearanceType,
  type AppearanceRecord,
  type ValidityStatus,
  type ValidUntil,
} from './schemas'

// Historical data helpers
export {
  getCurrentAttributeValue,
  getAllAttributeValues,
  getAttributeHistory,
  getVisibleAttributes,
  hasAttributeValue,
  type UserProgress,
} from './helpers'
