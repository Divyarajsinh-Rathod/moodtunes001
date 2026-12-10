import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import SearchBar from '../components/SearchBar';
import FilterSortBar from '../components/FilterSortBar';
import PlaylistCard from '../components/PlaylistCard';
import ConfirmModal from '../components/ConfirmModal';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import { LibraryIcon } from '../components/Icons';

const MOODS = ['Happy', 'Sad', 'Workout', 'Study', 'Relax', 'Party'];
const SORT_OPTIONS = [
  { value: 'updatedAt', label: 'Recently Updated' },
  { value: 'createdAt', label: 'Date Created' },
  { value: 'name', label: 'Name' },
];

export default function LibraryPage() {
  const { playQueue } = usePlayer();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [moodFilter, setMoodFilter] = useState('all');
  const [sort, setSort] = useState('updatedAt');
  const [order, setOrder] = useState('desc');

  // Create new playlist inline modal/card
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newMood, setNewMood] = useState('Happy');
  const [newStatus, setNewStatus] = useState('saved');
  const [newNameError, setNewNameError] = useState('');
  const [creating, setCreating] = useState(false);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPlaylists = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/playlists', {
        params: {
          q: searchQuery,
          status: statusFilter === 'all' ? '' : statusFilter,
          mood: moodFilter === 'all' ? '' : moodFilter,
          sort,
          order,
          limit: 50,
        },
        _skipToast: true,
      });
      setPlaylists(res.data?.data?.playlists || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your library');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, moodFilter, sort, order]);

  useEffect(() => {
    fetchPlaylists();
  }, [fetchPlaylists]);

  const handleSearch = useCallback((term) => {
    setSearchQuery(term);
  }, []);

  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setMoodFilter('all');
    setSort('updatedAt');
    setOrder('desc');
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    setNewNameError('');
    if (!newName.trim()) {
      setNewNameError('Playlist name is required.');
      return;
    }

    setCreating(true);
    try {
      const res = await api.post('/playlists', {
        name: newName.trim(),
        mood: newMood,
        status: newStatus,
        songs: [],
      });
      const created = res.data.data;
      showToast(`Created "${created.name}"`, 'success');
      setNewName('');
      setShowCreateForm(false);
      navigate(`/playlist/${created._id}`);
    } catch {
      // handled by axios interceptor
    } finally {
      setCreating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/playlists/${deleteTarget._id}`);
      setPlaylists((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      showToast(`Deleted "${deleteTarget.name}"`, 'success');
      setDeleteTarget(null);
    } catch {
      // handled by axios interceptor
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Your Library</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Manage saved mixes and drafts. Click any playlist to drag-reorder or bulk-edit songs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="self-start rounded-full bg-[#1DB954] px-5 py-2.5 text-sm font-bold text-black hover:bg-[#1ED760] transition focus:outline-none focus:ring-2 focus:ring-white"
        >
          {showCreateForm ? '✕ Cancel' : '+ New Playlist'}
        </button>
      </div>

      {/* Create New Playlist Drawer */}
      {showCreateForm && (
        <form
          onSubmit={handleCreatePlaylist}
          className="grid gap-4 rounded-2xl border border-[#1DB954]/40 bg-[#181818] p-5 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-5">
            <label htmlFor="new-pl-name" className="block text-xs font-semibold text-neutral-300">
              Playlist Name
            </label>
            <input
              id="new-pl-name"
              type="text"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (newNameError) setNewNameError('');
              }}
              placeholder="Weekend Chillout"
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#121212] px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:border-[#1DB954] focus:outline-none"
            />
            {newNameError && (
              <p role="alert" className="mt-1 text-xs text-red-400">
                {newNameError}
              </p>
            )}
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="new-pl-mood" className="block text-xs font-semibold text-neutral-300">
              Mood Tag
            </label>
            <select
              id="new-pl-mood"
              value={newMood}
              onChange={(e) => setNewMood(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#121212] px-3 py-2 text-sm text-white focus:border-[#1DB954] focus:outline-none"
            >
              {MOODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="new-pl-status" className="block text-xs font-semibold text-neutral-300">
              Status
            </label>
            <select
              id="new-pl-status"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#121212] px-3 py-2 text-sm text-white focus:border-[#1DB954] focus:outline-none"
            >
              <option value="saved">Saved</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={creating}
              className="w-full rounded-full bg-[#1DB954] px-4 py-2 text-sm font-bold text-black hover:bg-[#1ED760] disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="space-y-3">
        <div className="max-w-md">
          <SearchBar
            value={searchQuery}
            onSearch={handleSearch}
            placeholder="Search your playlists by name or mood..."
            label="Search playlists"
          />
        </div>
        <FilterSortBar
          moods={MOODS}
          selectedMood={moodFilter}
          onMoodChange={setMoodFilter}
          showStatusFilter
          selectedStatus={statusFilter}
          onStatusChange={setStatusFilter}
          sortOptions={SORT_OPTIONS}
          sortValue={sort}
          onSortChange={setSort}
          sortOrder={order}
          onOrderToggle={() => setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
          onReset={handleReset}
        />
      </div>

      {/* Playlists Grid */}
      {loading ? (
        <Loader label="Loading your playlists..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchPlaylists} />
      ) : playlists.length === 0 ? (
        <EmptyState
          icon={<LibraryIcon className="h-6 w-6" />}
          title="No playlists found"
          description="Generate a mood playlist or create a new custom playlist to get started."
          actionLabel="Explore Moods"
          actionTo="/mood"
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {playlists.map((playlist) => (
            <PlaylistCard
              key={playlist._id}
              playlist={playlist}
              onPlay={(pl) => playQueue(pl.songs || [], 0)}
              onDelete={(pl) => setDeleteTarget(pl)}
            />
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Playlist"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Delete Playlist"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
