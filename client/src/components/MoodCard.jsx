import { Link } from 'react-router-dom';
import { getMoodGradient } from '../utils/formatters';
import { MoodIcon, PlayIcon } from './Icons';

export default function MoodCard({ mood, onSelect, onQuickPlay }) {
  if (!mood) return null;

  const gradient = getMoodGradient(mood.name);

  const handlePlayClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickPlay?.(mood);
  };

  const innerContent = (
    <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#181818] p-5 transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-[#242424] shadow-lg">
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-25 blur-2xl transition duration-300 group-hover:opacity-50"
        style={{ background: gradient }}
        aria-hidden="true"
      />

      <div>
        <div className="relative mb-4 flex items-start justify-between">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-xl ring-1 ring-white/20 transition duration-300 group-hover:scale-110 group-hover:rotate-3"
            style={{ background: gradient }}
            aria-hidden="true"
          >
            <MoodIcon name={mood.name} className="h-7 w-7" />
          </div>

          {typeof onQuickPlay === 'function' && (
            <button
              type="button"
              onClick={handlePlayClick}
              aria-label={`Play ${mood.name} mix`}
              className="flex h-11 w-11 translate-y-2 items-center justify-center rounded-full bg-[#1DB954] text-black opacity-0 shadow-xl shadow-black/50 transition duration-200 hover:scale-105 hover:bg-[#1ED760] group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-white"
            >
              <PlayIcon className="h-5 w-5 translate-x-[1px]" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold text-white group-hover:text-[#1DB954] transition">
            {mood.name}
          </h3>
          {typeof mood.songCount === 'number' && (
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-neutral-200">
              {mood.songCount} tracks
            </span>
          )}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-neutral-400">{mood.description}</p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs font-bold text-[#1DB954]">
        <span>Generate Smart Mix</span>
        <span aria-hidden="true" className="transition group-hover:translate-x-1">
          →
        </span>
      </div>
    </div>
  );

  if (typeof onSelect === 'function') {
    return (
      <button
        type="button"
        onClick={() => onSelect(mood)}
        className="w-full h-full text-left rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
      >
        {innerContent}
      </button>
    );
  }

  return (
    <Link
      to={`/mood/${encodeURIComponent(mood.name)}`}
      className="block h-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
    >
      {innerContent}
    </Link>
  );
}
