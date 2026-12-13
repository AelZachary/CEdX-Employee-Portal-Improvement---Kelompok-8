import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Download,
  Filter,
  History as HistoryIcon,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { ApprovalModal } from '../components/ApprovalModal';
import { ScheduleModal } from '../components/ScheduleModal';
import { facilities, PROJECT } from '../data/facilities';
import type { Booking, Page } from '../types';
import { bookingToRow } from '../utils/booking';
import { downloadCsv } from '../utils/csv';

interface BookingHistoryPageProps {
  bookings: Booking[];
  onNavigate: (page: Page) => void;
  onCancelBooking: (bookingNumber: string) => void;
}

type SortKey =
  | 'no'
  | 'item'
  | 'date'
  | 'day'
  | 'time'
  | 'need'
  | 'capacity'
  | 'participants'
  | 'purpose'
  | 'equipment'
  | 'facility'
  | 'requester';

interface Column {
  key: SortKey;
  label: string;
  numeric?: boolean;
}

const columns: Column[] = [
  { key: 'no', label: 'Booking No.' },
  { key: 'item', label: 'Item' },
  { key: 'date', label: 'Date' },
  { key: 'day', label: 'Day' },
  { key: 'time', label: 'Time' },
  { key: 'need', label: 'Need' },
  { key: 'capacity', label: 'Capacity', numeric: true },
  { key: 'participants', label: 'Participant', numeric: true },
  { key: 'purpose', label: 'Purpose' },
  { key: 'equipment', label: 'Equipment' },
  { key: 'facility', label: 'Facility' },
  { key: 'requester', label: 'Requester' },
];

const headings = columns.map((column) => column.label);

export function BookingHistoryPage({ bookings, onNavigate, onCancelBooking }: BookingHistoryPageProps) {
  const [query, setQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' } | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showSchedule, setShowSchedule] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const filteredBookings = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return bookings.filter((booking) =>
      (!startDate || booking.date >= startDate) &&
      [...bookingToRow(booking), booking.status].join(' ').toLowerCase().includes(normalizedQuery),
    );
  }, [bookings, query, startDate]);

  const sortedBookings = useMemo(() => {
    if (!sort) return filteredBookings;
    const columnIndex = columns.findIndex((column) => column.key === sort.key);
    const numeric = columns[columnIndex]?.numeric ?? false;
    const factor = sort.direction === 'asc' ? 1 : -1;
    return [...filteredBookings].sort((first, second) => {
      const firstValue = bookingToRow(first)[columnIndex] ?? '';
      const secondValue = bookingToRow(second)[columnIndex] ?? '';
      const result = numeric
        ? Number(firstValue) - Number(secondValue)
        : String(firstValue).localeCompare(String(secondValue));
      return result * factor;
    });
  }, [filteredBookings, sort]);

  const totalPages = Math.max(1, Math.ceil(sortedBookings.length / pageSize));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);
  const visibleBookings = sortedBookings.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = (key: SortKey) => {
    setSort((current) => current?.key === key
      ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
      : { key, direction: 'asc' });
  };

  const exportHistory = () => {
    downloadCsv('booking-history.csv', [
      [...headings, 'Status'],
      ...sortedBookings.map((booking) => [...bookingToRow(booking), booking.status]),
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
      </div>

      <div className="history-content">
        <div className="history-toolbar">
          <button className="button button--primary history-add" type="button" onClick={() => onNavigate('list')}><Plus size={17} /> Add new booking</button>

          <div className="history-tools">
            <div className="history-project-row">
              <span className="history-project-label">Project</span>
              <span className="history-project-equals">=</span>
              <label className="compact-field">
                <select value={PROJECT} onChange={() => undefined} aria-label="History project"><option>{PROJECT}</option></select>
              </label>
            </div>

            <form className="history-tool-row" onSubmit={(event: FormEvent) => event.preventDefault()}>
              {showDateFilter && (
                <label className="compact-field date-filter">
                  <span>Start Date</span>
                  <div>
                    <input type="date" value={startDate} onChange={(event) => { setStartDate(event.target.value); setCurrentPage(1); }} />
                    <button className="icon-button" type="button" aria-label="Remove date filter" onClick={() => { setStartDate(''); setShowDateFilter(false); }}><X size={15} /></button>
                  </div>
                </label>
              )}
              <button className="button button--tool" type="button" onClick={() => setShowDateFilter((current) => !current)}><Filter size={15} /> Add Filter</button>
              <button className="button button--tool" type="button" onClick={() => searchRef.current?.focus()}><Search size={15} /> Search</button>
            </form>

            <button className="button button--tool history-download" type="button" onClick={exportHistory}><Download size={16} /> Download Excel</button>
          </div>
        </div>

        <p className="history-note">*) Data yang ditampilkan tanpa filter adalah data 3 bulan terakhir (sudah melalui proses approval) atau semua data &gt;= hari ini, jika ingin melihat data yang lama silakan tambah filter Start Date.</p>

        <div className="history-table-toolbar">
          <label className="history-show">Show <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setCurrentPage(1); }}><option>10</option><option>25</option><option>50</option></select> entries</label>
          <label className="history-search-field">Search:<input ref={searchRef} type="search" value={query} onChange={(event) => { setQuery(event.target.value); setCurrentPage(1); }} placeholder="" aria-label="Search booking history" /></label>
        </div>

        <div className="table-scroll history-table-scroll">
          <table className="history-table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th scope="col" key={column.key}>
                    <button
                      className={`history-sort${sort?.key === column.key ? ' history-sort--active' : ''}`}
                      type="button"
                      onClick={() => toggleSort(column.key)}
                      aria-label={`Sort by ${column.label}`}
                    >
                      {column.label}
                      <ChevronsUpDown size={13} />
                    </button>
                  </th>
                ))}
                <th scope="col"><span className="history-sort history-sort--static">Action<ChevronsUpDown size={13} /></span></th>
              </tr>
            </thead>
            <tbody>
              {visibleBookings.map((booking) => (
                <tr key={booking.no}>
                  {bookingToRow(booking).map((value, index) => <td key={`${booking.no}-${headings[index]}`} className={index === 0 ? 'booking-number' : ''}>{value}</td>)}
                  <td>
                    <div className="row-actions">
                      <button className="button button--info button--small" type="button" onClick={() => openApproval(booking)}><HistoryIcon size={14} /> History</button>
                      {booking.status === 'Pending' && <button className="button button--danger button--small" type="button" onClick={() => cancelBooking(booking)}>Cancel</button>}
                    </div>
                  </td>
                </tr>
              ))}
              {!visibleBookings.length && <tr><td colSpan={headings.length + 1}><div className="table-empty"><Search size={24} /><strong>No bookings found</strong><span>Try another keyword or create a new booking.</span></div></td></tr>}
            </tbody>
          </table>
        </div>

        {sortedBookings.length > pageSize && (
          <div className="pagination">
            <span>Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, sortedBookings.length)} of {sortedBookings.length} entries</span>
            <div><button className="icon-button" type="button" disabled={currentPage === 1} onClick={() => setCurrentPage((page) => page - 1)} aria-label="Previous page"><ChevronLeft size={18} /></button><span>Page {currentPage} of {totalPages}</span><button className="icon-button" type="button" disabled={currentPage === totalPages} onClick={() => setCurrentPage((page) => page + 1)} aria-label="Next page"><ChevronRight size={18} /></button></div>
          </div>
        )}
      </div>

      {selectedBooking && !showSchedule && <ApprovalModal booking={selectedBooking} onClose={() => setSelectedBooking(null)} onViewSchedule={() => setShowSchedule(true)} />}
      {selectedBooking && selectedFacility && showSchedule && <ScheduleModal facility={selectedFacility} bookings={bookings} historyBooking={selectedBooking} selectedDate={selectedBooking.date} onClose={() => setSelectedBooking(null)} />}
    </section>
  );
}
