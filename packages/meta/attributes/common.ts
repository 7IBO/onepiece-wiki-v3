import type { AttributeDefinition } from '../schemas'

/**
 * Common attributes shared across multiple entity types
 */

export const COMMON_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'name',
    label: {
      fr: 'Nom',
      en: 'Name',
    },
    type: 'translatable-text',
    required: true,
    appliesToTypes: [
      'character',
      'crew',
      'location',
      'technique',
      'devil-fruit',
      'ship',
      'weapon',
      'alliance',
      'organization',
    ],
    description: {
      fr: 'Nom principal de l\'entité',
      en: 'Main name of the entity',
    },
  },
  {
    key: 'alias',
    label: {
      fr: 'Alias',
      en: 'Alias',
    },
    type: 'translatable-text-array',
    required: false,
    appliesToTypes: [
      'character',
      'crew',
      'location',
      'devil-fruit',
      'ship',
      'organization',
    ],
    description: {
      fr: 'Surnoms et autres noms',
      en: 'Nicknames and other names',
    },
  },
  {
    key: 'description',
    label: {
      fr: 'Description',
      en: 'Description',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: [
      'character',
      'crew',
      'location',
      'technique',
      'devil-fruit',
      'ship',
      'weapon',
      'alliance',
      'organization',
      'arc',
    ],
    description: {
      fr: 'Description détaillée',
      en: 'Detailed description',
    },
  },
  {
    key: 'image',
    label: {
      fr: 'Image',
      en: 'Image',
    },
    type: 'url',
    required: false,
    appliesToTypes: [
      'character',
      'crew',
      'location',
      'devil-fruit',
      'ship',
      'weapon',
      'organization',
    ],
    description: {
      fr: 'URL de l\'image principale',
      en: 'Main image URL',
    },
  },
] as const
