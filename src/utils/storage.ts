import type { Booking } from '../types';

// Frontend-only persistence: no API requests or backend services are used.
const STORAGE_KEY = 'ucm-booking-demo-v1';

export const loadBookings = (): Booking[] => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(stored) ? (stored as Booking[]) : [];
  } catch {
    return [];
  }
};

export const saveBookings = (bookings: Booking[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    return true;
  } catch {
    return false;
  }
};
