import { Link } from 'react-router-dom';
import { MusicNoteIcon } from './Icons';

export default function EmptyState({
  icon = null,
  title = 'Nothing here yet',
  description = 'Try adjusting your filters or explore moods to discover tracks.',
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#181818] px-6 py-12 text-center">
      <div
        className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#242424] text-[#1DB954]"
        aria-hidden="true"
      >
        {icon || <MusicNoteIcon className="h-6 w-6" />}
      </div>
      <h3 className="text-lg font-bold text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-neutral-400">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-5 inline-flex items-center rounded-full bg-[#1DB954] px-5 py-2 text-sm font-bold text-black hover:bg-[#1ED760] transition focus:outline-none focus:ring-2 focus:ring-white"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionTo && typeof onAction === 'function' && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center rounded-full bg-[#1DB954] px-5 py-2 text-sm font-bold text-black hover:bg-[#1ED760] transition focus:outline-none focus:ring-2 focus:ring-white"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
