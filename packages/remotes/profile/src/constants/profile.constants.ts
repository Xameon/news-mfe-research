export const STORAGE_KEY_PREFS = 'mfe_profile_preferences_v1';

export const DEFAULT_PREFERENCES = {
  displayName: 'Читач порталу',
  digestEnabled: true,
  preferredCategory: 'Технології',
} as const;

export const CATEGORIES = [
  'Технології',
  'Наука',
  'Економіка',
  'Суспільство',
] as const;
