import type { EntityType } from './schemas'

/**
 * All entity types supported by the wiki
 * Each type must have a corresponding attributes definition in meta/attributes/
 */

export const ENTITY_TYPES = [
  {
    id: 'character',
    label: {
      fr: 'Personnage',
      en: 'Character',
    },
    icon: 'user',
    description: {
      fr: 'Personnages de One Piece',
      en: 'One Piece characters',
    },
  },
  {
    id: 'crew',
    label: {
      fr: 'Équipage',
      en: 'Crew',
    },
    icon: 'users',
    description: {
      fr: 'Équipages de pirates et groupes',
      en: 'Pirate crews and groups',
    },
  },
  {
    id: 'chapter',
    label: {
      fr: 'Chapitre',
      en: 'Chapter',
    },
    icon: 'book-open',
    description: {
      fr: 'Chapitres du manga',
      en: 'Manga chapters',
    },
  },
  {
    id: 'episode',
    label: {
      fr: 'Épisode',
      en: 'Episode',
    },
    icon: 'film',
    description: {
      fr: 'Épisodes de l\'anime',
      en: 'Anime episodes',
    },
  },
  {
    id: 'arc',
    label: {
      fr: 'Arc',
      en: 'Arc',
    },
    icon: 'timeline',
    description: {
      fr: 'Arcs narratifs',
      en: 'Story arcs',
    },
  },
  {
    id: 'saga',
    label: {
      fr: 'Saga',
      en: 'Saga',
    },
    icon: 'book',
    description: {
      fr: 'Sagas regroupant plusieurs arcs',
      en: 'Sagas containing multiple arcs',
    },
  },
  {
    id: 'location',
    label: {
      fr: 'Lieu',
      en: 'Location',
    },
    icon: 'map-pin',
    description: {
      fr: 'Lieux et îles',
      en: 'Locations and islands',
    },
  },
  {
    id: 'technique',
    label: {
      fr: 'Technique',
      en: 'Technique',
    },
    icon: 'zap',
    description: {
      fr: 'Techniques de combat',
      en: 'Combat techniques',
    },
  },
  {
    id: 'devil-fruit',
    label: {
      fr: 'Fruit du Démon',
      en: 'Devil Fruit',
    },
    icon: 'apple',
    description: {
      fr: 'Fruits du Démon',
      en: 'Devil Fruits',
    },
  },
  {
    id: 'ship',
    label: {
      fr: 'Bateau',
      en: 'Ship',
    },
    icon: 'ship',
    description: {
      fr: 'Navires et bateaux',
      en: 'Ships and vessels',
    },
  },
  {
    id: 'weapon',
    label: {
      fr: 'Arme',
      en: 'Weapon',
    },
    icon: 'sword',
    description: {
      fr: 'Armes et équipements',
      en: 'Weapons and equipment',
    },
  },
  {
    id: 'alliance',
    label: {
      fr: 'Alliance',
      en: 'Alliance',
    },
    icon: 'handshake',
    description: {
      fr: 'Alliances entre équipages',
      en: 'Alliances between crews',
    },
  },
  {
    id: 'organization',
    label: {
      fr: 'Organisation',
      en: 'Organization',
    },
    icon: 'building',
    description: {
      fr: 'Organisations (Marine, Gouvernement, etc.)',
      en: 'Organizations (Marines, Government, etc.)',
    },
  },
] as const satisfies readonly EntityType[]

export type EntityTypeId = (typeof ENTITY_TYPES)[number]['id']

/**
 * Helper to get entity type by ID
 */
export function getEntityType(id: EntityTypeId): EntityType {
  const entityType = ENTITY_TYPES.find((type) => type.id === id)
  if (!entityType) {
    throw new Error(`Entity type not found: ${id}`)
  }
  return entityType
}

/**
 * Helper to check if an entity type exists
 */
export function isValidEntityType(id: string): id is EntityTypeId {
  return ENTITY_TYPES.some((type) => type.id === id)
}

/**
 * Entity types that support appearance tracking
 * All types except chapter and episode
 */
export const ENTITY_TYPES_WITH_APPEARANCES: readonly EntityTypeId[] = [
  'character',
  'crew',
  'arc',
  'saga',
  'location',
  'technique',
  'devil-fruit',
  'ship',
  'weapon',
  'alliance',
  'organization',
] as const

/**
 * Helper to check if an entity type supports appearance tracking
 */
export function supportsAppearances(entityType: string): boolean {
  return ENTITY_TYPES_WITH_APPEARANCES.includes(entityType as EntityTypeId)
}
