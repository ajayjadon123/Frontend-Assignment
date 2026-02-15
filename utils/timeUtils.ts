export function formatTimeAgo(dateString: string): string {
  // Use a consistent time source to avoid hydration mismatches
  // In SSR, use the dateString's time; on client, use current time
  const date = new Date(dateString);
  const now = typeof window !== 'undefined' ? new Date() : date; // Fallback to date in SSR
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return `${diffInSeconds}s ago`;
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays}d ago`;
}
