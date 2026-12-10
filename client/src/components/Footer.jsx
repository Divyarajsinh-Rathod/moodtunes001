import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-white/10 px-4 py-8 text-xs text-neutral-500 sm:px-6">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p>
          <span className="font-semibold text-neutral-300">MoodTunes</span> — Mood-Driven Smart Playlist Generator (MERN)
        </p>
        <div className="flex flex-wrap items-center gap-5">
          <Link to="/mood" className="hover:text-[#1DB954] transition">
            Mood Discovery
          </Link>
          <Link to="/library" className="hover:text-[#1DB954] transition">
            Library
          </Link>
          <Link to="/dashboard" className="hover:text-[#1DB954] transition">
            Analytics
          </Link>
          <a
            href="http://localhost:5000/landing"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#1DB954] transition"
          >
            Landing Page
          </a>
        </div>
      </div>
    </footer>
  );
}
