import type { AttributeDefinition } from '../schemas'

/**
 * Chapter-specific attributes
 */

export const CHAPTER_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'number',
    label: {
      fr: 'Numéro',
      en: 'Number',
    },
    type: 'number',
    required: true,
    appliesToTypes: ['chapter'],
    description: {
      fr: 'Numéro du chapitre',
      en: 'Chapter number',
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
    appliesToTypes: ['chapter'],
    description: {
      fr: 'Titre du chapitre',
      en: 'Chapter title',
    },
  },
  {
    key: 'releaseDate',
    label: {
      fr: 'Date de sortie',
      en: 'Release date',
    },
    type: 'date',
    required: false,
    appliesToTypes: ['chapter'],
    description: {
      fr: 'Date de publication',
      en: 'Publication date',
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
    appliesToTypes: ['chapter'],
    description: {
      fr: 'Arc narratif associé',
      en: 'Associated story arc',
    },
  },
  {
    key: 'coverStory',
    label: {
      fr: 'Histoire de couverture',
      en: 'Cover story',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: ['chapter'],
    description: {
      fr: 'Description de l\'histoire de couverture',
      en: 'Cover story description',
    },
  },
] as const
