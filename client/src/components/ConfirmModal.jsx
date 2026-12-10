import { useEffect } from 'react';

export default function ConfirmModal({
  isOpen,
  title = 'Confirm Action',
  message = 'Are you sure you want to continue?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, loading, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#181818] p-6 shadow-2xl">
        <h2 id="confirm-modal-title" className="text-lg font-bold text-white">
          {title}
        </h2>
        <p className="mt-2 text-sm text-neutral-300">{message}</p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-neutral-200 hover:bg-[#282828] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`rounded-full px-5 py-2 text-sm font-bold transition disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-white ${
              danger
                ? 'bg-red-600 text-white hover:bg-red-500'
                : 'bg-[#1DB954] text-black hover:bg-[#1ED760]'
            }`}
          >
            {loading ? 'Processing...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
