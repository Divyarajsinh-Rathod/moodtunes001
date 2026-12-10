import { AlertIcon } from './Icons';

export default function ErrorMessage({ message = 'Something went wrong.', onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-xl border border-red-500/40 bg-red-950/30 p-5 text-red-100 sm:flex-row sm:items-center"
    >
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500/20 text-red-400">
          <AlertIcon className="h-5 w-5" />
        </span>
        <div>
          <h3 className="text-sm font-bold text-red-200">Unable to load content</h3>
          <p className="text-sm text-red-200/80">{message}</p>
        </div>
      </div>
      {typeof onRetry === 'function' && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-full bg-red-500/20 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-500/35 transition focus:outline-none focus:ring-2 focus:ring-red-400"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
