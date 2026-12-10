import { useToast } from '../context/ToastContext';
import { AlertIcon, CheckCircleIcon, CloseIcon, InfoIcon } from './Icons';

export default function Toast() {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isSuccess = toast.type === 'success';
        const borderClass = isError
          ? 'border-red-500/50 bg-[#2a1215]/95 text-red-100'
          : isSuccess
          ? 'border-[#1DB954]/60 bg-[#13261a]/95 text-[#d6ffe4]'
          : 'border-white/15 bg-[#242424]/95 text-neutral-100';

        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-md transition ${borderClass}`}
          >
            <div className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className={`mt-0.5 ${
                  isError ? 'text-red-400' : isSuccess ? 'text-[#1DB954]' : 'text-sky-400'
                }`}
              >
                {isError ? (
                  <AlertIcon className="h-4 w-4" />
                ) : isSuccess ? (
                  <CheckCircleIcon className="h-4 w-4" />
                ) : (
                  <InfoIcon className="h-4 w-4" />
                )}
              </span>
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-neutral-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
