import type { AttributeDefinition } from '../schemas'

/**
 * Episode-specific attributes
 */

export const EPISODE_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'number',
    label: {
      fr: 'Numéro',
      en: 'Number',
    },
    type: 'number',
    required: true,
    appliesToTypes: ['episode'],
    description: {
      fr: 'Numéro de l\'épisode',
      en: 'Episode number',
    },
  },
  {
    key: 'title',
    label: {
      fr: 'Titre',
      en: 'Title',
    },
    type: 'translatable-text',
    required: true,
    appliesToTypes: ['episode'],
    description: {
      fr: 'Titre de l\'épisode',
      en: 'Episode title',
    },
  },
  {
    key: 'airDate',
    label: {
      fr: 'Date de diffusion',
      en: 'Air date',
    },
    type: 'date',
    required: false,
    appliesToTypes: ['episode'],
    description: {
      fr: 'Date de première diffusion',
      en: 'First air date',
    },
  },
  {
    key: 'arc',
    label: {
      fr: 'Arc',
      en: 'Arc',
    },
    type: 'entity-reference',
    targetType: 'arc',
    required: false,
    appliesToTypes: ['episode'],
    description: {
      fr: 'Arc narratif associé',
      en: 'Associated story arc',
    },
  },
  {
    key: 'chapters',
    label: {
      fr: 'Chapitres adaptés',
      en: 'Adapted chapters',
    },
    type: 'entity-reference-array',
    targetType: 'chapter',
    required: false,
    appliesToTypes: ['episode'],
    description: {
      fr: 'Chapitres du manga adaptés',
      en: 'Manga chapters adapted',
    },
  },
  {
    key: 'isFiller',
    label: {
      fr: 'Épisode filler',
      en: 'Filler episode',
    },
    type: 'boolean',
    required: false,
    appliesToTypes: ['episode'],
    description: {
      fr: 'Indique si l\'épisode est un filler',
      en: 'Indicates if episode is filler',
    },
  },
] as const
