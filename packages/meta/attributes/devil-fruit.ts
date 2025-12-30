import type { AttributeDefinition } from '../schemas'

/**
 * Devil Fruit-specific attributes
 */

export const DEVIL_FRUIT_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'japaneseName',
    label: {
      fr: 'Nom japonais',
      en: 'Japanese name',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: ['devil-fruit'],
    description: {
      fr: 'Nom original en japonais',
      en: 'Original Japanese name',
    },
  },
  {
    key: 'meaning',
    label: {
      fr: 'Signification',
      en: 'Meaning',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: ['devil-fruit'],
    description: {
      fr: 'Signification du nom',
      en: 'Name meaning',
    },
  },
  {
    key: 'type',
    label: {
      fr: 'Type',
      en: 'Type',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: ['devil-fruit'],
    description: {
      fr: 'Type (Paramecia, Zoan, Logia)',
      en: 'Type (Paramecia, Zoan, Logia)',
    },
  },
  {
    key: 'user',
    label: {
      fr: 'Utilisateur',
      en: 'User',
    },
    type: 'entity-reference',
    targetType: 'character',
    required: false,
    appliesToTypes: ['devil-fruit'],
    description: {
      fr: 'Personnage possédant le fruit (peut évoluer avec chapter/episode, peut être null si aucun utilisateur)',
      en: 'Character who possesses the fruit (can evolve with chapter/episode, can be null if no user)',
    },
  },
  {
    key: 'awakened',
    label: {
      fr: 'Éveil',
      en: 'Awakening',
    },
    type: 'boolean',
    required: false,
    appliesToTypes: ['devil-fruit'],
    description: {
      fr: 'Le fruit a-t-il été éveillé ?',
      en: 'Has the fruit been awakened?',
    },
  },
  {
    key: 'techniques',
    label: {
      fr: 'Techniques',
      en: 'Techniques',
    },
    type: 'entity-reference-array',
    targetType: 'technique',
    required: false,
    appliesToTypes: ['devil-fruit'],
    description: {
      fr: 'Techniques associées à ce fruit',
      en: 'Techniques associated with this fruit',
    },
  },
] as const
