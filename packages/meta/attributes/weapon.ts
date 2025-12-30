import type { AttributeDefinition } from '../schemas'

/**
 * Weapon-specific attributes
 */

export const WEAPON_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: 'weaponType',
    label: {
      fr: 'Type d\'arme',
      en: 'Weapon type',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: ['weapon'],
    description: {
      fr: 'Type d\'arme (Sabre, Fusil, Pacifista, etc.)',
      en: 'Weapon type (Sword, Gun, Pacifista, etc.)',
    },
  },
  {
    key: 'grade',
    label: {
      fr: 'Grade',
      en: 'Grade',
    },
    type: 'translatable-text',
    required: false,
    appliesToTypes: ['weapon'],
    description: {
      fr: 'Grade de l\'arme (Suprême, Excellente, Bonne, etc.)',
      en: 'Weapon grade (Supreme, Excellent, Good, etc.)',
    },
  },
  {
    key: 'owner',
    label: {
      fr: 'Propriétaire',
      en: 'Owner',
    },
    type: 'entity-reference',
    targetType: 'character',
    required: false,
    appliesToTypes: ['weapon'],
    description: {
      fr: 'Personnage possédant l\'arme (peut évoluer avec chapter/episode)',
      en: 'Character owning the weapon (can evolve with chapter/episode)',
    },
  },
  {
    key: 'creator',
    label: {
      fr: 'Créateur',
      en: 'Creator',
    },
    type: 'entity-reference',
    targetType: 'character',
    required: false,
    appliesToTypes: ['weapon'],
    description: {
      fr: 'Personnage ayant créé l\'arme',
      en: 'Character who created the weapon',
    },
  },
  {
    key: 'cursed',
    label: {
      fr: 'Maudite',
      en: 'Cursed',
    },
    type: 'boolean',
    required: false,
    appliesToTypes: ['weapon'],
    description: {
      fr: 'L\'arme est-elle maudite ?',
      en: 'Is the weapon cursed?',
    },
  },
] as const
