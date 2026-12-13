import type { BookingStatus } from '../types';

export function StatusBadge({ status }: { status: BookingStatus | 'Created' }) {
  return <span className={`status-badge status-badge--${status.toLowerCase()}`}><span />{status}</span>;
}
