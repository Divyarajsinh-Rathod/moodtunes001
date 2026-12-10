import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center px-4">
      <p className="text-6xl font-extrabold text-[#1DB954]">404</p>
      <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-neutral-400">
        The track or page you&apos;re looking for doesn&apos;t exist. Head back home or generate a fresh mood playlist.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="rounded-full bg-[#1DB954] px-6 py-2.5 text-sm font-bold text-black hover:bg-[#1ED760] transition focus:outline-none focus:ring-2 focus:ring-white"
        >
          Back to Home
        </Link>
        <Link
          to="/mood"
          className="rounded-full border border-white/15 bg-[#181818] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#282828] transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
        >
          Mood Discovery
        </Link>
      </div>
    </div>
  );
}
