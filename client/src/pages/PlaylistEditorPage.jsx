import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import SongList from '../components/SongList';
import BulkActionToolbar from '../components/BulkActionToolbar';
import SearchBar from '../components/SearchBar';
import ConfirmModal from '../components/ConfirmModal';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { formatDuration, formatTotalDuration, getMoodGradient, getMoodTint } from '../utils/formatters';
import { PlayIcon, ShuffleIcon } from '../components/Icons';

export default function PlaylistEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { playQueue, playSong } = usePlayer();
  const { showToast } = useToast();

  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Rename form state
  const [nameInput, setNameInput] = useState('');
  const [nameError, setNameError] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmBulkOpen, setConfirmBulkOpen] = useState(false);
  const [bulkRemoving, setBulkRemoving] = useState(false);

  // Delete playlist modal
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletingPlaylist, setDeletingPlaylist] = useState(false);

  // Add songs catalog drawer
  const [showAddSongs, setShowAddSongs] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogSongs, setCatalogSongs] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [addingSongId, setAddingSongId] = useState(null);

  const loadPlaylist = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/playlists/${id}`, { _skipToast: true });
      const data = res.data.data;
      setPlaylist(data);
      setNameInput(data.name || '');
      setSelectedIds([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load playlist');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPlaylist();
  }, [loadPlaylist]);

  const loadCatalog = useCallback(async () => {
    if (!showAddSongs) return;
    setCatalogLoading(true);
    try {
      const res = await api.get('/songs', {
        params: { q: catalogSearch, limit: 18, sort: 'plays', order: 'desc' },
        _skipToast: true,
      });
      setCatalogSongs(res.data?.data?.songs || []);
    } catch {
      setCatalogSongs([]);
    } finally {
      setCatalogLoading(false);
    }
  }, [showAddSongs, catalogSearch]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const isOwner =
    playlist &&
    user &&
    playlist.owner &&
    String(playlist.owner._id || playlist.owner) === String(user._id);

  const handleRenameSubmit = async (e) => {
    e.preventDefault();
    setNameError('');
    if (!nameInput.trim()) {
      setNameError('Playlist name cannot be empty.');
      return;
    }

    setSavingMeta(true);
    try {
      const res = await api.put(`/playlists/${id}`, { name: nameInput.trim() });
      setPlaylist(res.data.data);
      setNameInput(res.data.data.name);
      showToast('Playlist renamed successfully', 'success');
    } catch {
      // handled by axios interceptor
    } finally {
      setSavingMeta(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!playlist) return;
    const nextStatus = playlist.status === 'saved' ? 'draft' : 'saved';
    setSavingMeta(true);
    try {
      const res = await api.put(`/playlists/${id}`, { status: nextStatus });
      setPlaylist(res.data.data);
      showToast(`Playlist marked as ${nextStatus}`, 'success');
    } catch {
      // handled by axios interceptor
    } finally {
      setSavingMeta(false);
    }
  };

  const handleToggleVisibility = async () => {
    if (!playlist) return;
    const nextPublic = !playlist.isPublic;
    setSavingMeta(true);
    try {
      const res = await api.put(`/playlists/${id}`, { isPublic: nextPublic });
      setPlaylist(res.data.data);
      showToast(`Playlist is now ${nextPublic ? 'Public' : 'Private'}`, 'success');
    } catch {
      // handled by axios interceptor
    } finally {
      setSavingMeta(false);
    }
  };

  const handleReorder = async (reorderedSongs) => {
    if (!playlist || !isOwner) return;
    const previousSongs = playlist.songs;
    setPlaylist((prev) => ({ ...prev, songs: reorderedSongs }));

    try {
      const res = await api.put(`/playlists/${id}`, {
        songs: reorderedSongs.map((s) => s._id),
      });
      setPlaylist(res.data.data);
      showToast('Track order saved', 'success', 2000);
    } catch {
      setPlaylist((prev) => ({ ...prev, songs: previousSongs }));
    }
  };

  const handleToggleSelect = (songId) => {
    setSelectedIds((prev) =>
      prev.includes(songId) ? prev.filter((item) => item !== songId) : [...prev, songId]
    );
  };

  const handleToggleSelectAll = (selectAll) => {
    if (!playlist) return;
    if (selectAll) {
      setSelectedIds((playlist.songs || []).map((s) => s._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkRemove = async () => {
    if (!playlist || selectedIds.length === 0) return;
    setBulkRemoving(true);
    try {
      const res = await api.delete(`/playlists/${id}/songs`, {
        data: { songIds: selectedIds },
      });
      setPlaylist(res.data.data);
      showToast(`Removed ${selectedIds.length} song(s) from playlist`, 'success');
      setSelectedIds([]);
      setConfirmBulkOpen(false);
    } catch {
      // handled by axios interceptor
    } finally {
      setBulkRemoving(false);
    }
  };

  const handleAddSong = async (song) => {
    setAddingSongId(song._id);
    try {
      const res = await api.patch(`/playlists/${id}/songs`, { songIds: [song._id] });
      setPlaylist(res.data.data);
      showToast(`Added "${song.title}"`, 'success');
    } catch {
      // handled by axios interceptor
    } finally {
      setAddingSongId(null);
    }
  };

  const handleDeletePlaylist = async () => {
    setDeletingPlaylist(true);
    try {
      await api.delete(`/playlists/${id}`);
      showToast(`Deleted "${playlist.name}"`, 'success');
      navigate('/library', { replace: true });
    } catch {
      // handled by axios interceptor
    } finally {
      setDeletingPlaylist(false);
    }
  };

  if (loading) {
    return <Loader label="Loading playlist editor..." fullScreen />;
  }

  if (error || !playlist) {
    return (
      <div className="space-y-4">
        <ErrorMessage message={error || 'Playlist not found'} onRetry={loadPlaylist} />
        <Link to="/library" className="inline-block text-sm font-semibold text-[#1DB954] hover:underline">
          ← Back to Library
        </Link>
      </div>
    );
  }

  const songs = playlist.songs || [];
  const coverGradient = songs[0]?.color || getMoodGradient(playlist.mood);
  const existingSongIds = new Set(songs.map((s) => s._id));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between text-xs text-neutral-400">
        <Link to="/library" className="font-semibold text-neutral-300 hover:text-[#1DB954]">
          ← Back to Library
        </Link>
        <span>Last updated {new Date(playlist.updatedAt).toLocaleDateString()}</span>
      </div>

      {/* Playlist Header & Metadata Controls */}
      <section
        className="rounded-3xl border border-white/10 p-6 sm:p-8 shadow-2xl"
        style={{
          background: `radial-gradient(circle at top left, ${getMoodTint(
            playlist.mood
          )}, #181818 65%, #121212 100%)`,
        }}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div
              className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl text-5xl font-bold text-white shadow-2xl"
              style={{ background: coverGradient }}
              aria-hidden="true"
            >
              ♫
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    playlist.status === 'saved'
                      ? 'bg-[#1DB954] text-black'
                      : 'bg-amber-400 text-black'
                  }`}
                >
                  {playlist.status}
                </span>
                <span className="rounded-full bg-[#242424] px-2.5 py-0.5 text-[11px] font-semibold text-neutral-300">
                  {playlist.isPublic ? 'Public' : 'Private'}
                </span>
                <span className="rounded-full bg-[#1DB954]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#1DB954]">
                  {playlist.mood || 'Mixed'}
                </span>
              </div>

              <h1 className="mt-2 text-2xl font-black text-white sm:text-4xl">
                {playlist.name}
              </h1>
              <p className="mt-1 text-xs font-medium text-neutral-300">
                By {playlist.owner?.name || 'You'} • {songs.length}{' '}
                {songs.length === 1 ? 'track' : 'tracks'} • {formatTotalDuration(songs)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={songs.length === 0}
              onClick={() => playQueue(songs, 0)}
              className="inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2 text-sm font-extrabold text-black shadow-lg hover:scale-105 hover:bg-[#1ED760] disabled:opacity-40 transition focus:outline-none focus:ring-2 focus:ring-white"
            >
              <PlayIcon className="h-4 w-4" />
              Play All
            </button>
            <button
              type="button"
              disabled={songs.length === 0}
              onClick={() => playQueue(songs, 0, true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-4 py-2 text-xs font-bold text-white hover:bg-black/70 disabled:opacity-40 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              <ShuffleIcon className="h-3.5 w-3.5" />
              Shuffle
            </button>

            {isOwner && (
              <>
                <button
                  type="button"
                  disabled={savingMeta}
                  onClick={handleToggleStatus}
                  className="rounded-full border border-white/15 bg-[#242424] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2e2e2e] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
                >
                  {playlist.status === 'saved' ? 'Move to Draft' : 'Mark as Saved'}
                </button>
                <button
                  type="button"
                  disabled={savingMeta}
                  onClick={handleToggleVisibility}
                  className="rounded-full border border-white/15 bg-[#242424] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2e2e2e] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
                >
                  {playlist.isPublic ? 'Make Private' : 'Make Public'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddSongs((v) => !v)}
                  className="rounded-full border border-[#1DB954]/50 px-4 py-2 text-xs font-semibold text-[#1DB954] hover:bg-[#1DB954]/10 focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
                >
                  {showAddSongs ? 'Close Catalog' : '+ Add Songs'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteOpen(true)}
                  className="rounded-full border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/15 focus:outline-none focus:ring-2 focus:ring-red-400"
                >
                  Delete Playlist
                </button>
              </>
            )}
          </div>
        </div>

        {/* Rename Form */}
        {isOwner && (
          <form
            onSubmit={handleRenameSubmit}
            className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-end"
          >
            <div className="flex-1 max-w-md">
              <label htmlFor="rename-playlist-input" className="block text-xs font-semibold text-neutral-300">
                Rename Playlist
              </label>
              <input
                id="rename-playlist-input"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (nameError) setNameError('');
                }}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#121212] px-3.5 py-2 text-sm text-white focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/50"
              />
              {nameError && (
                <p role="alert" className="mt-1 text-xs text-red-400">
                  {nameError}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={savingMeta || nameInput.trim() === playlist.name}
              className="self-start rounded-full bg-white px-5 py-2 text-xs font-bold text-black hover:bg-neutral-200 disabled:opacity-40 sm:self-auto focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              {savingMeta ? 'Saving...' : 'Save Name'}
            </button>
          </form>
        )}
      </section>

      {/* Expandable Add Songs Panel */}
      {isOwner && showAddSongs && (
        <section className="space-y-4 rounded-2xl border border-[#1DB954]/35 bg-[#161616] p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Add Songs from Catalog</h2>
              <p className="text-xs text-neutral-400">
                Search songs and add them directly into &ldquo;{playlist.name}&rdquo;
              </p>
            </div>
            <div className="w-full sm:w-72">
              <SearchBar
                value={catalogSearch}
                onSearch={setCatalogSearch}
                placeholder="Search songs to add..."
                label="Search catalog songs"
              />
            </div>
          </div>

          {catalogLoading ? (
            <Loader label="Searching catalog..." />
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {catalogSongs.map((song) => {
                const alreadyAdded = existingSongIds.has(song._id);
                return (
                  <div
                    key={song._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#181818] p-3"
                  >
                    <button
                      type="button"
                      onClick={() => playSong(song, catalogSongs)}
                      aria-label={`Preview ${song.title}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
                      style={{ background: song.color }}
                    >
                      ▶
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">{song.title}</p>
                      <p className="truncate text-xs text-neutral-400">
                        {song.artist} • {formatDuration(song.duration)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={alreadyAdded || addingSongId === song._id}
                      onClick={() => handleAddSong(song)}
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                        alreadyAdded
                          ? 'bg-[#242424] text-neutral-500 cursor-default'
                          : 'bg-[#1DB954] text-black hover:bg-[#1ED760]'
                      }`}
                    >
                      {alreadyAdded ? 'Added' : addingSongId === song._id ? '...' : '+ Add'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Playlist Tracks: Drag & Drop Reorder + Bulk Delete */}
      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold text-white">Playlist Tracks</h2>
          {isOwner && (
            <p className="text-xs text-neutral-400">
              Drag rows (⋮⋮) or use ↑ / ↓ to reorder • Select checkboxes for bulk removal
            </p>
          )}
        </div>

        {isOwner && (
          <BulkActionToolbar
            selectedCount={selectedIds.length}
            totalCount={songs.length}
            onSelectAll={() => setSelectedIds(songs.map((s) => s._id))}
            onClearSelection={() => setSelectedIds([])}
            onBulkRemove={() => setConfirmBulkOpen(true)}
            loading={bulkRemoving}
          />
        )}

        <SongList
          songs={songs}
          selectable={isOwner}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
          draggable={isOwner}
          onReorder={handleReorder}
          emptyTitle="This playlist is empty"
          emptyDescription={
            isOwner
              ? 'Click "+ Add Songs" above to populate your playlist.'
              : 'No tracks have been added yet.'
          }
        />
      </section>

      <ConfirmModal
        isOpen={confirmBulkOpen}
        title="Remove Selected Tracks"
        message={`Remove ${selectedIds.length} selected ${
          selectedIds.length === 1 ? 'song' : 'songs'
        } from "${playlist.name}"?`}
        confirmText="Remove Selected"
        loading={bulkRemoving}
        onConfirm={handleBulkRemove}
        onCancel={() => setConfirmBulkOpen(false)}
      />

      <ConfirmModal
        isOpen={confirmDeleteOpen}
        title="Delete Playlist"
        message={`Permanently delete "${playlist.name}"? This cannot be undone.`}
        confirmText="Delete Playlist"
        loading={deletingPlaylist}
        onConfirm={handleDeletePlaylist}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
