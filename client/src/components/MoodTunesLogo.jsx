export default function MoodTunesLogo({ size = 'md', showWordmark = true }) {
  const boxSize =
    size === 'lg' ? 'h-12 w-12' : size === 'sm' ? 'h-7 w-7' : 'h-9 w-9';
  const textSize =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        className={`${boxSize} shrink-0 drop-shadow-[0_4px_14px_rgba(29,185,84,0.4)]`}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mtBrandGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26EB6E" />
            <stop offset="55%" stopColor="#1DB954" />
            <stop offset="100%" stopColor="#0A7A33" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#mtBrandGrad)" />
        <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="17.25" stroke="white" strokeOpacity="0.25" strokeWidth="1.5" />
        <rect x="15" y="27" width="5" height="14" rx="2.5" fill="#0A0A0A" />
        <rect x="23" y="18" width="5" height="28" rx="2.5" fill="#0A0A0A" />
        <rect x="31" y="23" width="5" height="22" rx="2.5" fill="#0A0A0A" />
        <rect x="39" y="15" width="5" height="32" rx="2.5" fill="#0A0A0A" />
        <circle cx="48.5" cy="21.5" r="3" fill="#0A0A0A" />
      </svg>

      {showWordmark && (
        <span className={`${textSize} font-black tracking-tight text-white`}>
          Mood<span className="text-[#1DB954]">Tunes</span>
        </span>
      )}
    </span>
  );
}
