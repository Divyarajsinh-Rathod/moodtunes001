import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MoodTunesLogo from './MoodTunesLogo';
import {
  HomeIcon,
  SparkleIcon,
  LibraryIcon,
  ChartIcon,
  HeartIcon,
  CloseIcon,
  MoodIcon,
} from './Icons';

const QUICK_MOODS = [
  { name: 'Happy', color: '#f59e0b' },
  { name: 'Sad', color: '#3b82f6' },
  { name: 'Workout', color: '#ef4444' },
  { name: 'Study', color: '#14b8a6' },
  { name: 'Relax', color: '#10b981' },
  { name: 'Party', color: '#d946ef' },
];

export default function Sidebar({ isMobileOpen, onCloseMobile }) {
  const { likedSongs, isAuthenticated } = useAuth();

  const mainLinkClass = ({ isActive }) =>
    `flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
      isActive
        ? 'bg-[#282828] text-white'
        : 'text-neutral-400 hover:bg-[#1e1e1e] hover:text-white'
    }`;

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Sidebar Navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col gap-2 bg-black p-2 transition-transform duration-200 lg:static lg:translate-x-0 lg:pb-24 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Bento Card: Brand + Core Links */}
        <div className="rounded-xl bg-[#121212] p-3 border border-white/[0.05]">
          <div className="mb-3 flex items-center justify-between px-2 pt-1">
            <Link
              to="/"
              onClick={onCloseMobile}
              className="rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              <MoodTunesLogo size="md" />
            </Link>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-neutral-400 hover:bg-[#242424] hover:text-white lg:hidden"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          <nav className="space-y-1">
            <NavLink to="/" end onClick={onCloseMobile} className={mainLinkClass}>
              <HomeIcon className="h-5 w-5 shrink-0" />
              <span>Home</span>
            </NavLink>
            <NavLink to="/mood" onClick={onCloseMobile} className={mainLinkClass}>
              <SparkleIcon className="h-5 w-5 shrink-0" />
              <span>Mood Generator</span>
            </NavLink>
            <NavLink to="/dashboard" onClick={onCloseMobile} className={mainLinkClass}>
              <ChartIcon className="h-5 w-5 shrink-0" />
              <span>Analytics</span>
            </NavLink>
          </nav>
        </div>

        {/* Bottom Bento Card: Library + Liked Songs + Quick Mood Mixes */}
        <div className="flex min-h-0 flex-1 flex-col rounded-xl bg-[#121212] p-3 border border-white/[0.05]">
          <div className="mb-2 flex items-center justify-between px-2">
            <NavLink
              to="/library"
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-2.5 text-sm font-bold transition ${
                  isActive ? 'text-white' : 'text-neutral-400 hover:text-white'
                }`
              }
            >
              <LibraryIcon className="h-5 w-5" />
              <span>Your Library</span>
            </NavLink>
            <Link
              to="/mood"
              onClick={onCloseMobile}
              title="Generate new smart playlist"
              aria-label="Generate new mood playlist"
              className="flex h-7 w-7 items-center justify-center rounded-full text-lg text-neutral-400 hover:bg-[#242424] hover:text-white transition"
            >
              +
            </Link>
          </div>

          <NavLink
            to="/liked"
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `mb-3 flex items-center gap-3 rounded-xl p-2 transition focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
                isActive ? 'bg-[#282828]' : 'hover:bg-[#1f1f1f]'
              }`
            }
          >
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#450af5] to-[#c4efd9] text-white shadow"
              aria-hidden="true"
            >
              <HeartIcon filled className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">Liked Songs</p>
              <p className="truncate text-xs text-neutral-400">
                {isAuthenticated ? `${likedSongs.length} liked tracks` : 'Sign in to sync'}
              </p>
            </div>
          </NavLink>

          <div className="flex-1 space-y-1 overflow-y-auto border-t border-white/10 pt-3">
            <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Quick Mood Mixes
            </p>
            {QUICK_MOODS.map((mood) => (
              <NavLink
                key={mood.name}
                to={`/mood/${mood.name}`}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-[#1DB954] ${
                    isActive
                      ? 'bg-[#282828] text-white'
                      : 'text-neutral-400 hover:bg-[#1d1d1d] hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <span style={{ color: mood.color }} className="flex items-center">
                    <MoodIcon name={mood.name} className="h-4 w-4" />
                  </span>
                  <span>{mood.name}</span>
                </span>
                <span className="text-[11px] text-neutral-500">Mix →</span>
              </NavLink>
            ))}
          </div>

          <div className="mt-3 rounded-xl bg-gradient-to-br from-[#1DB954]/15 to-[#181818] p-3 text-xs border border-white/10">
            <p className="font-bold text-white">Full Songs &amp; HD Videos</p>
            <p className="mt-0.5 text-neutral-400">
              Stream Indian &amp; Global stars with studio audio and full official music videos.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav Bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-[72px] left-0 right-0 z-30 flex items-center justify-around border-t border-white/10 bg-[#121212]/95 py-1.5 backdrop-blur-md lg:hidden"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold ${
              isActive ? 'text-[#1DB954]' : 'text-neutral-400'
            }`
          }
        >
          <HomeIcon className="h-4 w-4" />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/mood"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold ${
              isActive ? 'text-[#1DB954]' : 'text-neutral-400'
            }`
          }
        >
          <SparkleIcon className="h-4 w-4" />
          <span>Moods</span>
        </NavLink>
        <NavLink
          to="/liked"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold ${
              isActive ? 'text-[#1DB954]' : 'text-neutral-400'
            }`
          }
        >
          <HeartIcon filled className="h-4 w-4" />
          <span>Liked</span>
        </NavLink>
        <NavLink
          to="/library"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold ${
              isActive ? 'text-[#1DB954]' : 'text-neutral-400'
            }`
          }
        >
          <LibraryIcon className="h-4 w-4" />
          <span>Library</span>
        </NavLink>
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold ${
              isActive ? 'text-[#1DB954]' : 'text-neutral-400'
            }`
          }
        >
          <ChartIcon className="h-4 w-4" />
          <span>Stats</span>
        </NavLink>
      </nav>
    </>
  );
}
