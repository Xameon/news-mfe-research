import { useState } from 'react';
import { CATEGORIES } from '../constants/profile.constants';
import { profilePreferencesSchema } from '../schemas/profile.schemas';
import type { ProfilePreferences } from '../types/profile.types';

interface PreferencesFormProps {
  initialValue: ProfilePreferences;
  onSave: (value: ProfilePreferences) => void;
}

export function PreferencesForm({
  initialValue,
  onSave,
}: PreferencesFormProps) {
  const [form, setForm] = useState<ProfilePreferences>(initialValue);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    const parsed = profilePreferencesSchema.safeParse(form);

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Перевірте поля форми');
      return;
    }

    setErrorMsg(null);
    onSave(parsed.data);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='max-w-2xl divide-y divide-stone-300 border-y border-stone-300'
    >
      <div>
        <label
          htmlFor='display-name'
          className='block pt-6 font-mono text-[10px] uppercase tracking-[0.15em] text-stone-500'
        >
          Імʼя користувача
        </label>
        <input
          id='display-name'
          type='text'
          value={form.displayName}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, displayName: e.target.value }))
          }
          className='mt-2 w-full border-b border-stone-300 bg-transparent py-3 font-serif text-xl text-stone-950 outline-none transition focus:border-red-800'
        />
      </div>

      <div>
        <label
          htmlFor='preferred-category'
          className='block pt-6 font-mono text-[10px] uppercase tracking-[0.15em] text-stone-500'
        >
          Пріоритетна рубрика
        </label>
        <select
          id='preferred-category'
          value={form.preferredCategory}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, preferredCategory: e.target.value }))
          }
          className='mt-2 w-full border-b border-stone-300 bg-transparent py-3 font-serif text-xl text-stone-950 outline-none transition focus:border-red-800'
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <label className='flex items-center gap-3 py-6 text-sm text-stone-700'>
        <input
          type='checkbox'
          checked={form.digestEnabled}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, digestEnabled: e.target.checked }))
          }
          className='h-4 w-4 accent-red-800'
        />
        <span>Отримувати щоденний дайджест</span>
      </label>

      {errorMsg && (
        <p
          role='alert'
          className='border-l-2 border-red-800 px-3 text-sm text-red-900'
        >
          {errorMsg}
        </p>
      )}

      <div className='flex items-center gap-4 py-6'>
        <button
          type='submit'
          className='bg-stone-900 px-5 py-3 text-sm font-medium text-stone-50 transition-colors hover:bg-red-900'
        >
          Зберегти налаштування
        </button>
        {savedNotice && (
          <span
            role='status'
            className='font-mono text-xs uppercase tracking-wider text-red-900'
          >
            Збережено
          </span>
        )}
      </div>
    </form>
  );
}
