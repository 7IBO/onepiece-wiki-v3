import { z } from 'zod'

/**
 * Zod schemas for the One Piece Wiki data model
 * These schemas are used for validation across the entire application
 */

// ============================================================================
// Language schemas
// ============================================================================

export const LanguageSchema = z.enum(['fr', 'en'])

export const TranslatableTextSchema = z.record(LanguageSchema, z.string())

export const TranslatableTextArraySchema = z.array(
  z.record(LanguageSchema, z.string())
)

// ============================================================================
// Attribute type schemas
// ============================================================================

export const AttributeTypeSchema = z.enum([
  'translatable-text',
  'translatable-text-array',
  'number',
  'boolean',
  'date',
  'entity-reference',
  'entity-reference-array',
  'url',
])

export type AttributeType = z.infer<typeof AttributeTypeSchema>

// ============================================================================
// Attribute definition schema
// ============================================================================

export const AttributeDefinitionSchema = z.object({
  key: z.string(),
  label: TranslatableTextSchema,
  type: AttributeTypeSchema,
  required: z.boolean(),
  appliesToTypes: z.array(z.string()),
  targetType: z.string().optional(), // For entity-reference types
  description: TranslatableTextSchema.optional(),
})

export type AttributeDefinition = z.infer<typeof AttributeDefinitionSchema>

// ============================================================================
// Entity type schema
// ============================================================================

export const EntityTypeSchema = z.object({
  id: z.string(),
  label: TranslatableTextSchema,
  icon: z.string(),
  description: TranslatableTextSchema.optional(),
})

export type EntityType = z.infer<typeof EntityTypeSchema>

// ============================================================================
// Data schemas (for actual entity/attribute data files)
// ============================================================================

// ============================================================================
// Appearance schemas
// ============================================================================

export const AppearanceTypeSchema = z.enum([
  'normal',
  'flashback',
  'ombre',
  'mention',
  'cover-story',
  'silhouette',
])

export type AppearanceType = z.infer<typeof AppearanceTypeSchema>

export const AppearanceRecordSchema = z.object({
  chapter: z.number().optional(),
  episode: z.number().optional(),
  type: AppearanceTypeSchema,
}).refine(
  (data) => data.chapter !== undefined || data.episode !== undefined,
  { message: "Au moins chapter ou episode doit être spécifié" }
)

export type AppearanceRecord = z.infer<typeof AppearanceRecordSchema>

export const EntitySchema = z.object({
  id: z.string(),
  type: z.string(),
  firstAppearanceChapter: z.number().optional(),
  firstAppearanceEpisode: z.number().optional(),
  appearances: z.array(AppearanceRecordSchema).optional(),
})

export type Entity = z.infer<typeof EntitySchema>

export const AttributeValueSchema = z.union([
  TranslatableTextSchema,
  TranslatableTextArraySchema,
  z.number(),
  z.boolean(),
  z.string(), // For dates, URLs, entity references
  z.array(z.string()), // For entity-reference-array
])

// ============================================================================
// Attribute validity schemas
// ============================================================================

export const ValidityStatusSchema = z.enum([
  'current',      // Currently valid information
  'superseded',   // Replaced by newer information (e.g., bounty increase)
  'retconned',    // Author changed/corrected this (e.g., Luffy's fruit)
  'believed',     // In-universe belief that may not be true (e.g., Sabo dead)
])

export type ValidityStatus = z.infer<typeof ValidityStatusSchema>

export const ValidUntilSchema = z.object({
  chapter: z.number().optional(),
  episode: z.number().optional(),
}).refine(
  (data) => data.chapter !== undefined || data.episode !== undefined,
  { message: "Au moins chapter ou episode doit être spécifié" }
)

export type ValidUntil = z.infer<typeof ValidUntilSchema>

export const AttributeRecordSchema = z.object({
  key: z.string(),
  itemId: z.string().optional(), // For array types: unique ID to group versions of the same item
  value: AttributeValueSchema,
  chapter: z.number().optional(),
  episode: z.number().optional(),
  validUntil: ValidUntilSchema.optional(),
  validity: ValidityStatusSchema.optional().default('current'),
  supersededBy: z.string().optional(), // Reference to the record that replaces this one
  note: z.string().optional(), // Explanation for retcons, corrections, etc.
})

export type AttributeRecord = z.infer<typeof AttributeRecordSchema>

export const EntityAttributesSchema = z.object({
  entityId: z.string(),
  attributes: z.array(AttributeRecordSchema),
})

export type EntityAttributes = z.infer<typeof EntityAttributesSchema>
