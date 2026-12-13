import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CalendarClock, ChevronLeft, ChevronRight, Download, Eye, Plus, Search, X } from 'lucide-react';
import { ApprovalModal } from '../components/ApprovalModal';
import { ScheduleModal } from '../components/ScheduleModal';
import { StatusBadge } from '../components/StatusBadge';
import { facilities, PROJECT } from '../data/facilities';
import type { Booking, Page } from '../types';
import { bookingToRow } from '../utils/booking';
import { downloadCsv } from '../utils/csv';

interface BookingHistoryPageProps {
  bookings: Booking[];
  onNavigate: (page: Page) => void;
  onCancelBooking: (bookingNumber: string) => void;
}

const headings = ['Booking No.', 'Item', 'Date', 'Day', 'Time', 'Need', 'Capacity', 'Participants', 'Purpose', 'Equipment', 'Facility', 'Requester'];

export function BookingHistoryPage({ bookings, onNavigate, onCancelBooking }: BookingHistoryPageProps) {
  const [query, setQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showSchedule, setShowSchedule] = useState(false);

  const filteredBookings = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return bookings.filter((booking) =>
      (!startDate || booking.date >= startDate) &&
      [...bookingToRow(booking), booking.status].join(' ').toLowerCase().includes(normalizedQuery),
    );
  }, [bookings, query, startDate]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / pageSize));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);
  const visibleBookings = filteredBookings.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const exportHistory = () => {
    downloadCsv('booking-history.csv', [
      [...headings, 'Status'],
      ...filteredBookings.map((booking) => [...bookingToRow(booking), booking.status]),
    ]);
  };

  const cancelBooking = (booking: Booking) => {
    if (window.confirm(`Cancel booking ${booking.no}? This action cannot be undone.`)) {
      onCancelBooking(booking.no);
    }
  };

  const openApproval = (booking: Booking) => {
    setSelectedBooking(booking);
    setShowSchedule(false);
  };
  const selectedFacility = selectedBooking
    ? facilities.find((facility) => facility.id === selectedBooking.id) || {
        id: selectedBooking.id,
        name: selectedBooking.item,
        label: selectedBooking.item,
        type: 'Facility',
        description: '',
        time: '',
        equipment: '',
        kind: 'room' as const,
      }
    : null;

  return (
    <section className="panel" aria-labelledby="booking-history-title">
      <div className="panel__bar panel__bar--history">
        <div className="panel__title"><span><CalendarClock size={20} /></span><div><h1 id="booking-history-title">Booking History</h1><p>Track requests and approval progress</p></div></div>
        <span className="portal-chip">Academic Facility Portal</span>
      </div>

      <div className="history-content">
        <div className="history-actions">
          <button className="button button--primary" type="button" onClick={() => onNavigate('list')}><Plus size={17} /> Add new booking</button>
          <form className="history-filter-actions" onSubmit={(event: FormEvent) => event.preventDefault()}>
            <label className="compact-field"><span>Project</span><select value={PROJECT} onChange={() => undefined} aria-label="History project"><option>{PROJECT}</option></select></label>
            {showDateFilter && <label className="compact-field date-filter"><span>Start Date</span><div><input type="date" value={startDate} onChange={(event) => { setStartDate(event.target.value); setCurrentPage(1); }} /><button className="icon-button" type="button" aria-label="Remove date filter" onClick={() => { setStartDate(''); setShowDateFilter(false); }}><X size={15} /></button></div></label>}
            {!showDateFilter && <button className="button button--secondary" type="button" onClick={() => setShowDateFilter(true)}><Plus size={15} /> Add Filter</button>}
            <button className="button button--secondary" type="button" onClick={exportHistory}><Download size={16} /> Download Excel</button>
          </form>
        </div>

        <p className="history-note">*) Data yang ditampilkan tanpa filter adalah data 3 bulan terakhir (sudah melalui proses approval) atau semua data ≥ hari ini. Jika ingin melihat data yang lama, silakan tambah filter Start Date.</p>

        <div className="table-toolbar">
          <label>Show <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setCurrentPage(1); }}><option>10</option><option>25</option><option>50</option></select> entries</label>
          <label className="history-search"><Search size={16} /><input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setCurrentPage(1); }} placeholder="Search bookings…" aria-label="Search booking history" /></label>
        </div>

        <div className="history-meta" role="status"><span><strong>{filteredBookings.length}</strong> booking{filteredBookings.length === 1 ? '' : 's'} found</span><span>Pending requests can be cancelled from the Action column.</span></div>

        <div className="table-scroll history-table-scroll">
          <table className="history-table">
            <thead><tr>{headings.map((heading) => <th scope="col" key={heading}>{heading}</th>)}<th scope="col">Status</th><th scope="col">Action</th></tr></thead>
            <tbody>
              {visibleBookings.map((booking) => (
                <tr key={booking.no}>
                  {bookingToRow(booking).map((value, index) => <td key={`${booking.no}-${headings[index]}`} className={index === 0 ? 'booking-number' : ''}>{value}</td>)}
                  <td><StatusBadge status={booking.status} /></td>
                  <td><div className="row-actions"><button className="button button--info button--small" type="button" onClick={() => openApproval(booking)}><Eye size={14} /> Details</button>{!booking.demo && booking.status === 'Pending' && <button className="button button--danger button--small" type="button" onClick={() => cancelBooking(booking)}>Cancel</button>}</div></td>
                </tr>
              ))}
              {!visibleBookings.length && <tr><td colSpan={headings.length + 2}><div className="table-empty"><Search size={24} /><strong>No bookings found</strong><span>Try another keyword or create a new booking.</span></div></td></tr>}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <span>Showing {filteredBookings.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filteredBookings.length)} of {filteredBookings.length} entries</span>
          <div><button className="icon-button" type="button" disabled={currentPage === 1} onClick={() => setCurrentPage((page) => page - 1)} aria-label="Previous page"><ChevronLeft size={18} /></button><span>Page {currentPage} of {totalPages}</span><button className="icon-button" type="button" disabled={currentPage === totalPages} onClick={() => setCurrentPage((page) => page + 1)} aria-label="Next page"><ChevronRight size={18} /></button></div>
        </div>
      </div>

      {selectedBooking && !showSchedule && <ApprovalModal booking={selectedBooking} onClose={() => setSelectedBooking(null)} onViewSchedule={() => setShowSchedule(true)} />}
      {selectedBooking && selectedFacility && showSchedule && <ScheduleModal facility={selectedFacility} bookings={bookings} historyBooking={selectedBooking} selectedDate={selectedBooking.date} onClose={() => setSelectedBooking(null)} />}
    </section>
  );
}
