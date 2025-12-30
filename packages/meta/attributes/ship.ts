import type { AttributeDefinition } from '../schemas'

/**
 * Ship-specific attributes
 */

export const SHIP_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'shipType',
    label: {
      fr: 'Type de navire',
      en: 'Ship type',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: ['ship'],
    description: {
      fr: 'Type de navire (Caravel, Brigantine, etc.)',
      en: 'Ship type (Caravel, Brigantine, etc.)',
    },
  },
  {
    key: 'crew',
    label: {
      fr: 'Équipage',
      en: 'Crew',
    },
    type: 'entity-reference',
    targetType: 'crew',
    required: false,
    appliesToTypes: ['ship'],
    description: {
      fr: 'Équipage utilisant ce navire (peut évoluer avec chapter/episode)',
      en: 'Crew using this ship (can evolve with chapter/episode)',
    },
  },
  {
    key: 'captain',
    label: {
      fr: 'Capitaine',
      en: 'Captain',
    },
    type: 'entity-reference',
    targetType: 'character',
    required: false,
    appliesToTypes: ['ship'],
    description: {
      fr: 'Capitaine actuel du navire',
      en: 'Current ship captain',
    },
  },
  {
    key: 'builder',
    label: {
      fr: 'Constructeur',
      en: 'Builder',
    },
    type: 'entity-reference',
    targetType: 'character',
    required: false,
    appliesToTypes: ['ship'],
    description: {
      fr: 'Personnage ayant construit le navire',
      en: 'Character who built the ship',
    },
  },
  {
    key: 'status',
    label: {
      fr: 'Statut',
      en: 'Status',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: ['ship'],
    description: {
      fr: 'État actuel (actif, coulé, détruit, etc.)',
      en: 'Current status (active, sunk, destroyed, etc.)',
    },
  },
] as const
