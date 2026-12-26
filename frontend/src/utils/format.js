export function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Stable avatar colour for each username
export function avatarColor(name) {
  const colors = ['#1a73e8', '#e5365b', '#0f9d58', '#f29900', '#8e44ad', '#00897b'];
  const sum = [...name].reduce((total, ch) => total + ch.charCodeAt(0), 0);
  return colors[sum % colors.length];
}
