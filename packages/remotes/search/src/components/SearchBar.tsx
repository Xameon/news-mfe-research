import { QUICK_TAGS } from '../constants/search.constants';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export function SearchBar({ value, onChange, onClear }: SearchBarProps) {
  return (
    <div className='space-y-4 border-b border-stone-300 pb-6'>
      <div className='flex items-center border-b-2 border-stone-800'>
        <input
          type='search'
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder='Пошук новин за заголовком або змістом...'
          aria-label='Пошук новин за заголовком або змістом'
          className='w-full bg-transparent py-4 text-lg text-stone-950 outline-none placeholder:font-serif placeholder:text-stone-400 focus:placeholder:text-stone-300 sm:text-xl'
        />
        {value && (
          <button
            type='button'
            onClick={onClear}
            className='shrink-0 px-3 py-2 text-xs text-stone-500 hover:text-red-900'
          >
            Очистити
          </button>
        )}
      </div>
      <div className='flex flex-wrap items-center gap-1.5'>
        <span className='mr-1 font-mono text-[10px] uppercase tracking-[0.13em] text-stone-400'>
          Теми:
        </span>
        {QUICK_TAGS.map((tag) => (
          <button
            key={tag}
            type='button'
            onClick={() => onChange(tag)}
            className='border-b border-transparent px-1 py-1 text-xs text-stone-600 transition-colors hover:border-red-800 hover:text-red-900'
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}
