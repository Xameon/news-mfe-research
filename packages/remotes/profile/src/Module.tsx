import './index.css';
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
    <section aria-labelledby='profile-title' className='space-y-8'>
      <header className='flex flex-wrap items-end justify-between gap-5 border-b border-stone-300 pb-6'>
        <div>
          <p className='mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-red-800'>
            Ваш простір
          </p>
          <h1
            id='profile-title'
            className='font-serif text-4xl font-semibold tracking-[-0.045em] text-stone-950'
          >
            Профіль користувача
          </h1>
          <p className='mt-2 text-sm text-stone-500'>
            Налаштуйте власний ритм читання.
          </p>
        </div>
        <button
          type='button'
          onClick={() => go('/feed')}
          className='pb-1 text-sm text-stone-600 transition-colors hover:text-red-900'
        >
          Назад до стрічки
        </button>
      </header>

      <PreferencesForm initialValue={preferences} onSave={handleSave} />
    </section>
  );
}
