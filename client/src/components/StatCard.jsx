import { MusicNoteIcon } from './Icons';

export default function StatCard({ title, value, subtitle, icon = null, accent = false }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#181818] p-5 shadow-md hover:border-white/20 transition">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">{title}</p>
        <span
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#242424] text-[#1DB954]"
          aria-hidden="true"
        >
          {icon || <MusicNoteIcon className="h-5 w-5" />}
        </span>
      </div>
      <p className={`mt-3 text-3xl font-extrabold tracking-tight ${accent ? 'text-[#1DB954]' : 'text-white'}`}>
        {value}
      </p>
      {subtitle && <p className="mt-1 text-xs text-neutral-400">{subtitle}</p>}
    </div>
  );
}
