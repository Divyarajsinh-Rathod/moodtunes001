import { useState, useMemo } from 'react';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import SongList from '../components/SongList';
import SearchBar from '../components/SearchBar';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import { HeartIcon, PlayIcon, ShuffleIcon } from '../components/Icons';
import { formatTotalDuration } from '../utils/formatters';

export default function LikedSongsPage() {
  const { user, likedSongs } = useAuth();
  const { playQueue } = usePlayer();
  const { data: songs, loading, error, refetch } = useFetch('/songs/liked');
  const [search, setSearch] = useState('');

  // Keep synced instantaneously if user unlikes a song inside the page
  const likedIdSet = useMemo(() => new Set((likedSongs || []).map(String)), [likedSongs]);

  const filteredSongs = useMemo(() => {
    const list = (songs || []).filter((s) => likedIdSet.has(String(s._id)));
    if (!search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        (s.album || '').toLowerCase().includes(q)
    );
  }, [songs, likedIdSet, search]);

  if (loading && !songs) {
    return <Loader label="Loading your Liked Songs..." fullScreen />;
  }

  if (error && !songs) {
    return <ErrorMessage message={error} onRetry={refetch} />;
  }

  return (
    <div className="space-y-8">
      {/* Spotify Liked Songs Gradient Header */}
      <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#450af5]/60 via-[#2a1568] to-[#121212] p-6 sm:p-10 shadow-2xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-6">
            <div
              className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#450af5] to-[#c4efd9] text-white shadow-2xl sm:h-36 sm:w-36"
              aria-hidden="true"
            >
              <HeartIcon filled className="h-14 w-14 sm:h-16 sm:w-16" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-neutral-200">
                Playlist
              </span>
              <h1 className="mt-1 text-3xl font-black tracking-tight text-white sm:text-5xl">
                Liked Songs
              </h1>
              <p className="mt-3 text-sm font-medium text-neutral-200">
                {user?.name} • {filteredSongs.length}{' '}
                {filteredSongs.length === 1 ? 'song' : 'songs'} •{' '}
                {formatTotalDuration(filteredSongs)}
              </p>
            </div>
          </div>

          {filteredSongs.length > 0 && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => playQueue(filteredSongs, 0)}
                className="inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-6 py-3 text-sm font-extrabold text-black shadow-lg hover:scale-105 hover:bg-[#1ED760] transition focus:outline-none focus:ring-2 focus:ring-white"
              >
                <PlayIcon className="h-4 w-4" />
                Play All
              </button>
              <button
                type="button"
                onClick={() => playQueue(filteredSongs, 0, true)}
                aria-label="Shuffle play liked songs"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-4 py-3 text-sm font-bold text-white hover:bg-black/60 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
              >
                <ShuffleIcon className="h-4 w-4" />
                Shuffle
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="max-w-md">
        <SearchBar
          value={search}
          onSearch={setSearch}
          placeholder="Filter your liked songs..."
          label="Filter liked songs"
        />
      </div>

      {filteredSongs.length === 0 ? (
        <EmptyState
          icon={<HeartIcon filled className="h-6 w-6" />}
          title="No liked songs yet"
          description="Tap the heart icon on any track across MoodTunes to save your favorites here."
          actionLabel="Discover Music"
          actionTo="/"
        />
      ) : (
        <SongList songs={filteredSongs} />
      )}
    </div>
  );
}
