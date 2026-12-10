import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import MoodCard from '../components/MoodCard';
import SearchBar from '../components/SearchBar';
import FilterSortBar from '../components/FilterSortBar';
import SongList from '../components/SongList';
import ArtworkThumb from '../components/ArtworkThumb';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { HeartIcon, MoodIcon, PlayIcon, VerifiedBadgeIcon, VideoIcon } from '../components/Icons';
import { formatRelativeTime, getInitials, getMoodGradient, getMoodTint } from '../utils/formatters';

const MOOD_NAMES = ['Happy', 'Sad', 'Workout', 'Study', 'Relax', 'Party'];
const SONG_SORT_OPTIONS = [
  { value: 'plays', label: 'Most Played' },
  { value: 'title', label: 'Title' },
  { value: 'artist', label: 'Artist' },
  { value: 'duration', label: 'Duration' },
  { value: 'year', label: 'Release Year' },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomePage() {
  const { user, isAuthenticated, isArtistFollowed, toggleFollowArtist } = useAuth();
  const { currentSong, playQueue, playSong, openVideoPlayer, playVersion } = usePlayer();
  const { showToast } = useToast();

  const {
    data: moods,
    loading: moodsLoading,
    error: moodsError,
    refetch: refetchMoods,
  } = useFetch('/moods');

  const { data: artists } = useFetch('/songs/artists', { skipToast: true });

  const catalogSectionRef = useRef(null);

  const [hoveredMood, setHoveredMood] = useState(null);
  const [spotlightTab, setSpotlightTab] = useState('all'); // 'all' | 'indian' | 'global'
  const [starsTab, setStarsTab] = useState('indian'); // 'indian' | 'global' | 'all'
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [genre, setGenre] = useState('all');
  const [moodFilter, setMoodFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [artistFilter, setArtistFilter] = useState('all');
  const [indianStarsOnly, setIndianStarsOnly] = useState(false);
  const [sort, setSort] = useState('plays');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [songsData, setSongsData] = useState({
    songs: [],
    genres: [],
    languages: [],
    pagination: { total: 0, page: 1, totalPages: 1 },
  });
  const [songsLoading, setSongsLoading] = useState(true);
  const [songsError, setSongsError] = useState(null);

  const [featuredSongs, setFeaturedSongs] = useState([]);
  const [userPlaylists, setUserPlaylists] = useState([]);
  const [recentPlays, setRecentPlays] = useState([]);
  const [addingSongId, setAddingSongId] = useState(null);

  const displayedStars = useMemo(() => {
    const withPhotos = (artists || []).filter((a) => Boolean(a.imageUrl));
    if (starsTab === 'indian') return withPhotos.filter((a) => a.isIndianStar);
    if (starsTab === 'global') return withPhotos.filter((a) => !a.isIndianStar);
    return withPhotos;
  }, [artists, starsTab]);

  const selectedArtistObj = useMemo(() => {
    if (artistFilter === 'all' || !artists) return null;
    return artists.find((a) => a.name.toLowerCase() === artistFilter.toLowerCase()) || null;
  }, [artists, artistFilter]);

  // Fetch flagship tracks for Featured Drop Hero & Video Spotlight
  useEffect(() => {
    let active = true;
    async function loadFeatured() {
      try {
        const res = await api.get('/songs', {
          params: { sort: 'plays', order: 'desc', limit: 10 },
          _skipToast: true,
        });
        if (active) {
          const list = (res.data?.data?.songs || []).filter((s) => Boolean(s.videoUrl));
          setFeaturedSongs(list.slice(0, 6));
        }
      } catch {
        // non-fatal
      }
    }
    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  // Auto-advance hero spotlight gently every 7s
  useEffect(() => {
    if (featuredSongs.length <= 1) return undefined;
    const timer = setInterval(() => {
      setHeroSlideIdx((idx) => (idx + 1) % Math.min(4, featuredSongs.length));
    }, 7000);
    return () => clearInterval(timer);
  }, [featuredSongs.length]);

  const fetchSongs = useCallback(async () => {
    setSongsLoading(true);
    setSongsError(null);
    try {
      const res = await api.get('/songs', {
        params: {
          q: searchQuery,
          genre: genre === 'all' ? '' : genre,
          mood: moodFilter === 'all' ? '' : moodFilter,
          language: languageFilter === 'all' ? '' : languageFilter,
          artist: artistFilter === 'all' ? '' : artistFilter,
          indianStars: indianStarsOnly ? 'true' : '',
          sort,
          order,
          page,
          limit: 12,
        },
        _skipToast: true,
      });
      setSongsData(res.data.data);
    } catch (err) {
      setSongsError(err.response?.data?.message || 'Failed to load songs');
    } finally {
      setSongsLoading(false);
    }
  }, [searchQuery, genre, moodFilter, languageFilter, artistFilter, indianStarsOnly, sort, order, page]);

  useEffect(() => {
    fetchSongs();
  }, [fetchSongs]);

  useEffect(() => {
    if (!isAuthenticated) {
      setUserPlaylists([]);
      setRecentPlays([]);
      return;
    }
    let active = true;
    async function loadUserContext() {
      try {
        const [plRes, dashRes] = await Promise.all([
          api.get('/playlists', { params: { limit: 20 }, _skipToast: true }),
          api.get('/dashboard', { _skipToast: true }),
        ]);
        if (active) {
          setUserPlaylists(plRes.data?.data?.playlists || []);
          setRecentPlays((dashRes.data?.data?.recentPlays || []).slice(0, 4));
        }
      } catch {
        // non-fatal
      }
    }
    loadUserContext();
    return () => {
      active = false;
    };
  }, [isAuthenticated, playVersion]);

  const handleSearch = useCallback((term) => {
    setSearchQuery((prev) => {
      if (prev !== term) setPage(1);
      return term;
    });
  }, []);

  const handleSpotlightTab = (tab) => {
    setSpotlightTab(tab);
    setPage(1);
    if (tab === 'indian') {
      setIndianStarsOnly(true);
      setLanguageFilter('all');
    } else if (tab === 'global') {
      setIndianStarsOnly(false);
      setLanguageFilter('English');
    } else {
      setIndianStarsOnly(false);
      setLanguageFilter('all');
    }
  };

  const handleSelectArtist = (artistName) => {
    setArtistFilter((prev) => (prev === artistName ? 'all' : artistName));
    setPage(1);
    setTimeout(() => {
      catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleResetFilters = () => {
    setSpotlightTab('all');
    setSearchQuery('');
    setGenre('all');
    setMoodFilter('all');
    setLanguageFilter('all');
    setArtistFilter('all');
    setIndianStarsOnly(false);
    setSort('plays');
    setOrder('desc');
    setPage(1);
  };

  const handleQuickPlayMood = async (mood) => {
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

  const handlePlayIndianTopHits = async () => {
    try {
      const res = await api.get('/songs', {
        params: { indianStars: 'true', sort: 'plays', order: 'desc', limit: 24 },
      });
      const list = res.data?.data?.songs || [];
      if (list.length > 0) {
        playQueue(list, 0);
        showToast('Playing Indian Music Stars Top Hits', 'success', 2400);
      }
    } catch {
      // handled by axios
    }
  };

  const handlePlayArtist = (artistObj) => {
    if (artistObj?.topSongs?.length) {
      playQueue(artistObj.topSongs, 0);
      showToast(`Streaming ${artistObj.name}`, 'success', 2000);
    }
  };

  const handleQuickAddToPlaylist = async (playlistId, song) => {
    if (!playlistId) return;
    setAddingSongId(song._id);
    try {
      const res = await api.patch(`/playlists/${playlistId}/songs`, {
        songIds: [song._id],
      });
      const updatedName = res.data?.data?.name || 'playlist';
      showToast(`Added "${song.title}" to ${updatedName}`, 'success');
    } catch {
      // handled by axios
    } finally {
      setAddingSongId(null);
    }
  };

  const heroTrack = featuredSongs[heroSlideIdx] || null;
  const activeAmbientTint = getMoodTint(
    hoveredMood || currentSong?.moodTags?.[0] || heroTrack?.moodTags?.[0] || 'happy'
  );

  return (
    <div className="space-y-10">
      {/* LUXURY FEATURED DROP HERO + QUICK-ACCESS BENTO */}
      <section
        className="relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-7 transition-all duration-700 shadow-2xl"
        style={{
          background: `radial-gradient(circle at top left, ${activeAmbientTint}, rgba(22,22,22,0.96) 60%, #121212 100%)`,
        }}
      >
        {/* Top Greeting + Filter Chips */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#1DB954]">
              {isAuthenticated ? `${getGreeting()}, ${user?.name}` : `${getGreeting()} • MoodTunes`}
            </p>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">
              Stream Real Stars &amp; Mood Mixes
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Catalog spotlight">
            {[
              { id: 'all', label: 'All' },
              { id: 'indian', label: '🇮🇳 Indian Stars' },
              { id: 'global', label: '🌍 Global Icons' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={spotlightTab === tab.id}
                onClick={() => handleSpotlightTab(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
                  spotlightTab === tab.id
                    ? 'bg-white text-black shadow-md'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Featured Music Drop Banner */}
        {heroTrack && (
          <div className="relative mt-5 overflow-hidden rounded-2xl border border-white/15 bg-black/50 p-5 sm:p-6">
            {heroTrack.videoUrl && (
              <video
                key={heroTrack.videoUrl}
                src={heroTrack.videoUrl}
                autoPlay
                muted
                loop
                playsInline
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/30" />

            <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4 sm:gap-5">
                <ArtworkThumb
                  imageUrl={heroTrack.imageUrl}
                  color={heroTrack.color}
                  alt={heroTrack.title}
                  className="h-20 w-20 sm:h-28 sm:w-28 rounded-2xl ring-2 ring-white/20 shadow-2xl"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#1DB954] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-black">
                      Featured Hit
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                      {heroTrack.genre} • {heroTrack.language}
                    </span>
                  </div>
                  <h2 className="mt-2 truncate text-xl font-black text-white sm:text-3xl">
                    {heroTrack.title}
                  </h2>
                  <div className="mt-1 flex items-center gap-2">
                    <ArtworkThumb
                      imageUrl={heroTrack.artistImageUrl || heroTrack.imageUrl}
                      color={heroTrack.color}
                      alt={heroTrack.artist}
                      className="h-5 w-5 rounded-full"
                    />
                    <p className="truncate text-xs sm:text-sm font-semibold text-neutral-200">
                      {heroTrack.artist} • {heroTrack.album}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => playSong(heroTrack, featuredSongs)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-black shadow-lg shadow-[#1DB954]/25 hover:scale-105 hover:bg-[#1ED760] transition focus:outline-none focus:ring-2 focus:ring-white"
                >
                  <PlayIcon className="h-4 w-4" />
                  Play Now
                </button>
                <button
                  type="button"
                  onClick={() => openVideoPlayer(heroTrack, featuredSongs)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/50 px-4 py-2.5 text-xs sm:text-sm font-bold text-white backdrop-blur-md hover:border-[#1DB954] hover:text-[#1DB954] transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
                >
                  <VideoIcon className="h-4 w-4" />
                  Watch Video
                </button>
              </div>
            </div>

            {/* Slide Selector Dots */}
            <div className="relative z-10 mt-4 flex items-center gap-1.5">
              {featuredSongs.slice(0, 4).map((item, idx) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => setHeroSlideIdx(idx)}
                  aria-label={`Show featured track ${item.title}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === heroSlideIdx ? 'w-7 bg-[#1DB954]' : 'w-2 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Classic Spotify 2x3 Quick-Access Shortcut Grid */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/liked"
            className="group flex items-center justify-between overflow-hidden rounded-xl bg-white/[0.08] pr-3 hover:bg-white/[0.16] transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-gradient-to-br from-[#450af5] to-[#c4efd9] text-white">
                <HeartIcon filled className="h-6 w-6" />
              </div>
              <span className="truncate text-sm font-bold text-white">Liked Songs</span>
            </div>
            <span className="text-xs font-bold text-neutral-300 group-hover:text-[#1DB954]">Open →</span>
          </Link>

          <div className="group flex items-center justify-between overflow-hidden rounded-xl bg-white/[0.08] pr-3 hover:bg-white/[0.16] transition">
            <button
              type="button"
              onClick={() => handleSpotlightTab('indian')}
              className="flex min-w-0 flex-1 items-center gap-3 text-left focus:outline-none"
            >
              <ArtworkThumb
                imageUrl="/assets/artists/arijit-singh.jpg"
                color="linear-gradient(135deg, #f97316 0%, #db2777 100%)"
                alt="Arijit Singh"
                className="h-14 w-14 rounded-none"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">Indian Stars Radio</p>
                <p className="truncate text-[11px] text-neutral-300">Arijit, Rahman, Diljit &amp; more</p>
              </div>
            </button>
            <button
              type="button"
              onClick={handlePlayIndianTopHits}
              aria-label="Play Indian Stars Top Hits"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1DB954] text-black opacity-0 shadow-lg transition hover:scale-105 group-hover:opacity-100 focus:opacity-100"
            >
              <PlayIcon className="h-4 w-4 translate-x-[1px]" />
            </button>
          </div>

          {(moods || []).slice(0, 4).map((mood) => (
            <div
              key={mood.name}
              onMouseEnter={() => setHoveredMood(mood.name)}
              onMouseLeave={() => setHoveredMood(null)}
              className="group flex items-center justify-between overflow-hidden rounded-xl bg-white/[0.08] pr-3 hover:bg-white/[0.16] transition"
            >
              <Link
                to={`/mood/${encodeURIComponent(mood.name)}`}
                className="flex min-w-0 flex-1 items-center gap-3 focus:outline-none"
              >
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center text-white"
                  style={{ background: getMoodGradient(mood.name) }}
                  aria-hidden="true"
                >
                  <MoodIcon name={mood.name} className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">{mood.name} Mix</p>
                  <p className="truncate text-[11px] text-neutral-300">{mood.songCount || 0} songs</p>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => handleQuickPlayMood(mood)}
                aria-label={`Play ${mood.name} mix`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1DB954] text-black opacity-0 shadow-lg transition hover:scale-105 group-hover:opacity-100 focus:opacity-100"
              >
                <PlayIcon className="h-4 w-4 translate-x-[1px]" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* POPULAR MUSIC STARS WITH REAL ARTIST PORTRAITS */}
      {displayedStars.length > 0 && (
        <section aria-labelledby="music-stars-heading" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                Real Studio Audio &amp; Artist Profiles
              </span>
              <h2 id="music-stars-heading" className="text-2xl font-black text-white">
                Popular Music Stars
              </h2>
              <p className="text-xs text-neutral-400">
                Hover ▶ to play their top tracks, or click any star&apos;s portrait to open their verified artist shelf
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'indian', label: '🇮🇳 Indian Stars' },
                { id: 'global', label: '🌍 Global Icons' },
                { id: 'all', label: 'All Stars' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setStarsTab(t.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    starsTab === t.id
                      ? 'bg-[#1DB954] text-black shadow'
                      : 'bg-[#1f1f1f] text-neutral-300 hover:bg-[#2a2a2a]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {displayedStars.map((artistObj) => {
              const isSelected = artistFilter.toLowerCase() === artistObj.name.toLowerCase();
              const followed = isArtistFollowed(artistObj.name);
              return (
                <article
                  key={artistObj.name}
                  className={`group relative flex flex-col items-center rounded-2xl border p-4 text-center transition duration-300 hover:-translate-y-1 shadow-lg ${
                    isSelected
                      ? 'border-[#1DB954] bg-[#252525]'
                      : 'border-white/10 bg-[#181818] hover:border-white/25 hover:bg-[#232323]'
                  }`}
                >
                  <div className="relative mb-3">
                    <button
                      type="button"
                      onClick={() => handleSelectArtist(artistObj.name)}
                      className="block rounded-full focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
                      aria-label={`View songs by ${artistObj.name}`}
                    >
                      <ArtworkThumb
                        imageUrl={artistObj.imageUrl}
                        color={artistObj.color}
                        alt={artistObj.name}
                        fallbackText={getInitials(artistObj.name)}
                        className="h-24 w-24 rounded-full ring-2 ring-white/15 transition duration-300 group-hover:scale-105 group-hover:ring-[#1DB954]/80"
                        textClassName="text-2xl font-black text-white"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => handlePlayArtist(artistObj)}
                      aria-label={`Play tracks by ${artistObj.name}`}
                      className="absolute bottom-0 right-0 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-[#1DB954] text-black opacity-0 shadow-xl transition duration-200 hover:scale-105 hover:bg-[#1ED760] group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100"
                    >
                      <PlayIcon className="h-4 w-4 translate-x-[1px]" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectArtist(artistObj.name)}
                    className="w-full truncate text-sm font-bold text-white hover:text-[#1DB954]"
                  >
                    {artistObj.name}
                  </button>
                  <p className="mt-0.5 truncate text-[11px] text-neutral-400">
                    {(artistObj.languages || []).join(' • ')} • {artistObj.trackCount}{' '}
                    {artistObj.trackCount === 1 ? 'hit' : 'hits'}
                  </p>

                  <button
                    type="button"
                    onClick={() => toggleFollowArtist(artistObj.name)}
                    className={`mt-2.5 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      followed
                        ? 'bg-[#1DB954]/20 text-[#1DB954] border border-[#1DB954]/40'
                        : 'border border-white/15 text-neutral-300 hover:border-white hover:text-white'
                    }`}
                  >
                    {followed ? '✓ Following' : '+ Follow'}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* MUSIC VIDEOS SPOTLIGHT */}
      {featuredSongs.length > 0 && (
        <section aria-labelledby="music-videos-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#1DB954]">
                Watch &amp; Listen
              </span>
              <h2 id="music-videos-heading" className="text-2xl font-black text-white">
                Music Videos Spotlight
              </h2>
              <p className="text-xs text-neutral-400">
                Hover to preview visuals or click any card to stream real song audio with full-screen video
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredSongs.slice(0, 4).map((song) => (
              <button
                key={song._id}
                type="button"
                onClick={() => openVideoPlayer(song, featuredSongs)}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#181818] text-left shadow-lg transition duration-300 hover:-translate-y-1 hover:border-[#1DB954]/50 focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  <video
                    src={song.videoUrl}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                    onMouseLeave={(e) => {
                      e.currentTarget.pause();
                      e.currentTarget.currentTime = 0;
                    }}
                    className="h-full w-full object-cover opacity-85 transition duration-300 group-hover:scale-105 group-hover:opacity-100"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1DB954] backdrop-blur-sm">
                    <VideoIcon className="h-3 w-3" />
                    Music Video
                  </span>
                  <div className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#1DB954] text-black shadow-xl transition group-hover:scale-110">
                    <PlayIcon className="h-4 w-4 translate-x-[1px]" />
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3.5">
                  <ArtworkThumb
                    imageUrl={song.imageUrl}
                    color={song.color}
                    alt={song.artist}
                    className="h-11 w-11 rounded-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-white group-hover:text-[#1DB954] transition">
                      {song.title}
                    </p>
                    <p className="truncate text-xs text-neutral-400">
                      {song.artist} • {song.genre}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Browse by Mood */}
      <section aria-labelledby="home-moods-heading">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 id="home-moods-heading" className="text-2xl font-black text-white">
              Mood-Based Smart Playlists
            </h2>
            <p className="text-xs text-neutral-400">
              Hover ▶ to stream instantly, or click a card to customize, reorder, and save
            </p>
          </div>
          <Link
            to="/mood"
            className="text-xs font-bold uppercase tracking-wider text-[#1DB954] hover:underline"
          >
            All Moods →
          </Link>
        </div>

        {moodsLoading ? (
          <Loader label="Loading moods..." />
        ) : moodsError ? (
          <ErrorMessage message={moodsError} onRetry={refetchMoods} />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {(moods || []).map((mood) => (
              <div
                key={mood._id || mood.name}
                onMouseEnter={() => setHoveredMood(mood.name)}
                onMouseLeave={() => setHoveredMood(null)}
              >
                <MoodCard mood={mood} onQuickPlay={handleQuickPlayMood} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recently Played Strip */}
      {isAuthenticated && recentPlays.length > 0 && (
        <section aria-labelledby="home-recent-heading">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="home-recent-heading" className="text-xl font-black text-white">
              Jump Back In
            </h2>
            <Link to="/dashboard" className="text-xs font-bold text-[#1DB954] hover:underline">
              Analytics →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentPlays.map((entry) => (
              <button
                key={entry._id}
                type="button"
                onClick={() => playSong(entry.song, recentPlays.map((r) => r.song))}
                className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#181818] p-3 text-left hover:bg-[#242424] transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
              >
                <ArtworkThumb
                  imageUrl={entry.song.imageUrl}
                  color={entry.song.color}
                  alt={entry.song.artist}
                  className="h-12 w-12 rounded-lg"
                >
                  <div className="absolute inset-0 hidden items-center justify-center bg-black/50 text-white group-hover:flex">
                    <PlayIcon className="h-5 w-5" />
                  </div>
                </ArtworkThumb>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white group-hover:text-[#1DB954] transition">
                    {entry.song.title}
                  </p>
                  <p className="truncate text-xs text-neutral-400">
                    {entry.song.artist} • {formatRelativeTime(entry.playedAt)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* FULL CATALOG EXPLORER (+ VERIFIED ARTIST HERO BANNER WHEN SELECTED) */}
      <section ref={catalogSectionRef} aria-labelledby="home-songs-heading" className="space-y-4 scroll-mt-20">
        {selectedArtistObj && (
          <div
            className="flex flex-col gap-5 rounded-3xl border border-white/15 p-6 sm:flex-row sm:items-center sm:justify-between shadow-2xl"
            style={{
              background: `linear-gradient(135deg, rgba(29,185,84,0.22) 0%, #181818 55%, #121212 100%)`,
            }}
          >
            <div className="flex items-center gap-5">
              <ArtworkThumb
                imageUrl={selectedArtistObj.imageUrl}
                color={selectedArtistObj.color}
                alt={selectedArtistObj.name}
                className="h-24 w-24 rounded-full ring-4 ring-[#1DB954]/50 shadow-2xl"
              />
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-400">
                  <VerifiedBadgeIcon className="h-4 w-4 text-sky-400" />
                  <span>Verified Artist</span>
                </div>
                <h2 className="mt-1 text-2xl font-black text-white sm:text-4xl">
                  {selectedArtistObj.name}
                </h2>
                <p className="mt-1 text-xs font-medium text-neutral-300">
                  {(selectedArtistObj.totalPlays || 0).toLocaleString()} monthly plays •{' '}
                  {selectedArtistObj.trackCount} tracks • {(selectedArtistObj.genres || []).join(', ')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handlePlayArtist(selectedArtistObj)}
                className="inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2 text-xs font-extrabold text-black hover:bg-[#1ED760] transition"
              >
                <PlayIcon className="h-4 w-4" />
                Play All
              </button>
              {selectedArtistObj.topSongs?.[0]?.videoUrl && (
                <button
                  type="button"
                  onClick={() => openVideoPlayer(selectedArtistObj.topSongs[0], selectedArtistObj.topSongs)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-4 py-2 text-xs font-bold text-white hover:border-[#1DB954] hover:text-[#1DB954]"
                >
                  <VideoIcon className="h-3.5 w-3.5" />
                  Watch Video
                </button>
              )}
              <button
                type="button"
                onClick={() => toggleFollowArtist(selectedArtistObj.name)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  isArtistFollowed(selectedArtistObj.name)
                    ? 'border border-[#1DB954] bg-[#1DB954]/20 text-[#1DB954]'
                    : 'border border-white/20 text-white hover:bg-white/10'
                }`}
              >
                {isArtistFollowed(selectedArtistObj.name) ? '✓ Following' : '+ Follow'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setArtistFilter('all');
                  setPage(1);
                }}
                className="rounded-full px-3 py-2 text-xs font-semibold text-neutral-400 hover:text-white"
              >
                Show All
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="home-songs-heading" className="text-2xl font-black text-white">
              {selectedArtistObj ? `${selectedArtistObj.name} Discography` : 'Explore Full Catalog'}
            </h2>
            <p className="text-xs text-neutral-400">
              {songsData.pagination?.total || 0} songs • Real star audio previews, album covers &amp; synced music videos
            </p>
          </div>
          <div className="w-full sm:w-80">
            <SearchBar
              value={searchQuery}
              onSearch={handleSearch}
              placeholder="Search songs, Arijit, Weeknd, albums..."
              label="Search songs"
            />
          </div>
        </div>

        <FilterSortBar
          genres={songsData.genres || []}
          selectedGenre={genre}
          onGenreChange={(g) => {
            setGenre(g);
            setPage(1);
          }}
          moods={MOOD_NAMES}
          selectedMood={moodFilter}
          onMoodChange={(m) => {
            setMoodFilter(m);
            setPage(1);
          }}
          languages={songsData.languages || []}
          selectedLanguage={languageFilter}
          onLanguageChange={(l) => {
            setLanguageFilter(l);
            setPage(1);
          }}
          sortOptions={SONG_SORT_OPTIONS}
          sortValue={sort}
          onSortChange={(s) => {
            setSort(s);
            setPage(1);
          }}
          sortOrder={order}
          onOrderToggle={() => {
            setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
            setPage(1);
          }}
          onReset={handleResetFilters}
        />

        {songsLoading ? (
          <Loader label="Loading catalog..." />
        ) : songsError ? (
          <ErrorMessage message={songsError} onRetry={fetchSongs} />
        ) : (
          <>
            <SongList
              songs={songsData.songs || []}
              emptyTitle="No matching tracks"
              emptyDescription="Try clearing your search or selecting a different artist, language, or mood."
              renderActions={(song) =>
                isAuthenticated && userPlaylists.length > 0 ? (
                  <select
                    aria-label={`Add ${song.title} to playlist`}
                    disabled={addingSongId === song._id}
                    defaultValue=""
                    onChange={(e) => {
                      const playlistId = e.target.value;
                      if (playlistId) {
                        handleQuickAddToPlaylist(playlistId, song);
                        e.target.value = '';
                      }
                    }}
                    className="max-w-[125px] rounded-full border border-white/15 bg-[#121212] px-2.5 py-1 text-[11px] font-medium text-neutral-200 hover:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
                  >
                    <option value="">+ Playlist</option>
                    {userPlaylists.map((pl) => (
                      <option key={pl._id} value={pl._id}>
                        {pl.name}
                      </option>
                    ))}
                  </select>
                ) : null
              }
            />

            {songsData.pagination?.totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs text-neutral-400">
                <span>
                  Page {songsData.pagination.page} of {songsData.pagination.totalPages} (
                  {songsData.pagination.total} tracks)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-full border border-white/15 px-4 py-1.5 font-semibold text-white hover:bg-[#282828] disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= songsData.pagination.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(songsData.pagination.totalPages, p + 1))
                    }
                    className="rounded-full border border-white/15 px-4 py-1.5 font-semibold text-white hover:bg-[#282828] disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
