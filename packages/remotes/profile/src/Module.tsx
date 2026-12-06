import { useState } from 'react';
import { PreferencesForm } from './components/PreferencesForm';
import type {
  ProfileModuleProps,
  ProfilePreferences,
} from './types/profile.types';
import {
  loadProfilePreferences,
  saveProfilePreferences,
} from './utils/profile.utils';

export default function ProfileModule({ onNavigate }: ProfileModuleProps) {
  const [preferences, setPreferences] = useState<ProfilePreferences>(() =>
    loadProfilePreferences(),
  );

  const handleSave = (next: ProfilePreferences) => {
    saveProfilePreferences(next);
    setPreferences(next);
  };

  const go = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.assign(path);
  };

  return (
    <section className='space-y-4'>
      <div className='flex items-center justify-between'>
        <div>
          <h2 className='text-lg font-bold text-slate-900'>
            Профіль користувача
          </h2>
          <p className='text-xs text-slate-500'>
            Мікрофронтенд Profile · локальні налаштування читання
          </p>
        </div>
        <button
          type='button'
          onClick={() => go('/feed')}
          className='rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100'
        >
          Назад до стрічки
        </button>
      </div>

      <PreferencesForm initialValue={preferences} onSave={handleSave} />
    </section>
  );
}
