import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import ArtworkThumb from './ArtworkThumb';
import MoodTunesLogo from './MoodTunesLogo';
import { PlayIcon, VideoIcon } from './Icons';

export default function Navbar({ onToggleMobileSidebar, isMobileSidebarOpen }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { activeSidePanel, toggleSidePanel, playSong, openVideoPlayer } = usePlayer();
  const navigate = useNavigate();

  const [quickQuery, setQuickQuery] = useState('');
  const [quickResults, setQuickResults] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    const trimmed = quickQuery.trim();
    if (!trimmed) {
      setQuickResults([]);
      return undefined;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api.get('/songs', {
          params: { q: trimmed, limit: 6, sort: 'plays', order: 'desc' },
          _skipToast: true,
        });
        setQuickResults(res.data?.data?.songs || []);
        setDropdownOpen(true);
      } catch {
        setQuickResults([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [quickQuery]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/5 bg-[#121212]/85 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          aria-expanded={isMobileSidebarOpen}
          aria-label="Toggle sidebar navigation"
          className="inline-flex items-center justify-center rounded-full bg-black/50 p-2 text-neutral-200 hover:bg-[#282828] lg:hidden focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-neutral-300 hover:bg-[#282828] hover:text-white transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => navigate(1)}
            aria-label="Go forward"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-neutral-300 hover:bg-[#282828] hover:text-white transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
          >
            ›
          </button>
        </div>

        <Link
          to="/"
          className="rounded-lg lg:hidden focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
        >
          <MoodTunesLogo size="sm" />
        </Link>
      </div>

      {/* Spotify Center Global Command Search */}
      <div ref={dropdownRef} className="relative hidden md:block flex-1 max-w-md">
        <label htmlFor="global-quick-search" className="sr-only">
          Quick search songs and stars
        </label>
        <div className="relative flex items-center">
          <span className="pointer-events-none absolute left-3.5 text-neutral-400" aria-hidden="true">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
              />
            </svg>
          </span>
          <input
            ref={searchInputRef}
            id="global-quick-search"
            type="search"
            value={quickQuery}
            onFocus={() => quickResults.length > 0 && setDropdownOpen(true)}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="What do you want to play? (Arijit, Weeknd, Party...)"
            className="w-full rounded-full border border-white/10 bg-[#1f1f1f] py-2 pl-10 pr-14 text-xs font-medium text-white placeholder-neutral-400 focus:border-[#1DB954] focus:bg-[#262626] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/40 transition"
          />
          <kbd className="pointer-events-none absolute right-3 rounded border border-white/15 bg-black/40 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-400">
            ⌘K
          </kbd>
        </div>

        {/* Instant Quick Search Popover */}
        {dropdownOpen && quickQuery.trim() && (
          <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-white/15 bg-[#1a1a1a]/95 p-2 shadow-2xl backdrop-blur-xl">
            {quickResults.length === 0 ? (
              <p className="px-3 py-4 text-center text-xs text-neutral-400">
                No tracks matching &ldquo;{quickQuery}&rdquo;
              </p>
            ) : (
              <div className="space-y-1">
                {quickResults.map((song) => (
                  <div
                    key={song._id}
                    className="group flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 hover:bg-white/10 transition"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        playSong(song, quickResults);
                        setDropdownOpen(false);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <ArtworkThumb
                        imageUrl={song.imageUrl}
                        color={song.color}
                        alt={song.artist}
                        className="h-9 w-9 rounded-lg"
                      >
                        <div className="absolute inset-0 hidden items-center justify-center bg-black/55 text-[#1DB954] group-hover:flex">
                          <PlayIcon className="h-4 w-4" />
                        </div>
                      </ArtworkThumb>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-white">{song.title}</p>
                        <p className="truncate text-[11px] text-neutral-400">
                          {song.artist} • {song.genre}
                        </p>
                      </div>
                    </button>
                    {song.videoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          openVideoPlayer(song, quickResults);
                          setDropdownOpen(false);
                        }}
                        aria-label={`Watch ${song.title} video`}
                        className="rounded-full p-1.5 text-neutral-400 hover:bg-white/10 hover:text-[#1DB954]"
                      >
                        <VideoIcon className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => toggleSidePanel('queue')}
          aria-pressed={activeSidePanel === 'queue'}
          className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
            activeSidePanel === 'queue'
              ? 'bg-[#1DB954]/20 text-[#1DB954] border border-[#1DB954]/40'
              : 'bg-black/50 text-neutral-300 border border-white/10 hover:text-white'
          }`}
        >
          Queue
        </button>

        <a
          href="http://localhost:5000/landing"
          target="_blank"
          rel="noreferrer"
          className="hidden xl:inline-flex items-center rounded-full border border-white/10 bg-black/40 px-3.5 py-1.5 text-xs font-medium text-neutral-300 hover:bg-[#282828] hover:text-white transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
        >
          Landing ↗
        </a>

        {isAuthenticated ? (
          <div className="flex items-center gap-2">
            <Link
              to="/dashboard"
              className="flex items-center gap-2 rounded-full bg-black/70 py-1 pl-1 pr-3 text-xs font-bold text-white hover:bg-[#282828] border border-white/10 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1DB954] text-xs font-black text-black"
                aria-hidden="true"
              >
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
              <span className="hidden sm:inline max-w-[120px] truncate">{user?.name}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:bg-[#282828] hover:text-white transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              Log out
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/register"
              className="rounded-full px-3.5 py-1.5 text-xs font-bold text-neutral-300 hover:text-white transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              Sign up
            </Link>
            <Link
              to="/login"
              className="rounded-full bg-white px-5 py-2 text-xs font-extrabold text-black hover:scale-105 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              Log in
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
