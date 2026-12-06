import {
  DEFAULT_PREFERENCES,
  STORAGE_KEY_PREFS,
} from '../constants/profile.constants';
import { profilePreferencesSchema } from '../schemas/profile.schemas';
import type { ProfilePreferences } from '../types/profile.types';

export function loadProfilePreferences(): ProfilePreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFS);

    if (!raw) {
      return { ...DEFAULT_PREFERENCES };
    }

    const parsed = profilePreferencesSchema.safeParse(JSON.parse(raw));

    return parsed.success ? parsed.data : { ...DEFAULT_PREFERENCES };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function saveProfilePreferences(prefs: ProfilePreferences): void {
  localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(prefs));
}
