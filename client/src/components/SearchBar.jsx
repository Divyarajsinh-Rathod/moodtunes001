import { useState, useEffect, useId, useRef } from 'react';

export default function SearchBar({
  value = '',
  onSearch,
  placeholder = 'Search songs, artists, or albums...',
  label = 'Search',
  delay = 350,
}) {
  const [inputValue, setInputValue] = useState(value);
  const inputId = useId();
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    if (inputValue === value) return undefined;
    const timer = setTimeout(() => {
      onSearchRef.current?.(inputValue);
    }, delay);

    return () => clearTimeout(timer);
  }, [inputValue, value, delay]);

  const handleClear = () => {
    setInputValue('');
    onSearchRef.current?.('');
  };

  return (
    <div className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <span
        className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-neutral-400"
        aria-hidden="true"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
          />
        </svg>
      </span>
      <input
        id={inputId}
        type="search"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-white/10 bg-[#181818] py-2.5 pl-10 pr-9 text-sm text-white placeholder-neutral-500 focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/50"
      />
      {inputValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute inset-y-0 right-3 flex items-center text-xs text-neutral-400 hover:text-white focus:outline-none"
        >
          ✕
        </button>
      )}
    </div>
  );
}
