import { useEffect, useRef } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { formatDuration } from '../utils/formatters';
import ArtworkThumb from './ArtworkThumb';
import {
  CloseIcon,
  EqualizerBars,
  HeartIcon,
  MaximizeIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
} from './Icons';

export default function VideoPlayerModal() {
  const {
    videoModalOpen,
    videoTab,
    setVideoTab,
    closeVideoPlayer,
    currentSong,
    currentIndex,
    queue,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    pauseAudio,
    playSong,
    playNext,
    playPrev,
    seekTo,
    jumpToQueueIndex,
  } = usePlayer();
  const { isSongLiked, toggleLikeSong } = useAuth();

  const videoRef = useRef(null);
  const stageRef = useRef(null);

  const hasYoutube = Boolean(currentSong?.youtubeId);
  const activeMode = videoTab === 'official' && hasYoutube ? 'official' : 'canvas';

  useEffect(() => {
    if (!videoModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeVideoPlayer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [videoModalOpen, closeVideoPlayer]);

  useEffect(() => {
    if (!videoModalOpen) return;
    if (activeMode === 'official') {
      pauseAudio();
    }
  }, [videoModalOpen, activeMode, pauseAudio]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoModalOpen || activeMode !== 'canvas' || !currentSong?.videoUrl) return;
    if (isPlaying) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [videoModalOpen, activeMode, isPlaying, currentSong?._id, currentSong?.videoUrl]);

  if (!videoModalOpen || !currentSong) return null;

  const effectiveDuration = duration || currentSong.duration || 0;
  const progressPct =
    effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;
  const liked = isSongLiked(currentSong._id);

  const handleSwitchMode = (mode) => {
    setVideoTab(mode);
    if (mode === 'official') {
      pauseAudio();
    } else if (!isPlaying) {
      playSong(currentSong);
    }
  };

  const handleSelectTrackInModal = (idx) => {
    const target = queue[idx];
    if (!target) return;
    if (target.youtubeId && activeMode === 'official') {
      pauseAudio();
      jumpToQueueIndex(idx);
      setTimeout(() => pauseAudio(), 50);
    } else {
      jumpToQueueIndex(idx);
    }
  };

  const handleFullscreen = () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (stageRef.current.requestFullscreen) {
      stageRef.current.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Music Video: ${currentSong.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-lg sm:p-6"
    >
      <div
        ref={stageRef}
        className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#121212] shadow-2xl"
      >
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#161616] px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <ArtworkThumb
              imageUrl={currentSong.artistImageUrl || currentSong.imageUrl}
              color={currentSong.color}
              alt={currentSong.artist}
              className="h-10 w-10 rounded-full ring-2 ring-[#1DB954]/50"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-extrabold text-white sm:text-base">
                  {currentSong.title}
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#1DB954]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1DB954]">
                  {activeMode === 'official' ? 'Full Song Video' : 'Mood Canvas'}
                </span>
              </div>
              <p className="truncate text-xs text-neutral-400">
                {currentSong.artist} • {currentSong.album}
                {currentSong.year ? ` (${currentSong.year})` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasYoutube && (
              <div className="inline-flex rounded-full bg-[#242424] p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => handleSwitchMode('official')}
                  className={`rounded-full px-3 py-1 transition ${
                    activeMode === 'official'
                      ? 'bg-[#1DB954] text-black'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  Full Official Video
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('canvas')}
                  className={`rounded-full px-3 py-1 transition ${
                    activeMode === 'canvas'
                      ? 'bg-[#2e2e2e] text-white'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  Mood Canvas
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => toggleLikeSong(currentSong._id)}
              aria-label={liked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
              className={`rounded-full p-2 transition hover:scale-110 ${
                liked ? 'text-[#1DB954]' : 'text-neutral-300 hover:text-white'
              }`}
            >
              <HeartIcon filled={liked} className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              aria-label="Toggle fullscreen video"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:bg-[#282828]"
            >
              <MaximizeIcon className="h-3.5 w-3.5" />
              <span>Fullscreen</span>
            </button>

            <button
              type="button"
              onClick={closeVideoPlayer}
              aria-label="Close music video player"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Video Stage */}
        <div className="relative aspect-video w-full bg-black overflow-hidden">
          {activeMode === 'official' && hasYoutube ? (
            <iframe
              key={currentSong.youtubeId}
              src={`https://www.youtube.com/embed/${currentSong.youtubeId}?autoplay=1&rel=0&playsinline=1&modestbranding=1`}
              title={`${currentSong.title} - ${currentSong.artist} Official Video`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0"
            />
          ) : currentSong.videoUrl ? (
            <>
              <video
                key={currentSong.videoUrl}
                ref={videoRef}
                src={currentSong.videoUrl}
                playsInline
                loop
                muted
                autoPlay={isPlaying}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30" />
              <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 sm:bottom-6 sm:left-6 sm:right-6">
                <div>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {currentSong.language && (
                      <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                        {currentSong.language}
                      </span>
                    )}
                    <span className="rounded-full bg-[#1DB954]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#1ED760] backdrop-blur-sm">
                      {currentSong.genre}
                    </span>
                    {isPlaying && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
                        <EqualizerBars playing />
                        Playing
                      </span>
                    )}
                  </div>
                  <p className="text-xl font-black text-white drop-shadow sm:text-3xl">
                    {currentSong.title}
                  </p>
                  <p className="text-sm font-semibold text-neutral-200 drop-shadow">
                    {currentSong.artist}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div
              className="flex h-full w-full items-center justify-center"
              style={{ background: currentSong.color }}
            >
              <ArtworkThumb
                imageUrl={currentSong.imageUrl}
                color={currentSong.color}
                alt={currentSong.artist}
                className="h-44 w-44 rounded-3xl shadow-2xl"
              />
            </div>
          )}
        </div>

        {/* Bottom Controls + Quick Switch Track */}
        <div className="space-y-3 bg-[#141414] px-4 py-3.5 sm:px-6">
          {activeMode === 'canvas' && (
            <div className="flex items-center gap-3 text-xs tabular-nums text-neutral-400">
              <span className="w-9 text-right">{formatDuration(currentTime)}</span>
              <div className="group/vprog relative flex flex-1 items-center">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-700">
                  <div
                    className="h-full rounded-full bg-[#1DB954]"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={effectiveDuration || 100}
                  step={1}
                  value={Math.min(currentTime, effectiveDuration || 100)}
                  onChange={(e) => seekTo(Number(e.target.value))}
                  aria-label="Seek audio position"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </div>
              <span className="w-9">{formatDuration(effectiveDuration)}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {activeMode === 'canvas' && (
                <>
                  <button
                    type="button"
                    onClick={playPrev}
                    aria-label="Previous music video"
                    className="rounded-full p-2 text-neutral-300 hover:bg-white/10 hover:text-white transition"
                  >
                    <PrevIcon className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1DB954] text-black shadow-lg hover:scale-105 hover:bg-[#1ED760] transition"
                  >
                    {isPlaying ? (
                      <PauseIcon className="h-5 w-5" />
                    ) : (
                      <PlayIcon className="h-5 w-5 translate-x-[1px]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={playNext}
                    aria-label="Next music video"
                    className="rounded-full p-2 text-neutral-300 hover:bg-white/10 hover:text-white transition"
                  >
                    <NextIcon className="h-5 w-5" />
                  </button>
                </>
              )}

              {hasYoutube && (
                <a
                  href={`https://www.youtube.com/watch?v=${currentSong.youtubeId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-neutral-200 hover:border-[#1DB954] hover:text-[#1DB954] transition"
                >
                  Open on YouTube ↗
                </a>
              )}
            </div>

            {queue.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto py-0.5 max-w-full sm:max-w-xl">
                <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  Switch Track:
                </span>
                {queue.slice(0, 6).map((qSong, idx) => (
                  <button
                    key={`${qSong._id}-${idx}`}
                    type="button"
                    onClick={() => handleSelectTrackInModal(idx)}
                    className={`flex shrink-0 items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                      idx === currentIndex
                        ? 'border-[#1DB954] bg-[#1DB954]/20 text-[#1DB954]'
                        : 'border-white/10 bg-[#1e1e1e] text-neutral-300 hover:bg-[#282828]'
                    }`}
                  >
                    <ArtworkThumb
                      imageUrl={qSong.imageUrl}
                      color={qSong.color}
                      alt={qSong.artist}
                      className="h-5 w-5 rounded-full"
                      textClassName="text-[9px] text-white"
                    />
                    <span className="max-w-[110px] truncate">{qSong.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
