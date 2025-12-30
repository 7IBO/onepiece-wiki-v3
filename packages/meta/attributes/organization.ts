import type { AttributeDefinition } from '../schemas'

/**
 * Organization-specific attributes
 */

export const ORGANIZATION_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'organizationType',
    label: {
      fr: 'Type d\'organisation',
      en: 'Organization type',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: ['organization'],
    description: {
      fr: 'Type (Marine, Gouvernement, Révolutionnaires, etc.)',
      en: 'Type (Marines, Government, Revolutionaries, etc.)',
    },
  },
  {
    key: 'leader',
    label: {
      fr: 'Chef',
      en: 'Leader',
    },
    type: 'entity-reference',
    targetType: 'character',
    required: false,
    appliesToTypes: ['organization'],
    description: {
      fr: 'Dirigeant principal',
      en: 'Main leader',
    },
  },
  {
    key: 'members',
    label: {
      fr: 'Membres',
      en: 'Members',
    },
    type: 'entity-reference-array',
    targetType: 'character',
    required: false,
    appliesToTypes: ['organization'],
    description: {
      fr: 'Membres de l\'organisation',
      en: 'Organization members',
    },
  },
  {
    key: 'formerMembers',
    label: {
      fr: 'Anciens membres',
      en: 'Former members',
    },
    type: 'entity-reference-array',
    targetType: 'character',
    required: false,
    appliesToTypes: ['organization'],
    description: {
      fr: 'Anciens membres de l\'organisation',
      en: 'Former organization members',
    },
  },
  {
    key: 'headquarters',
    label: {
      fr: 'Quartier général',
      en: 'Headquarters',
    },
    type: 'entity-reference',
    targetType: 'location',
    required: false,
    appliesToTypes: ['organization'],
    description: {
      fr: 'Lieu du quartier général',
      en: 'Headquarters location',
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
    appliesToTypes: ['organization'],
    description: {
      fr: 'Statut actuel (active, dissoute, etc.)',
      en: 'Current status (active, disbanded, etc.)',
    },
  },
  {
    key: 'affiliatedCrews',
    label: {
      fr: 'Équipages affiliés',
      en: 'Affiliated crews',
    },
    type: 'entity-reference-array',
    targetType: 'crew',
    required: false,
    appliesToTypes: ['organization'],
    description: {
      fr: 'Équipages affiliés à l\'organisation',
      en: 'Crews affiliated with the organization',
    },
  },
] as const
