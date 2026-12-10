export default function Loader({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 text-neutral-300 ${
        fullScreen ? 'min-h-[60vh]' : 'py-12'
      }`}
    >
      <div
        className="h-9 w-9 animate-spin rounded-full border-4 border-[#1DB954] border-t-transparent"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-neutral-400">{label}</p>
    </div>
  );
}
