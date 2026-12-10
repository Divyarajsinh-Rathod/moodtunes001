export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatTotalDuration(songs = []) {
  const totalSec = songs.reduce((sum, song) => sum + (song?.duration || 0), 0);
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  if (hours > 0) {
    return `${hours} hr ${mins} min`;
  }
  return `${mins} min`;
}

export function formatRelativeTime(dateInput) {
  if (!dateInput) return '';
  const diffMs = Date.now() - new Date(dateInput).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateInput).toLocaleDateString();
}

export const MOOD_GRADIENTS = {
  happy: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
  sad: 'linear-gradient(135deg, #334155 0%, #1d4ed8 100%)',
  workout: 'linear-gradient(135deg, #ef4444 0%, #991b1b 100%)',
  study: 'linear-gradient(135deg, #0d9488 0%, #1e293b 100%)',
  relax: 'linear-gradient(135deg, #059669 0%, #0284c7 100%)',
  party: 'linear-gradient(135deg, #d946ef 0%, #6366f1 100%)',
};

export const MOOD_TINT_COLORS = {
  happy: 'rgba(245, 158, 11, 0.24)',
  sad: 'rgba(59, 130, 246, 0.24)',
  workout: 'rgba(239, 68, 68, 0.24)',
  study: 'rgba(20, 184, 166, 0.24)',
  relax: 'rgba(16, 185, 129, 0.24)',
  party: 'rgba(217, 70, 239, 0.24)',
};

export function getMoodGradient(moodName = '') {
  const key = String(moodName).trim().toLowerCase();
  return MOOD_GRADIENTS[key] || 'linear-gradient(135deg, #1DB954 0%, #181818 100%)';
}

export function getMoodTint(moodName = '') {
  const key = String(moodName).trim().toLowerCase();
  return MOOD_TINT_COLORS[key] || 'rgba(29, 185, 84, 0.22)';
}

export function getInitials(name = '') {
  return String(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}
