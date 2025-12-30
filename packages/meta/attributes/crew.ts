import type { AttributeDefinition } from '../schemas'

/**
 * Crew-specific attributes
 */

export const CREW_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'captain',
    label: {
      fr: 'Capitaine',
      en: 'Captain',
    },
    type: 'entity-reference',
    targetType: 'character',
    required: false,
    appliesToTypes: ['crew'],
    description: {
      fr: 'Capitaine de l\'équipage',
      en: 'Crew captain',
    },
  },
  {
    key: 'member',
    label: {
      fr: 'Membre',
      en: 'Member',
    },
    type: 'entity-reference',
    targetType: 'character',
    required: false,
    appliesToTypes: ['crew'],
    description: {
      fr: 'Membre de l\'équipage (utiliser plusieurs entrées avec chapter/episode pour l\'historique)',
      en: 'Crew member (use multiple entries with chapter/episode for history)',
    },
  },
  {
    key: 'ship',
    label: {
      fr: 'Navire',
      en: 'Ship',
    },
    type: 'entity-reference',
    targetType: 'ship',
    required: false,
    appliesToTypes: ['crew'],
    description: {
      fr: 'Navire principal',
      en: 'Main ship',
    },
  },
  {
    key: 'totalBounty',
    label: {
      fr: 'Prime totale',
      en: 'Total bounty',
    },
    type: 'number',
    required: false,
    appliesToTypes: ['crew'],
    description: {
      fr: 'Prime totale de l\'équipage',
      en: 'Total crew bounty',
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
    appliesToTypes: ['crew'],
    description: {
      fr: 'Statut actuel (actif, dissous, etc.)',
      en: 'Current status (active, disbanded, etc.)',
    },
  },
  {
    key: 'affiliations',
    label: {
      fr: 'Affiliations',
      en: 'Affiliations',
    },
    type: 'entity-reference-array',
    targetType: 'organization',
    required: false,
    appliesToTypes: ['crew'],
    description: {
      fr: 'Organisations affiliées',
      en: 'Affiliated organizations',
    },
  },
  {
    key: 'alliances',
    label: {
      fr: 'Alliances',
      en: 'Alliances',
    },
    type: 'entity-reference-array',
    targetType: 'alliance',
    required: false,
    appliesToTypes: ['crew'],
    description: {
      fr: 'Alliances avec d\'autres équipages',
      en: 'Alliances with other crews',
    },
  },
] as const
