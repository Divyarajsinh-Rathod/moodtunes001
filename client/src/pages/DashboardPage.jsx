import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import StatCard from '../components/StatCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import ArtworkThumb from '../components/ArtworkThumb';
import { HeadphonesIcon, LibraryIcon, MusicNoteIcon, PlayIcon, SparkleIcon, VideoIcon } from '../components/Icons';
import { formatDuration, formatRelativeTime, getMoodGradient } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const { playSong, openVideoPlayer, playVersion } = usePlayer();
  const { data: stats, loading, error, refetch } = useFetch('/dashboard');

  useEffect(() => {
    if (playVersion > 0) {
      refetch();
    }
  }, [playVersion, refetch]);

  if (loading && !stats) {
    return <Loader label="Aggregating your listening analytics..." fullScreen />;
  }

  if (error && !stats) {
    return <ErrorMessage message={error} onRetry={refetch} />;
  }

  const topMoods = stats?.topMoods || [];
  const topGenres = stats?.topGenres || [];
  const recentPlays = stats?.recentPlays || [];
  const maxMoodCount = Math.max(1, ...topMoods.map((m) => m.count));
  const maxGenreCount = Math.max(1, ...topGenres.map((g) => g.count));
  const topMoodLabel = topMoods[0]?.mood || 'None yet';

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Listening Dashboard</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Live MongoDB aggregation stats for {user?.name}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/mood"
            className="rounded-full bg-[#1DB954] px-5 py-2 text-xs font-bold text-black hover:bg-[#1ED760] transition"
          >
            + Generate Mood Mix
          </Link>
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-neutral-200 hover:bg-[#282828] transition"
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Playlists"
          value={stats?.totalPlaylists ?? 0}
          subtitle={`${stats?.savedPlaylists ?? 0} saved • ${stats?.draftPlaylists ?? 0} drafts`}
          icon={<LibraryIcon className="h-5 w-5" />}
          accent
        />
        <StatCard
          title="Songs Saved"
          value={stats?.totalSongsSaved ?? 0}
          subtitle="Across all your playlists"
          icon={<MusicNoteIcon className="h-5 w-5" />}
        />
        <StatCard
          title="Total Plays"
          value={stats?.listeningCount ?? 0}
          subtitle="Tracks played in your history"
          icon={<HeadphonesIcon className="h-5 w-5" />}
        />
        <StatCard
          title="Top Mood"
          value={topMoodLabel}
          subtitle={topMoods[0] ? `${topMoods[0].count} plays logged` : 'Play tracks to compute'}
          icon={<SparkleIcon className="h-5 w-5" />}
        />
      </div>

      {/* Plain Tailwind Div Bar Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top Moods Chart */}
        <section className="rounded-2xl border border-white/10 bg-[#181818] p-6">
          <h2 className="text-lg font-bold text-white">Top Moods</h2>
          <p className="text-xs text-neutral-400">Breakdown by mood tags from your play history</p>

          {topMoods.length === 0 ? (
            <p className="mt-6 text-sm text-neutral-400">
              No plays logged yet. Play a track to populate your mood chart!
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {topMoods.map((item) => {
                const widthPct = Math.max(8, Math.round((item.count / maxMoodCount) * 100));
                return (
                  <div key={item.mood} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-neutral-200">{item.mood}</span>
                      <span className="tabular-nums text-neutral-400">{item.count} plays</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[#262626]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${widthPct}%`,
                          background: getMoodGradient(item.mood),
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Top Genres Chart */}
        <section className="rounded-2xl border border-white/10 bg-[#181818] p-6">
          <h2 className="text-lg font-bold text-white">Top Genres</h2>
          <p className="text-xs text-neutral-400">Your most frequently streamed music genres</p>

          {topGenres.length === 0 ? (
            <p className="mt-6 text-sm text-neutral-400">
              No genre history yet. Start listening to see your distribution!
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {topGenres.map((item) => {
                const widthPct = Math.max(8, Math.round((item.count / maxGenreCount) * 100));
                return (
                  <div key={item.genre} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-neutral-200">{item.genre}</span>
                      <span className="tabular-nums text-neutral-400">{item.count} plays</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[#262626]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#1DB954] to-[#1ED760] transition-all duration-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Recently Played History */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Recently Played</h2>
            <p className="text-xs text-neutral-400">Latest tracks recorded in your listening history</p>
          </div>
        </div>

        {recentPlays.length === 0 ? (
          <EmptyState
            icon="🎶"
            title="No listening history yet"
            description="Play any song from Home or Mood Discovery and it will appear here."
            actionLabel="Browse Songs"
            actionTo="/"
          />
        ) : (
          <div className="space-y-2">
            {recentPlays.map((entry) => (
              <div
                key={entry._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-[#181818] px-4 py-2.5 hover:bg-[#222222] transition"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => playSong(entry.song, recentPlays.map((r) => r.song))}
                    aria-label={`Play ${entry.song.title}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#242424] text-xs font-bold text-white hover:bg-[#1DB954] hover:text-black transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
                  >
                    <PlayIcon className="h-3.5 w-3.5 translate-x-[1px]" />
                  </button>
                  <ArtworkThumb
                    imageUrl={entry.song.imageUrl}
                    color={entry.song.color}
                    alt={entry.song.artist}
                    className="h-10 w-10 rounded-lg"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{entry.song.title}</p>
                    <p className="truncate text-xs text-neutral-400">
                      {entry.song.artist} • {entry.song.genre}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs text-neutral-400">
                  {entry.song.videoUrl && (
                    <button
                      type="button"
                      onClick={() => openVideoPlayer(entry.song, recentPlays.map((r) => r.song))}
                      className="hidden sm:inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-neutral-200 hover:border-[#1DB954] hover:text-[#1DB954]"
                    >
                      <VideoIcon className="h-3 w-3" />
                      Video
                    </button>
                  )}
                  <span className="hidden sm:inline">{formatRelativeTime(entry.playedAt)}</span>
                  <span className="tabular-nums">{formatDuration(entry.song.duration)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
