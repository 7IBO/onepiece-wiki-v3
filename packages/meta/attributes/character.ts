import type { AttributeDefinition } from "../schemas";

/**
 * Character-specific attributes
 */

export const CHARACTER_ATTRIBUTES: readonly AttributeDefinition[] = [
  {
    key: "bounty",
    label: {
      fr: "Prime",
      en: "Bounty",
    },
    type: "number",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Prime actuelle en berrys",
      en: "Current bounty in berries",
    },
  },
  {
    key: "age",
    label: {
      fr: "Âge",
      en: "Age",
    },
    type: "number",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Âge du personnage",
      en: "Character age",
    },
  },
  {
    key: "birthday",
    label: {
      fr: "Anniversaire",
      en: "Birthday",
    },
    type: "date",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Date d'anniversaire",
      en: "Birthday date",
    },
  },
  {
    key: "height",
    label: {
      fr: "Taille",
      en: "Height",
    },
    type: "translatable-text",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Taille du personnage",
      en: "Character height",
    },
  },
  {
    key: "status",
    label: {
      fr: "Statut",
      en: "Status",
    },
    type: "translatable-text",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Statut vital (vivant, décédé, inconnu)",
      en: "Vital status (alive, deceased, unknown)",
    },
  },
  {
    key: "crew",
    label: {
      fr: "Équipage",
      en: "Crew",
    },
    type: "entity-reference",
    targetType: "crew",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Équipage (peut évoluer avec chapter/episode)",
      en: "Crew (can evolve with chapter/episode)",
    },
  },
  {
    key: "occupation",
    label: {
      fr: "Occupation",
      en: "Occupation",
    },
    type: "translatable-text-array",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Rôles et occupations",
      en: "Roles and occupations",
    },
  },
  {
    key: "devilFruit",
    label: {
      fr: "Fruits du Démon",
      en: "Devil Fruits",
    },
    type: "entity-reference-array",
    targetType: "devil-fruit",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Fruits du Démon consommés (peut évoluer avec chapter/episode pour les cas comme Barbe Noire)",
      en: "Devil Fruits consumed (can evolve with chapter/episode for cases like Blackbeard)",
    },
  },
  {
    key: "haki",
    label: {
      fr: "Haki",
      en: "Haki",
    },
    type: "translatable-text-array",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Types de Haki maîtrisés",
      en: "Types of Haki mastered",
    },
  },
  {
    key: "techniques",
    label: {
      fr: "Techniques",
      en: "Techniques",
    },
    type: "entity-reference-array",
    targetType: "technique",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Techniques de combat connues",
      en: "Known combat techniques",
    },
  },
  {
    key: "weapons",
    label: {
      fr: "Armes",
      en: "Weapons",
    },
    type: "entity-reference-array",
    targetType: "weapon",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Armes utilisées",
      en: "Weapons used",
    },
  },
  {
    key: "origin",
    label: {
      fr: "Origine",
      en: "Origin",
    },
    type: "entity-reference",
    targetType: "location",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Lieu d'origine",
      en: "Place of origin",
    },
  },
  {
    key: "affiliations",
    label: {
      fr: "Affiliations",
      en: "Affiliations",
    },
    type: "entity-reference-array",
    targetType: "organization",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Organisations affiliées",
      en: "Affiliated organizations",
    },
  },
  {
    key: "bloodType",
    label: {
      fr: "Groupe sanguin",
      en: "Blood type",
    },
    type: "translatable-text",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Groupe sanguin du personnage",
      en: "Character blood type",
    },
  },
  {
    key: "epithet",
    label: {
      fr: "Épithète",
      en: "Epithet",
    },
    type: "translatable-text",
    required: false,
    appliesToTypes: ["character"],
    description: {
      fr: "Surnom officiel ou titre",
      en: "Official nickname or title",
    },
  },
] as const;
