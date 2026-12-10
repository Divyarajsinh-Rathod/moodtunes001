export default function FilterSortBar({
  genres = [],
  selectedGenre = 'all',
  onGenreChange,
  moods = [],
  selectedMood = 'all',
  onMoodChange,
  languages = [],
  selectedLanguage = 'all',
  onLanguageChange,
  showStatusFilter = false,
  selectedStatus = 'all',
  onStatusChange,
  sortOptions = [],
  sortValue = '',
  onSortChange,
  sortOrder = 'desc',
  onOrderToggle,
  onReset,
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#181818] p-3">
      {moods.length > 0 && (
        <div className="flex items-center gap-2">
          <label htmlFor="filter-mood" className="text-xs font-semibold text-neutral-400">
            Mood
          </label>
          <select
            id="filter-mood"
            value={selectedMood}
            onChange={(e) => onMoodChange?.(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#121212] px-3 py-1.5 text-xs font-medium text-white focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/40"
          >
            <option value="all">All Moods</option>
            {moods.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      )}

      {genres.length > 0 && (
        <div className="flex items-center gap-2">
          <label htmlFor="filter-genre" className="text-xs font-semibold text-neutral-400">
            Genre
          </label>
          <select
            id="filter-genre"
            value={selectedGenre}
            onChange={(e) => onGenreChange?.(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#121212] px-3 py-1.5 text-xs font-medium text-white focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/40"
          >
            <option value="all">All Genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      )}

      {languages.length > 0 && (
        <div className="flex items-center gap-2">
          <label htmlFor="filter-language" className="text-xs font-semibold text-neutral-400">
            Language
          </label>
          <select
            id="filter-language"
            value={selectedLanguage}
            onChange={(e) => onLanguageChange?.(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#121212] px-3 py-1.5 text-xs font-medium text-white focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/40"
          >
            <option value="all">All Languages</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      )}

      {showStatusFilter && (
        <div className="flex items-center gap-2">
          <label htmlFor="filter-status" className="text-xs font-semibold text-neutral-400">
            Status
          </label>
          <select
            id="filter-status"
            value={selectedStatus}
            onChange={(e) => onStatusChange?.(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#121212] px-3 py-1.5 text-xs font-medium text-white focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/40"
          >
            <option value="all">All</option>
            <option value="saved">Saved</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      )}

      {sortOptions.length > 0 && (
        <div className="flex items-center gap-2">
          <label htmlFor="sort-field" className="text-xs font-semibold text-neutral-400">
            Sort
          </label>
          <select
            id="sort-field"
            value={sortValue}
            onChange={(e) => onSortChange?.(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#121212] px-3 py-1.5 text-xs font-medium text-white focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/40"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onOrderToggle}
            aria-label={`Sort order: ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}. Click to toggle.`}
            className="rounded-lg border border-white/10 bg-[#121212] px-2.5 py-1.5 text-xs font-semibold text-neutral-200 hover:bg-[#282828] focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
          >
            {sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}
          </button>
        </div>
      )}

      {typeof onReset === 'function' && (
        <button
          type="button"
          onClick={onReset}
          className="ml-auto rounded-lg px-2.5 py-1.5 text-xs font-semibold text-neutral-400 hover:bg-[#282828] hover:text-white transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
        >
          Reset
        </button>
      )}
    </div>
  );
}
