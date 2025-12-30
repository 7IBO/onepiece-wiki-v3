import { AttributeRecordSchema, type AttributeDefinition, type AttributeRecord } from 'meta'
import { z } from 'zod'

export interface ValidationError {
  key: string
  message: string
}

/**
 * Validate all attributes for an entity
 * @param attributes - Form state with AttributeRecord arrays per key
 * @param definitions - Attribute definitions for the entity type
 * @returns Array of validation errors
 */
export function validateEntityAttributes(
  attributes: Record<string, AttributeRecord[]>,
  definitions: readonly AttributeDefinition[]
): ValidationError[] {
  const errors: ValidationError[] = []

  // Check required attributes
  for (const def of definitions) {
    if (def.required) {
      const records = attributes[def.key] || []
      if (records.length === 0) {
        errors.push({
          key: def.key,
          message: `${def.label.fr || def.key} est obligatoire`,
        })
      } else {
        // Check if at least one record has a non-null value
        const hasValue = records.some((r) => r.value !== null && r.value !== undefined && r.value !== '')
        if (!hasValue) {
          errors.push({
            key: def.key,
            message: `${def.label.fr || def.key} ne peut pas être vide`,
          })
        }
      }
    }
  }

  // Validate each record with Zod
  for (const [key, records] of Object.entries(attributes)) {
    for (const record of records) {
      try {
        AttributeRecordSchema.parse(record)
      } catch (err) {
        if (err instanceof z.ZodError) {
          const def = definitions.find((d) => d.key === key)
          const label = def?.label.fr || key
          errors.push({
            key,
            message: `${label} : ${err.errors[0]?.message}`,
          })
        }
      }
    }
  }

  // Additional type-specific validation
  for (const def of definitions) {
    const records = attributes[def.key] || []

    for (const record of records) {
      if (!record.value) continue

      // Validate translatable-text has at least FR value
      if (def.type === 'translatable-text') {
        const value = record.value as Record<string, string>
        if (!value.fr || value.fr.trim() === '') {
          errors.push({
            key: def.key,
            message: `${def.label.fr || def.key} : La valeur FR est requise`,
          })
        }
      }

      // Validate entity references (if needed in the future)
      if (def.type === 'entity-reference') {
        const value = record.value as string
        if (value && !value.includes('_')) {
          errors.push({
            key: def.key,
            message: `${def.label.fr || def.key} : L'ID doit contenir un type (format: type_id)`,
          })
        }
      }

      // Validate URLs
      if (def.type === 'url') {
        const value = record.value as string
        if (value && !value.startsWith('http://') && !value.startsWith('https://')) {
          errors.push({
            key: def.key,
            message: `${def.label.fr || def.key} : L'URL doit commencer par http:// ou https://`,
          })
        }
      }
    }
  }

  return errors
}

/**
 * Validate that an entity has a valid name for ID generation
 */
export function validateEntityName(attributes: Record<string, AttributeRecord[]>): ValidationError | null {
  const nameRecords = attributes['name'] || []

  if (nameRecords.length === 0) {
    return {
      key: 'name',
      message: 'Le nom est obligatoire pour créer une entité',
    }
  }

  const latestName = nameRecords[nameRecords.length - 1]
  if (!latestName || !latestName.value) {
    return {
      key: 'name',
      message: 'Le nom ne peut pas être vide',
    }
  }

  const nameValue = latestName.value as Record<string, string>
  if (!nameValue.fr || nameValue.fr.trim() === '') {
    return {
      key: 'name',
      message: 'Le nom FR est obligatoire pour générer l\'ID',
    }
  }

  return null
}
