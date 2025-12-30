import type { AttributeDefinition } from '../schemas'

/**
 * Saga-specific attributes
 */

export const SAGA_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'title',
    label: {
      fr: 'Titre',
      en: 'Title',
    },
    type: 'translatable-text',
    required: true,
    appliesToTypes: ['saga'],
    description: {
      fr: 'Titre de la saga',
      en: 'Saga title',
    },
  },
  {
    key: 'arcs',
    label: {
      fr: 'Arcs',
      en: 'Arcs',
    },
    type: 'entity-reference-array',
    targetType: 'arc',
    required: false,
    appliesToTypes: ['saga'],
    description: {
      fr: 'Arcs composant cette saga',
      en: 'Arcs composing this saga',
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
    appliesToTypes: ['saga'],
    description: {
      fr: 'Premier chapitre de la saga',
      en: 'First chapter of the saga',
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
    appliesToTypes: ['saga'],
    description: {
      fr: 'Dernier chapitre de la saga',
      en: 'Last chapter of the saga',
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
    appliesToTypes: ['saga'],
    description: {
      fr: 'Premier épisode de la saga',
      en: 'First episode of the saga',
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
    appliesToTypes: ['saga'],
    description: {
      fr: 'Dernier épisode de la saga',
      en: 'Last episode of the saga',
    },
  },
] as const
