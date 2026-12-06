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
      className='space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs'
    >
      <div>
        <label className='block text-xs font-medium text-slate-700'>
          Імʼя користувача
        </label>
        <input
          type='text'
          value={form.displayName}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, displayName: e.target.value }))
          }
          className='mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500'
        />
      </div>

      <div>
        <label className='block text-xs font-medium text-slate-700'>
          Пріоритетна рубрика
        </label>
        <select
          value={form.preferredCategory}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, preferredCategory: e.target.value }))
          }
          className='mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500'
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <label className='flex items-center gap-2.5 text-sm text-slate-700'>
        <input
          type='checkbox'
          checked={form.digestEnabled}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, digestEnabled: e.target.checked }))
          }
          className='h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500'
        />
        <span>Отримувати щоденний дайджест</span>
      </label>

      {errorMsg && (
        <p className='text-xs font-medium text-rose-600'>{errorMsg}</p>
      )}

      <div className='flex items-center gap-3 pt-1'>
        <button
          type='submit'
          className='rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700'
        >
          Зберегти налаштування
        </button>
        {savedNotice && (
          <span className='text-xs font-medium text-emerald-600'>
            Збережено
          </span>
        )}
      </div>
    </form>
  );
}
