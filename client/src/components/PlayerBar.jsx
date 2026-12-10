import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { formatDuration } from '../utils/formatters';
import ArtworkThumb from './ArtworkThumb';
import {
  PlayIcon,
  PauseIcon,
  PrevIcon,
  NextIcon,
  ShuffleIcon,
  RepeatIcon,
  HeartIcon,
  QueueIcon,
  NowPlayingIcon,
  VideoIcon,
} from './Icons';

export default function PlayerBar() {
  const {
    audioRef,
    currentSong,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    activeSidePanel,
    queue,
    togglePlay,
    playNext,
    playPrev,
    seekTo,
    changeVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeatMode,
    toggleSidePanel,
    openVideoPlayer,
    handleTimeUpdate,
    handleLoadedMetadata,
    handleEnded,
    handleAudioError,
  } = usePlayer();
  const { isSongLiked, toggleLikeSong } = useAuth();

  const effectiveDuration = duration || currentSong?.duration || 0;
  const progressPct = effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;
  const upcomingCount = Math.max(0, queue.length - currentIndex - 1);
  const liked = isSongLiked(currentSong?._id);

  return (
    <div
      role="region"
      aria-label="Audio Player"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#0b0b0b]/95 px-3 py-2.5 backdrop-blur-xl sm:px-5"
    >
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onError={handleAudioError}
      />

      <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-3 sm:gap-6">
        {/* Left: Cover Art + Title + Artist + Heart */}
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:max-w-[320px]">
          {currentSong ? (
            <>
              <ArtworkThumb
                imageUrl={currentSong.imageUrl}
                color={currentSong.color}
                alt={currentSong.artist}
                className="h-12 w-12 rounded-lg"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">{currentSong.title}</p>
                <p className="truncate text-xs text-neutral-400">
                  {currentSong.artist}
                  {currentSong.language ? ` • ${currentSong.language}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleLikeSong(currentSong._id)}
                aria-label={liked ? `Unlike ${currentSong.title}` : `Like ${currentSong.title}`}
                className={`shrink-0 rounded-full p-1.5 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
                  liked ? 'text-[#1DB954]' : 'text-neutral-400 hover:text-white'
                }`}
              >
                <HeartIcon filled={liked} className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#1d1d1d] text-neutral-500"
                aria-hidden="true"
              >
                ♪
              </div>
              <div>
                <p className="text-sm font-semibold text-neutral-300">Ready to stream</p>
                <p className="text-xs text-neutral-500">Pick any star, mood, or music video</p>
              </div>
            </div>
          )}
        </div>

        {/* Center: Playback + Seek */}
        <div className="flex flex-1 flex-col items-center gap-1.5 max-w-xl">
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={toggleShuffle}
              aria-pressed={isShuffle}
              aria-label="Toggle shuffle"
              className={`hidden sm:flex relative items-center justify-center rounded-full p-1.5 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
                isShuffle ? 'text-[#1DB954]' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <ShuffleIcon className="h-4 w-4" />
              {isShuffle && (
                <span className="absolute -bottom-0.5 h-1 w-1 rounded-full bg-[#1DB954]" />
              )}
            </button>

            <button
              type="button"
              onClick={playPrev}
              disabled={!currentSong || queue.length === 0}
              aria-label="Previous song"
              className="rounded-full p-1 text-neutral-300 hover:text-white disabled:opacity-35 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              <PrevIcon className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              disabled={!currentSong}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black shadow-md hover:scale-105 disabled:opacity-40 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              {isPlaying ? (
                <PauseIcon className="h-4 w-4" />
              ) : (
                <PlayIcon className="h-4 w-4 translate-x-[1px]" />
              )}
            </button>

            <button
              type="button"
              onClick={playNext}
              disabled={!currentSong || queue.length === 0}
              aria-label="Next song"
              className="rounded-full p-1 text-neutral-300 hover:text-white disabled:opacity-35 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              <NextIcon className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={cycleRepeatMode}
              aria-label={`Repeat mode: ${repeatMode}`}
              title={`Repeat: ${repeatMode}`}
              className={`hidden sm:flex relative items-center justify-center rounded-full p-1.5 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
                repeatMode !== 'off' ? 'text-[#1DB954]' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <RepeatIcon className="h-4 w-4" one={repeatMode === 'one'} />
              {repeatMode !== 'off' && (
                <span className="absolute -bottom-0.5 h-1 w-1 rounded-full bg-[#1DB954]" />
              )}
            </button>
          </div>

          <div className="hidden sm:flex w-full items-center gap-2.5 text-[11px] tabular-nums text-neutral-400">
            <span className="w-9 text-right">{formatDuration(currentTime)}</span>
            <div className="group/progress relative flex flex-1 items-center">
              <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-700 group-hover/progress:h-1.5 transition-all">
                <div
                  className="h-full rounded-full bg-white group-hover/progress:bg-[#1DB954] transition-colors"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={effectiveDuration || 100}
                step={1}
                value={Math.min(currentTime, effectiveDuration || 100)}
                disabled={!currentSong}
                onChange={(e) => seekTo(Number(e.target.value))}
                aria-label="Seek audio position"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
              />
            </div>
            <span className="w-9">{formatDuration(effectiveDuration)}</span>
          </div>
        </div>

        {/* Right: Video Theater + Panel Toggles + Volume */}
        <div className="flex items-center gap-2 md:w-72 justify-end">
          {currentSong && (
            <button
              type="button"
              onClick={() => openVideoPlayer()}
              aria-label="Watch Music Video"
              title="Watch Music Video"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white hover:border-[#1DB954] hover:text-[#1DB954] transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              <VideoIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Video</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => toggleSidePanel('nowPlaying')}
            aria-pressed={activeSidePanel === 'nowPlaying'}
            aria-label="Toggle Now Playing view"
            title="Now Playing view"
            className={`hidden xl:flex rounded p-1.5 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
              activeSidePanel === 'nowPlaying' ? 'text-[#1DB954]' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <NowPlayingIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => toggleSidePanel('queue')}
            aria-pressed={activeSidePanel === 'queue'}
            aria-label="Toggle Play Queue"
            title="Play Queue"
            className={`hidden xl:flex relative rounded p-1.5 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
              activeSidePanel === 'queue' ? 'text-[#1DB954]' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <QueueIcon className="h-4 w-4" />
            {upcomingCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#1DB954] px-1 text-[9px] font-black text-black">
                {upcomingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted || volume === 0 ? 'Unmute audio' : 'Mute audio'}
            className="hidden md:inline-flex rounded p-1.5 text-neutral-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
          >
            {isMuted || volume === 0 ? (
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z" />
              </svg>
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
              </svg>
            )}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            onChange={(e) => changeVolume(e.target.value)}
            aria-label="Volume control"
            className="hidden md:block mood-range h-1.5 w-20 cursor-pointer rounded-lg bg-neutral-700"
          />
        </div>
      </div>
    </div>
  );
}
