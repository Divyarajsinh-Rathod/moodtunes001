import { formatDuration } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import ArtworkThumb from './ArtworkThumb';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  EqualizerBars,
  GripIcon,
  HeartIcon,
  PauseIcon,
  PlayIcon,
  VideoIcon,
} from './Icons';

export default function SongItem({
  song,
  index = 0,
  totalCount = 0,
  isCurrent = false,
  isPlaying = false,
  onPlay,
  selectable = false,
  selected = false,
  onToggleSelect,
  draggable = false,
  isDragging = false,
  isDragOver = false,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onMoveUp,
  onMoveDown,
  actions,
}) {
  const { isSongLiked, toggleLikeSong } = useAuth();
  const { addToQueue, openVideoPlayer } = usePlayer();

  if (!song) return null;

  const liked = isSongLiked(song._id);

  return (
    <div
      draggable={draggable}
      onDragStart={(e) => {
        if (!draggable) return;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(index));
        onDragStart?.(index);
      }}
      onDragOver={(e) => {
        if (!draggable) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        onDragOver?.(index);
      }}
      onDrop={(e) => {
        if (!draggable) return;
        e.preventDefault();
        onDrop?.(index);
      }}
      onDragEnd={() => {
        if (!draggable) return;
        onDragEnd?.();
      }}
      className={`group flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition sm:flex-nowrap sm:px-4 ${
        isDragOver
          ? 'border-[#1DB954] bg-[#1DB954]/15'
          : isCurrent
          ? 'border-[#1DB954]/40 bg-[#252525]'
          : 'border-transparent bg-[#181818]/90 hover:border-white/10 hover:bg-[#242424]'
      } ${isDragging ? 'opacity-50' : ''}`}
    >
      {/* Left: Drag handle, Checkbox, Index/Equalizer/Play, Cover, Title */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {draggable && (
          <span
            className="cursor-grab select-none px-0.5 text-neutral-500 hover:text-neutral-200 active:cursor-grabbing"
            title="Drag to reorder"
            aria-hidden="true"
          >
            <GripIcon className="h-4 w-4" />
          </span>
        )}

        {selectable && (
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggleSelect?.(song._id)}
            aria-label={`Select ${song.title}`}
            className="h-4 w-4 cursor-pointer rounded border-neutral-600 bg-[#121212] accent-[#1DB954] focus:ring-2 focus:ring-[#1DB954]"
          />
        )}

        <button
          type="button"
          onClick={() => onPlay?.(song)}
          aria-label={isCurrent && isPlaying ? `Pause ${song.title}` : `Play ${song.title}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
        >
          {isCurrent && isPlaying ? (
            <>
              <span className="group-hover:hidden">
                <EqualizerBars playing />
              </span>
              <span className="hidden group-hover:flex h-8 w-8 items-center justify-center rounded-full bg-[#1DB954] text-black">
                <PauseIcon className="h-3.5 w-3.5" />
              </span>
            </>
          ) : (
            <>
              <span className={`group-hover:hidden tabular-nums ${isCurrent ? 'text-[#1DB954]' : 'text-neutral-400'}`}>
                {index + 1}
              </span>
              <span className="hidden group-hover:flex h-8 w-8 items-center justify-center rounded-full bg-[#1DB954] text-black">
                <PlayIcon className="h-3.5 w-3.5 translate-x-[1px]" />
              </span>
            </>
          )}
        </button>

        <ArtworkThumb
          imageUrl={song.imageUrl}
          color={song.color}
          alt={song.artist}
          className="h-11 w-11 rounded-lg"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p
              className={`truncate text-sm font-bold ${
                isCurrent ? 'text-[#1DB954]' : 'text-white'
              }`}
            >
              {song.title}
            </p>
            {song.isFullTrack && (
              <span className="hidden sm:inline-flex shrink-0 items-center rounded bg-[#1DB954]/20 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#1DB954]">
                Full
              </span>
            )}
            {song.isIndianStar && (
              <span className="hidden sm:inline-flex shrink-0 items-center rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                {song.language || 'Indian'}
              </span>
            )}
          </div>
          <p className="truncate text-xs text-neutral-400">
            <span className="text-neutral-300">{song.artist}</span>
            {song.album ? ` • ${song.album}` : ''}
          </p>
        </div>
      </div>

      {/* Middle: Genre & Mood tags */}
      <div className="hidden md:flex items-center gap-1.5">
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-neutral-200">
          {song.genre}
        </span>
        {(song.moodTags || []).slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-[#1DB954]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#1DB954]"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Right: Watch Video, Like, Queue, Plays, Duration, Move, Actions */}
      <div className="flex items-center gap-2 text-xs text-neutral-400">
        {(song.youtubeId || song.videoUrl) && (
          <button
            type="button"
            onClick={() => openVideoPlayer(song)}
            aria-label={`Watch full video for ${song.title}`}
            title={song.youtubeId ? 'Play Full Song & Official Video' : 'Watch Mood Video'}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-neutral-200 hover:border-[#1DB954] hover:text-[#1DB954] transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
          >
            <VideoIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{song.youtubeId ? 'Full Video' : 'Video'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => toggleLikeSong(song._id)}
          aria-label={liked ? `Remove ${song.title} from Liked Songs` : `Like ${song.title}`}
          title={liked ? 'Liked' : 'Save to Liked Songs'}
          className={`rounded-full p-1.5 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
            liked
              ? 'text-[#1DB954]'
              : 'text-neutral-500 opacity-70 hover:text-white group-hover:opacity-100'
          }`}
        >
          <HeartIcon filled={liked} className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => addToQueue(song)}
          aria-label={`Add ${song.title} to queue`}
          title="Add to queue"
          className="hidden sm:inline-flex rounded-full border border-white/10 px-2 py-0.5 text-[11px] font-semibold text-neutral-300 opacity-0 hover:border-[#1DB954] hover:text-[#1DB954] group-hover:opacity-100 focus:opacity-100 transition"
        >
          + Queue
        </button>

        <span className="hidden lg:inline w-16 text-right tabular-nums text-neutral-400">
          {(song.plays || 0).toLocaleString()}
        </span>
        <span className="w-10 text-right tabular-nums">{formatDuration(song.duration)}</span>

        {draggable && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => onMoveUp?.(index)}
              aria-label={`Move ${song.title} up`}
              className="rounded border border-white/10 p-1 text-neutral-300 hover:bg-[#2a2a2a] disabled:opacity-30 focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              <ArrowUpIcon />
            </button>
            <button
              type="button"
              disabled={index === totalCount - 1}
              onClick={() => onMoveDown?.(index)}
              aria-label={`Move ${song.title} down`}
              className="rounded border border-white/10 p-1 text-neutral-300 hover:bg-[#2a2a2a] disabled:opacity-30 focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              <ArrowDownIcon />
            </button>
          </div>
        )}

        {actions}
      </div>
    </div>
  );
}
