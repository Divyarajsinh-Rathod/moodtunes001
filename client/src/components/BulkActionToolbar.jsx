export default function BulkActionToolbar({
  selectedCount = 0,
  totalCount = 0,
  onSelectAll,
  onClearSelection,
  onBulkRemove,
  loading = false,
}) {
  if (selectedCount <= 0) return null;

  return (
    <div
      role="region"
      aria-label="Bulk selection actions"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1DB954]/50 bg-[#13261a] px-4 py-3 text-sm shadow-lg"
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#1DB954] px-2 text-xs font-bold text-black">
          {selectedCount}
        </span>
        <span className="font-semibold text-white">
          {selectedCount} {selectedCount === 1 ? 'track' : 'tracks'} selected
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {selectedCount < totalCount && (
          <button
            type="button"
            onClick={onSelectAll}
            className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-neutral-200 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
          >
            Select all ({totalCount})
          </button>
        )}
        <button
          type="button"
          onClick={onClearSelection}
          className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-neutral-200 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
        >
          Clear
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onBulkRemove}
          className="rounded-full bg-red-600 px-4 py-1 text-xs font-bold text-white hover:bg-red-500 disabled:opacity-50 transition focus:outline-none focus:ring-2 focus:ring-white"
        >
          {loading ? 'Removing...' : `Remove Selected (${selectedCount})`}
        </button>
      </div>
    </div>
  );
}
