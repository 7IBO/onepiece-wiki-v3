import type { AttributeDefinition } from '../schemas'

/**
 * Arc-specific attributes
 */

export const ARC_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'title',
    label: {
      fr: 'Titre',
      en: 'Title',
    },
    type: 'translatable-text',
    required: true,
    appliesToTypes: ['arc'],
    description: {
      fr: 'Titre de l\'arc',
      en: 'Arc title',
    },
  },
  {
    key: 'saga',
    label: {
      fr: 'Saga',
      en: 'Saga',
    },
    type: 'entity-reference',
    targetType: 'saga',
    required: false,
    appliesToTypes: ['arc'],
    description: {
      fr: 'Saga parente',
      en: 'Parent saga',
    },
  },
  {
    key: 'chapterStart',
    label: {
      fr: 'Chapitre de début',
      en: 'Starting chapter',
    },
    type: 'entity-reference',
    targetType: 'chapter',
    required: false,
    appliesToTypes: ['arc'],
    description: {
      fr: 'Premier chapitre de l\'arc',
      en: 'First chapter of the arc',
    },
  },
  {
    key: 'chapterEnd',
    label: {
      fr: 'Chapitre de fin',
      en: 'Ending chapter',
    },
    type: 'entity-reference',
    targetType: 'chapter',
    required: false,
    appliesToTypes: ['arc'],
    description: {
      fr: 'Dernier chapitre de l\'arc',
      en: 'Last chapter of the arc',
    },
  },
  {
    key: 'episodeStart',
    label: {
      fr: 'Épisode de début',
      en: 'Starting episode',
    },
    type: 'entity-reference',
    targetType: 'episode',
    required: false,
    appliesToTypes: ['arc'],
    description: {
      fr: 'Premier épisode de l\'arc',
      en: 'First episode of the arc',
    },
  },
  {
    key: 'episodeEnd',
    label: {
      fr: 'Épisode de fin',
      en: 'Ending episode',
    },
    type: 'entity-reference',
    targetType: 'episode',
    required: false,
    appliesToTypes: ['arc'],
    description: {
      fr: 'Dernier épisode de l\'arc',
      en: 'Last episode of the arc',
    },
  },
  {
    key: 'mainLocation',
    label: {
      fr: 'Lieu principal',
      en: 'Main location',
    },
    type: 'entity-reference',
    targetType: 'location',
    required: false,
    appliesToTypes: ['arc'],
    description: {
      fr: 'Lieu principal de l\'arc',
      en: 'Main location of the arc',
    },
  },
] as const
