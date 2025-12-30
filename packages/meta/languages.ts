/**
 * Supported languages for the wiki
 * Add new languages here to enable them across the entire application
 */

export const LANGUAGES = ['fr', 'en'] as const

export type Language = (typeof LANGUAGES)[number]

/**
 * Language labels for UI display
 */
export const LANGUAGE_LABELS: Record<Language, string> = {
  fr: 'Français',
  en: 'English',
}

/**
 * Default language for the application
 */
export const DEFAULT_LANGUAGE: Language = 'fr'
