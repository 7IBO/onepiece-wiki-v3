import type { AttributeDefinition } from '../schemas'

/**
 * Technique-specific attributes
 */

export const TECHNIQUE_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'techniqueName',
    label: {
      fr: 'Nom de la technique',
      en: 'Technique name',
    },
    type: 'translatable-text',
    required: true,
    appliesToTypes: ['technique'],
    description: {
      fr: 'Nom de la technique',
      en: 'Technique name',
    },
  },
  {
    key: 'users',
    label: {
      fr: 'Utilisateurs',
      en: 'Users',
    },
    type: 'entity-reference-array',
    targetType: 'character',
    required: false,
    appliesToTypes: ['technique'],
    description: {
      fr: 'Personnages utilisant cette technique',
      en: 'Characters using this technique',
    },
  },
  {
    key: 'techniqueType',
    label: {
      fr: 'Type de technique',
      en: 'Technique type',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: ['technique'],
    description: {
      fr: 'Type (Haki, Fruit du Démon, Combat physique, etc.)',
      en: 'Type (Haki, Devil Fruit, Physical combat, etc.)',
    },
  },
  {
    key: 'relatedDevilFruit',
    label: {
      fr: 'Fruit du Démon associé',
      en: 'Related Devil Fruit',
    },
    type: 'entity-reference',
    targetType: 'devil-fruit',
    required: false,
    appliesToTypes: ['technique'],
    description: {
      fr: 'Fruit du Démon nécessaire pour cette technique',
      en: 'Devil Fruit required for this technique',
    },
  },
  {
    key: 'baseTechnique',
    label: {
      fr: 'Technique de base',
      en: 'Base technique',
    },
    type: 'entity-reference',
    targetType: 'technique',
    required: false,
    appliesToTypes: ['technique'],
    description: {
      fr: 'Technique parent dont celle-ci dérive',
      en: 'Parent technique this one derives from',
    },
  },
] as const
