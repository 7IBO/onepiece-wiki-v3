import type { AttributeDefinition } from '../schemas'

/**
 * Alliance-specific attributes
 */

export const ALLIANCE_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'allianceName',
    label: {
      fr: 'Nom de l\'alliance',
      en: 'Alliance name',
    },
    type: 'translatable-text',
    required: true,
    appliesToTypes: ['alliance'],
    description: {
      fr: 'Nom de l\'alliance',
      en: 'Alliance name',
    },
  },
  {
    key: 'memberCrews',
    label: {
      fr: 'Équipages membres',
      en: 'Member crews',
    },
    type: 'entity-reference-array',
    targetType: 'crew',
    required: false,
    appliesToTypes: ['alliance'],
    description: {
      fr: 'Équipages faisant partie de l\'alliance',
      en: 'Crews part of the alliance',
    },
  },
  {
    key: 'leaders',
    label: {
      fr: 'Dirigeants',
      en: 'Leaders',
    },
    type: 'entity-reference-array',
    targetType: 'character',
    required: false,
    appliesToTypes: ['alliance'],
    description: {
      fr: 'Personnages dirigeant l\'alliance',
      en: 'Characters leading the alliance',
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
    appliesToTypes: ['alliance'],
    description: {
      fr: 'Statut actuel (active, dissoute, etc.)',
      en: 'Current status (active, disbanded, etc.)',
    },
  },
  {
    key: 'formedDuring',
    label: {
      fr: 'Formée durant',
      en: 'Formed during',
    },
    type: 'entity-reference',
    targetType: 'arc',
    required: false,
    appliesToTypes: ['alliance'],
    description: {
      fr: 'Arc durant lequel l\'alliance s\'est formée',
      en: 'Arc during which the alliance was formed',
    },
  },
] as const
