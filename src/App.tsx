import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { demoBookings } from './data/facilities';
import { BookingHistoryPage } from './pages/BookingHistoryPage';
import { BookingListPage } from './pages/BookingListPage';
import type { Booking, Page } from './types';
import { loadBookings, saveBookings } from './utils/storage';
import './styles.css';

interface Toast {
  type: 'success' | 'warning';
  message: string;
}

const pageFromHash = (): Page => window.location.hash === '#history' ? 'history' : 'list';

export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash);
  const [bookings, setBookings] = useState<Booking[]>(loadBookings);
  const [demoStatus, setDemoStatus] = useState<Record<string, Booking['status']>>({});
  const [toast, setToast] = useState<Toast | null>(null);
  const allBookings = useMemo(
    () => [
      ...bookings,
      ...demoBookings.map((booking) => demoStatus[booking.no] ? { ...booking, status: demoStatus[booking.no] } : booking),
    ],
    [bookings, demoStatus],
  );
  const pendingCount = bookings.filter((booking) => booking.status === 'Pending').length;

  useEffect(() => {
    const syncPage = () => setPage(pageFromHash());
    window.addEventListener('hashchange', syncPage);
    return () => window.removeEventListener('hashchange', syncPage);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const navigate = useCallback((destination: Page) => {
    window.location.hash = destination === 'history' ? 'history' : 'list';
    setPage(destination);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const createBooking = (booking: Booking) => {
    const nextBookings = [booking, ...bookings];
    setBookings(nextBookings);
    const saved = saveBookings(nextBookings);
    navigate('history');
    setToast({
      type: saved ? 'success' : 'warning',
      message: saved
        ? `Booking ${booking.no} submitted successfully. Status: Pending.`
        : 'Booking submitted for this session only. Browser storage is unavailable.',
    });
  };

  const cancelBooking = (bookingNumber: string) => {
    if (demoBookings.some((booking) => booking.no === bookingNumber)) {
      setDemoStatus((current) => ({ ...current, [bookingNumber]: 'Cancelled' }));
      setToast({ type: 'success', message: `Booking ${bookingNumber} has been cancelled.` });
      return;
    }

    const nextBookings = bookings.map((booking) =>
      booking.no === bookingNumber && booking.status === 'Pending'
        ? { ...booking, status: 'Cancelled' as const }
        : booking,
    );
    setBookings(nextBookings);
    const saved = saveBookings(nextBookings);
    setToast({
      type: saved ? 'success' : 'warning',
      message: saved ? `Booking ${bookingNumber} has been cancelled.` : 'Booking cancelled for this session only.',
    });
  };

  return (
    <div className="app-shell">
      <Header pendingCount={pendingCount} onNavigate={navigate} />
      <Navigation activePage={page} onNavigate={navigate} />
      <main className="app-main">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <div><Info className="breadcrumb__info" size={18} fill="currentColor" /><span>Transaction</span><span className="breadcrumb__separator">/</span><span>Booking</span><span className="breadcrumb__separator">/</span><select value={page} onChange={(event) => navigate(event.target.value as Page)} aria-label="Booking page"><option value="list">Booking List</option><option value="history">Booking Histories</option></select></div>
          <span className="breadcrumb__date">2026-12-09 <b>WITA</b></span>
        </nav>

        {page === 'list'
          ? <BookingListPage bookings={bookings} onCreateBooking={createBooking} />
          : <BookingHistoryPage bookings={allBookings} onNavigate={navigate} onCancelBooking={cancelBooking} />}
      </main>
      <Footer />

      {toast && (
        <div className={`toast toast--${toast.type}`} role="status">
          {toast.type === 'success' ? <CheckCircle2 size={20} /> : <CircleAlert size={20} />}
          <span>{toast.message}</span>
          <button className="icon-button" type="button" onClick={() => setToast(null)} aria-label="Dismiss notification"><X size={17} /></button>
        </div>
      )}
    </div>
  );
}
