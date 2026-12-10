import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import SongList from '../components/SongList';
import BulkActionToolbar from '../components/BulkActionToolbar';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { MoodIcon, PlayIcon, ShuffleIcon } from '../components/Icons';
import { formatTotalDuration, getMoodGradient, getMoodTint } from '../utils/formatters';

export default function MoodResultPage() {
  const { moodName } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { playQueue } = usePlayer();
  const { showToast } = useToast();

  const [moodInfo, setMoodInfo] = useState(null);
  const [songs, setSongs] = useState([]);
  const [regionFilter, setRegionFilter] = useState('all'); // 'all' | 'indian' | 'global'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [playlistName, setPlaylistName] = useState('');
  const [nameError, setNameError] = useState('');
  const [status, setStatus] = useState('saved');
  const [isPublic, setIsPublic] = useState(false);
  const [saving, setSaving] = useState(false);

  const [selectedIds, setSelectedIds] = useState([]);

  const fetchMoodPlaylist = useCallback(
    async (shuffle = false) => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/moods/${encodeURIComponent(moodName)}/songs`, {
          params: { limit: 20, shuffle: shuffle ? 'true' : undefined },
          _skipToast: true,
        });
        const { mood, songs: fetchedSongs } = res.data.data;
        setMoodInfo(mood);
        setSongs(fetchedSongs || []);
        setSelectedIds([]);
        setPlaylistName((prev) => prev || `${mood.name} Smart Mix`);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not generate mood playlist');
      } finally {
        setLoading(false);
      }
    },
    [moodName]
  );

  useEffect(() => {
    setPlaylistName('');
    setRegionFilter('all');
    fetchMoodPlaylist(false);
  }, [fetchMoodPlaylist]);

  const displayedSongs = useMemo(() => {
    if (regionFilter === 'indian') return songs.filter((s) => s.isIndianStar);
    if (regionFilter === 'global') return songs.filter((s) => !s.isIndianStar);
    return songs;
  }, [songs, regionFilter]);

  const handleToggleSelect = (songId) => {
    setSelectedIds((prev) =>
      prev.includes(songId) ? prev.filter((id) => id !== songId) : [...prev, songId]
    );
  };

  const handleToggleSelectAll = (selectAll) => {
    if (selectAll) {
      setSelectedIds(displayedSongs.map((s) => s._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkRemoveFromDraft = () => {
    if (selectedIds.length === 0) return;
    setSongs((prev) => prev.filter((s) => !selectedIds.includes(s._id)));
    showToast(`Removed ${selectedIds.length} track(s) from generated mix`, 'info');
    setSelectedIds([]);
  };

  const handleSavePlaylist = async (e) => {
    e.preventDefault();
    setNameError('');

    if (!isAuthenticated) {
      showToast('Please log in to save playlists to your library', 'info');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    if (!playlistName.trim()) {
      setNameError('Please enter a playlist name.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.post('/playlists', {
        name: playlistName.trim(),
        songs: displayedSongs.map((s) => s._id),
        mood: moodInfo?.name || moodName,
        isPublic,
        status,
      });
      const created = res.data.data;
      showToast(`Saved "${created.name}" to your library!`, 'success');
      navigate(`/playlist/${created._id}`);
    } catch {
      // handled by axios
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader label={`Generating ${moodName} playlist...`} fullScreen />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <ErrorMessage message={error} onRetry={() => fetchMoodPlaylist(false)} />
        <Link to="/mood" className="inline-block text-sm font-semibold text-[#1DB954] hover:underline">
          ← Back to Mood Discovery
        </Link>
      </div>
    );
  }

  const displayMood = moodInfo?.name || moodName;

  return (
    <div className="space-y-8">
      {/* Immersive Spotify Gradient Header */}
      <section
        className="rounded-3xl border border-white/10 p-6 sm:p-8 shadow-2xl"
        style={{
          background: `radial-gradient(circle at top left, ${getMoodTint(
            displayMood
          )}, #181818 65%, #121212 100%)`,
        }}
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-start gap-5">
            <div
              className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl text-white shadow-2xl ring-1 ring-white/20 sm:h-32 sm:w-32"
              style={{ background: getMoodGradient(displayMood) }}
              aria-hidden="true"
            >
              <MoodIcon name={displayMood} className="h-12 w-12 sm:h-16 sm:w-16" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#1DB954]">
                Smart Generated Playlist
              </span>
              <h1 className="mt-1 text-3xl font-black text-white sm:text-5xl">
                {displayMood} Vibes
              </h1>
              <p className="mt-2 max-w-xl text-sm text-neutral-300">{moodInfo?.description}</p>
              <p className="mt-2 text-xs font-semibold text-neutral-400">
                {displayedSongs.length} tracks • {formatTotalDuration(displayedSongs)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={displayedSongs.length === 0}
              onClick={() => playQueue(displayedSongs, 0)}
              className="inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-6 py-2.5 text-sm font-extrabold text-black shadow-lg hover:scale-105 hover:bg-[#1ED760] disabled:opacity-40 transition focus:outline-none focus:ring-2 focus:ring-white"
            >
              <PlayIcon className="h-4 w-4" />
              Play Mix
            </button>
            <button
              type="button"
              onClick={() => fetchMoodPlaylist(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-5 py-2.5 text-sm font-bold text-white hover:bg-black/70 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              <ShuffleIcon className="h-4 w-4" />
              Regenerate
            </button>
          </div>
        </div>

        {/* Save Playlist Form */}
        <form
          onSubmit={handleSavePlaylist}
          className="mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-5">
            <label htmlFor="generated-pl-name" className="block text-xs font-semibold text-neutral-300">
              Playlist Name
            </label>
            <input
              id="generated-pl-name"
              type="text"
              value={playlistName}
              onChange={(e) => {
                setPlaylistName(e.target.value);
                if (nameError) setNameError('');
              }}
              placeholder={`${displayMood} Smart Mix`}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#121212] px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/50"
            />
            {nameError && (
              <p role="alert" className="mt-1 text-xs text-red-400">
                {nameError}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="generated-pl-status" className="block text-xs font-semibold text-neutral-300">
              Status
            </label>
            <select
              id="generated-pl-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#121212] px-3 py-2 text-sm text-white focus:border-[#1DB954] focus:outline-none"
            >
              <option value="saved">Saved</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          <div className="sm:col-span-2 flex items-center pb-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-200">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-600 bg-[#121212] accent-[#1DB954]"
              />
              <span>Public</span>
            </label>
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={saving || displayedSongs.length === 0}
              className="w-full rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-black hover:bg-neutral-200 disabled:opacity-50 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              {saving ? 'Saving...' : 'Save Playlist to Library'}
            </button>
          </div>
        </form>
      </section>

      {/* Pre-save curation */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">Curate Tracks Before Saving</h2>
            <p className="text-xs text-neutral-400">
              Filter Indian/Global tracks, drag to reorder, or select checkboxes to bulk-remove.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[
              { id: 'all', label: 'All Mix' },
              { id: 'indian', label: '🇮🇳 Indian Stars' },
              { id: 'global', label: 'Global' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => {
                  setRegionFilter(pill.id);
                  setSelectedIds([]);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  regionFilter === pill.id
                    ? 'bg-[#1DB954] text-black'
                    : 'bg-[#1f1f1f] text-neutral-300 hover:bg-[#2a2a2a]'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        <BulkActionToolbar
          selectedCount={selectedIds.length}
          totalCount={displayedSongs.length}
          onSelectAll={() => setSelectedIds(displayedSongs.map((s) => s._id))}
          onClearSelection={() => setSelectedIds([])}
          onBulkRemove={handleBulkRemoveFromDraft}
        />

        <SongList
          songs={displayedSongs}
          selectable
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
          draggable={regionFilter === 'all'}
          onReorder={(reordered) => {
            setSongs(reordered);
            showToast('Mix order updated', 'info', 2000);
          }}
          emptyTitle="No tracks in this view"
          emptyDescription="Click Regenerate or switch to All Mix above."
        />
      </section>
    </div>
  );
}
