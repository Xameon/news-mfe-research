interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export function SearchBar({ value, onChange, onClear }: SearchBarProps) {
  return (
    <div className='flex items-center border-b-2 border-stone-800'>
      <input
        type='text'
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
  );
}
