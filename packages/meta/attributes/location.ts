import type { AttributeDefinition } from '../schemas'

/**
 * Location-specific attributes
 */

export const LOCATION_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'locationType',
    label: {
      fr: 'Type de lieu',
      en: 'Location type',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: ['location'],
    description: {
      fr: 'Type de lieu (île, mer, ville, pays, etc.)',
      en: 'Location type (island, sea, city, country, etc.)',
    },
  },
  {
    key: 'region',
    label: {
      fr: 'Région',
      en: 'Region',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: ['location'],
    description: {
      fr: 'Région (East Blue, Grand Line, New World, etc.)',
      en: 'Region (East Blue, Grand Line, New World, etc.)',
    },
  },
  {
    key: 'parentLocation',
    label: {
      fr: 'Lieu parent',
      en: 'Parent location',
    },
    type: 'entity-reference',
    targetType: 'location',
    required: false,
    appliesToTypes: ['location'],
    description: {
      fr: 'Lieu englobant (ex: une ville dans une île)',
      en: 'Parent location (eg: a city within an island)',
    },
  },
  {
    key: 'notableResidents',
    label: {
      fr: 'Résidents notables',
      en: 'Notable residents',
    },
    type: 'entity-reference-array',
    targetType: 'character',
    required: false,
    appliesToTypes: ['location'],
    description: {
      fr: 'Personnages originaires ou résidents du lieu',
      en: 'Characters from or residing in this location',
    },
  },
  {
    key: 'arc',
    label: {
      fr: 'Arc associé',
      en: 'Associated arc',
    },
    type: 'entity-reference',
    targetType: 'arc',
    required: false,
    appliesToTypes: ['location'],
    description: {
      fr: 'Arc principal se déroulant dans ce lieu',
      en: 'Main arc taking place in this location',
    },
  },
  {
    key: 'rulingOrganization',
    label: {
      fr: 'Organisation dirigeante',
      en: 'Ruling organization',
    },
    type: 'entity-reference',
    targetType: 'organization',
    required: false,
    appliesToTypes: ['location'],
    description: {
      fr: 'Organisation qui contrôle le lieu',
      en: 'Organization controlling the location',
    },
  },
] as const
