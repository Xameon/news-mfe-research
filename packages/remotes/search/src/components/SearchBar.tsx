import { QUICK_TAGS } from '../constants/search.constants';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export function SearchBar({ value, onChange, onClear }: SearchBarProps) {
  return (
    <div className='space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs'>
      <div className='flex gap-2'>
        <input
          type='search'
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder='Пошук новин за заголовком або змістом...'
          className='w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
        />
        {value && (
          <button
            type='button'
            onClick={onClear}
            className='rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50'
          >
            Очистити
          </button>
        )}
      </div>
      <div className='flex flex-wrap items-center gap-1.5'>
        <span className='text-xs text-slate-400'>Швидкі запити:</span>
        {QUICK_TAGS.map((tag) => (
          <button
            key={tag}
            type='button'
            onClick={() => onChange(tag)}
            className='rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700'
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}
