import { useState, useEffect, useRef } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { formatDuration } from '../utils/formatters';
import ArtworkThumb from './ArtworkThumb';
import { CloseIcon, EqualizerBars, HeartIcon, PlayIcon, VideoIcon } from './Icons';

export default function RightPanel() {
  const {
    currentSong,
    currentIndex,
    queue,
    isPlaying,
    activeSidePanel,
    setActiveSidePanel,
    jumpToQueueIndex,
    removeFromQueue,
    clearUpcomingQueue,
    openVideoPlayer,
    pauseAudio,
  } = usePlayer();
  const { isSongLiked, toggleLikeSong, isArtistFollowed, toggleFollowArtist } = useAuth();

  const [canvasMode, setCanvasMode] = useState('canvas'); // 'official' | 'canvas' | 'photo'
  const canvasVideoRef = useRef(null);

  useEffect(() => {
    const vid = canvasVideoRef.current;
    if (!vid || canvasMode !== 'canvas' || !currentSong?.videoUrl) return;
    if (isPlaying) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [canvasMode, isPlaying, currentSong?._id, currentSong?.videoUrl]);

  // If user switches to a song without youtubeId while in official mode, fall back cleanly
  useEffect(() => {
    if (canvasMode === 'official' && !currentSong?.youtubeId) {
      setCanvasMode('canvas');
    }
  }, [canvasMode, currentSong?._id, currentSong?.youtubeId]);

  if (!activeSidePanel) return null;

  const isLiked = isSongLiked(currentSong?._id);
  const isFollowed = isArtistFollowed(currentSong?.artist);
  const upcomingSongs = queue.slice(currentIndex + 1);

  return (
    <aside
      aria-label={activeSidePanel === 'queue' ? 'Play Queue' : 'Now Playing View'}
      className="hidden xl:flex w-80 shrink-0 flex-col gap-2 bg-black p-2 pl-0 pb-24"
    >
      <div className="flex h-full flex-col overflow-hidden rounded-xl bg-[#121212] p-4 border border-white/[0.05]">
        {/* Panel Header Tabs */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-full bg-[#1e1e1e] p-1">
            <button
              type="button"
              onClick={() => setActiveSidePanel('nowPlaying')}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                activeSidePanel === 'nowPlaying'
                  ? 'bg-[#2a2a2a] text-white shadow'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Now Playing
            </button>
            <button
              type="button"
              onClick={() => setActiveSidePanel('queue')}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                activeSidePanel === 'queue'
                  ? 'bg-[#2a2a2a] text-white shadow'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Queue ({upcomingSongs.length})
            </button>
          </div>
          <button
            type="button"
            onClick={() => setActiveSidePanel(null)}
            aria-label="Close side panel"
            className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 hover:bg-[#282828] hover:text-white transition"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* NOW PLAYING VIEW */}
        {activeSidePanel === 'nowPlaying' ? (
          currentSong ? (
            <div className="flex-1 space-y-4 overflow-y-auto pr-1">
              {/* Switcher: Full Song Video | Canvas | Art */}
              <div className="flex items-center justify-between gap-1.5">
                <div className="inline-flex rounded-full bg-[#1e1e1e] p-0.5 text-[10px] font-bold">
                  {currentSong.youtubeId && (
                    <button
                      type="button"
                      onClick={() => {
                        pauseAudio();
                        setCanvasMode('official');
                      }}
                      className={`rounded-full px-2.5 py-1 transition ${
                        canvasMode === 'official' ? 'bg-[#1DB954] text-black' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      Full Song
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setCanvasMode('canvas')}
                    className={`rounded-full px-2.5 py-1 transition ${
                      canvasMode === 'canvas' ? 'bg-[#2a2a2a] text-white' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Canvas
                  </button>
                  <button
                    type="button"
                    onClick={() => setCanvasMode('photo')}
                    className={`rounded-full px-2.5 py-1 transition ${
                      canvasMode === 'photo' ? 'bg-[#2a2a2a] text-white' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Cover
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => openVideoPlayer()}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-bold text-white hover:border-[#1DB954] hover:text-[#1DB954] transition"
                >
                  <VideoIcon className="h-3 w-3" />
                  Theater
                </button>
              </div>

              {/* Cover Art / Spotify Canvas / Full YouTube Video */}
              {canvasMode === 'official' && currentSong.youtubeId ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl border border-white/10">
                  <iframe
                    key={currentSong.youtubeId}
                    src={`https://www.youtube.com/embed/${currentSong.youtubeId}?autoplay=1&rel=0&playsinline=1&modestbranding=1`}
                    title={`${currentSong.title} Official Full Song`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="h-full w-full border-0"
                  />
                </div>
              ) : (
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl shadow-2xl">
                  {canvasMode === 'canvas' && currentSong.videoUrl ? (
                    <video
                      key={currentSong.videoUrl}
                      ref={canvasVideoRef}
                      src={currentSong.videoUrl}
                      playsInline
                      loop
                      muted
                      autoPlay={isPlaying}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ArtworkThumb
                      imageUrl={currentSong.imageUrl}
                      color={currentSong.color}
                      alt={currentSong.artist}
                      className="h-full w-full rounded-2xl"
                      textClassName="text-6xl font-black text-white/95"
                    />
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

                  {isPlaying && (
                    <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 backdrop-blur-md">
                      <EqualizerBars playing />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-white">
                        Streaming
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Title + Artist + Like */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-lg font-extrabold text-white">{currentSong.title}</h2>
                  <p className="truncate text-sm font-medium text-neutral-400">
                    {currentSong.artist}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleLikeSong(currentSong._id)}
                  aria-label={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
                  className={`mt-1 rounded-full p-1.5 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
                    isLiked ? 'text-[#1DB954]' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <HeartIcon filled={isLiked} className="h-5 w-5" />
                </button>
              </div>

              {/* Track Metadata Tags */}
              <div className="flex flex-wrap gap-1.5">
                {currentSong.isFullTrack && (
                  <span className="rounded-full bg-[#1DB954]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#1DB954]">
                    Full Track
                  </span>
                )}
                {currentSong.language && (
                  <span className="rounded-full bg-[#242424] px-2.5 py-0.5 text-[11px] font-semibold text-neutral-300">
                    {currentSong.language}
                  </span>
                )}
                <span className="rounded-full bg-[#242424] px-2.5 py-0.5 text-[11px] font-semibold text-neutral-300">
                  {currentSong.genre}
                </span>
                {(currentSong.moodTags || []).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Artist Spotlight Card */}
              <div className="rounded-xl border border-white/10 bg-[#181818] p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <ArtworkThumb
                      imageUrl={currentSong.artistImageUrl || currentSong.imageUrl}
                      color={currentSong.color}
                      alt={currentSong.artist}
                      className="h-12 w-12 rounded-full ring-2 ring-white/15"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                        Artist
                      </p>
                      <p className="truncate text-sm font-bold text-white">{currentSong.artist}</p>
                      <p className="truncate text-[11px] text-neutral-400">
                        {currentSong.album} {currentSong.year ? `• ${currentSong.year}` : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFollowArtist(currentSong.artist)}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
                      isFollowed
                        ? 'border border-[#1DB954] bg-[#1DB954]/15 text-[#1DB954]'
                        : 'border border-white/25 text-white hover:border-white hover:scale-105'
                    }`}
                  >
                    {isFollowed ? 'Following' : 'Follow'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-center text-neutral-400">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#1f1f1f] text-[#1DB954]">
                <VideoIcon className="h-7 w-7" />
              </div>
              <p className="text-sm font-bold text-white">Pick a track or music video</p>
              <p className="mt-1 text-xs text-neutral-500">
                Click any song or star portrait to launch studio audio, full official videos, or mood visuals.
              </p>
            </div>
          )
        ) : (
          /* QUEUE VIEW */
          <div className="flex flex-1 flex-col overflow-hidden">
            {currentSong && (
              <div className="mb-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Now Playing
                </p>
                <div className="flex items-center gap-3 rounded-xl bg-[#202020] p-2.5 border border-[#1DB954]/30">
                  <ArtworkThumb
                    imageUrl={currentSong.imageUrl}
                    color={currentSong.color}
                    alt={currentSong.artist}
                    className="h-10 w-10 rounded-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#1DB954]">{currentSong.title}</p>
                    <p className="truncate text-xs text-neutral-400">{currentSong.artist}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                Next in Queue
              </p>
              {upcomingSongs.length > 0 && (
                <button
                  type="button"
                  onClick={clearUpcomingQueue}
                  className="text-[11px] font-semibold text-neutral-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>

            {upcomingSongs.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-white/5 bg-[#181818] p-5 text-center text-xs text-neutral-400">
                <p className="font-semibold text-neutral-300">Queue is empty</p>
                <p className="mt-1">Click &ldquo;+ Queue&rdquo; on any song row to line it up next.</p>
              </div>
            ) : (
              <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
                {upcomingSongs.map((song, offset) => {
                  const realIndex = currentIndex + 1 + offset;
                  return (
                    <div
                      key={`${song._id}-${realIndex}`}
                      className="group flex items-center justify-between gap-2 rounded-lg p-2 hover:bg-[#1f1f1f] transition"
                    >
                      <button
                        type="button"
                        onClick={() => jumpToQueueIndex(realIndex)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <ArtworkThumb
                          imageUrl={song.imageUrl}
                          color={song.color}
                          alt={song.artist}
                          className="h-9 w-9 rounded-md"
                        >
                          <div className="absolute inset-0 hidden items-center justify-center bg-black/50 text-white group-hover:flex">
                            <PlayIcon className="h-3.5 w-3.5" />
                          </div>
                        </ArtworkThumb>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-white">{song.title}</p>
                          <p className="truncate text-[11px] text-neutral-400">{song.artist}</p>
                        </div>
                      </button>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] tabular-nums text-neutral-500">
                          {formatDuration(song.duration)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromQueue(realIndex)}
                          aria-label={`Remove ${song.title} from queue`}
                          className="rounded p-1 text-neutral-500 opacity-0 hover:text-red-400 group-hover:opacity-100"
                        >
                          <CloseIcon className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
