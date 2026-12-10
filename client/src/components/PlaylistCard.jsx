import { Link } from 'react-router-dom';
import { formatTotalDuration, getMoodGradient } from '../utils/formatters';
import ArtworkThumb from './ArtworkThumb';
import { PlayIcon } from './Icons';

export default function PlaylistCard({ playlist, onDelete, onPlay }) {
  if (!playlist) return null;

  const songs = Array.isArray(playlist.songs) ? playlist.songs : [];
  const coverGradient = songs[0]?.color || getMoodGradient(playlist.mood);
  const coverImage = songs.find((s) => s?.imageUrl)?.imageUrl || '';

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#181818] p-4 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-[#242424] shadow-lg">
      <div>
        <div className="relative mb-4 overflow-hidden rounded-xl">
          <Link
            to={`/playlist/${playlist._id}`}
            className="block focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
          >
            <ArtworkThumb
              imageUrl={coverImage}
              color={coverGradient}
              alt={playlist.name}
              className="h-40 w-full rounded-xl transition duration-300 group-hover:scale-105"
              textClassName="text-4xl font-bold text-white/95"
            />
          </Link>

          <span
            className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow ${
              playlist.status === 'saved'
                ? 'bg-[#1DB954] text-black'
                : 'bg-amber-400 text-black'
            }`}
          >
            {playlist.status}
          </span>
          <span className="absolute right-2.5 top-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-semibold text-neutral-200 backdrop-blur-sm">
            {playlist.isPublic ? 'Public' : 'Private'}
          </span>

          {typeof onPlay === 'function' && songs.length > 0 && (
            <button
              type="button"
              onClick={() => onPlay(playlist)}
              aria-label={`Play ${playlist.name}`}
              className="absolute bottom-2.5 right-2.5 flex h-11 w-11 translate-y-2 items-center justify-center rounded-full bg-[#1DB954] text-black opacity-0 shadow-xl shadow-black/60 transition duration-200 hover:scale-105 hover:bg-[#1ED760] group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-white"
            >
              <PlayIcon className="h-5 w-5 translate-x-[1px]" />
            </button>
          )}
        </div>

        <Link
          to={`/playlist/${playlist._id}`}
          className="block truncate text-base font-bold text-white hover:text-[#1DB954] transition focus:outline-none focus:ring-2 focus:ring-[#1DB954] rounded"
        >
          {playlist.name}
        </Link>

        <p className="mt-1 text-xs text-neutral-400">
          {playlist.mood || 'Mixed'} • {songs.length} {songs.length === 1 ? 'song' : 'songs'} •{' '}
          {formatTotalDuration(songs)}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
        <Link
          to={`/playlist/${playlist._id}`}
          className="rounded-full border border-white/15 px-3.5 py-1 text-xs font-semibold text-neutral-200 hover:bg-[#2f2f2f] hover:text-white transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
        >
          Open Editor
        </Link>

        {typeof onDelete === 'function' && (
          <button
            type="button"
            onClick={() => onDelete(playlist)}
            aria-label={`Delete playlist ${playlist.name}`}
            className="rounded-full px-2.5 py-1 text-xs font-semibold text-red-400 hover:bg-red-500/15 hover:text-red-300 transition focus:outline-none focus:ring-2 focus:ring-red-400"
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
