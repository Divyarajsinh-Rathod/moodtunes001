import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useFetch } from '../hooks/useFetch';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import MoodCard from '../components/MoodCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import { getMoodTint } from '../utils/formatters';

export default function MoodDiscoveryPage() {
  const { data: moods, loading, error, refetch } = useFetch('/moods');
  const { playQueue } = usePlayer();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [hoveredMood, setHoveredMood] = useState(null);

  const handleQuickPlay = async (mood) => {
    try {
      const res = await api.get(`/moods/${encodeURIComponent(mood.name)}/songs`, {
        params: { limit: 15, shuffle: 'true' },
      });
      const list = res.data?.data?.songs || [];
      if (list.length > 0) {
        playQueue(list, 0);
        showToast(`Playing ${mood.name} Smart Mix`, 'success', 2200);
      }
    } catch {
      // handled by axios
    }
  };

  return (
    <div className="space-y-8">
      <div
        className="rounded-3xl border border-white/10 p-6 sm:p-10 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at top left, ${getMoodTint(
            hoveredMood || 'happy'
          )}, #181818 65%, #121212 100%)`,
        }}
      >
        <span className="text-xs font-bold uppercase tracking-widest text-[#1DB954]">
          Smart Playlist Generator
        </span>
        <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">
          How are you feeling today?
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-300">
          Hover over any mood card to preview its atmospheric glow and hit ▶ for instant playback,
          or open its Smart Mix to drag-reorder, bulk-trim, and save to your library.
        </p>
      </div>

      {loading ? (
        <Loader label="Loading mood selector..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : !moods || moods.length === 0 ? (
        <EmptyState
          title="No moods available"
          description="Seed the database to populate mood categories."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {moods.map((mood) => (
            <div
              key={mood._id || mood.name}
              onMouseEnter={() => setHoveredMood(mood.name)}
              onMouseLeave={() => setHoveredMood(null)}
            >
              <MoodCard
                mood={mood}
                onSelect={(selected) => navigate(`/mood/${encodeURIComponent(selected.name)}`)}
                onQuickPlay={handleQuickPlay}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
