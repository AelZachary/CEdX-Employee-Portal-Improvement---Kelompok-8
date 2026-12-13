import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { sampleWeeks } from '../data/facilities';
import type { Booking, Facility, SelectedSlot } from '../types';
import {
  addDays,
  displayTime,
  endTimeSlots,
  formatDate,
  shortDay,
  startOfWeek,
  timeSlots,
  todayWita,
} from '../utils/date';
import { downloadCsv } from '../utils/csv';
import { Modal } from './Modal';

interface ScheduleModalProps {
  facility: Facility;
  bookings?: Booking[];
  selectedDate?: string;
  historyBooking?: Booking;
  onClose: () => void;
  onSelectSlot?: (slot: SelectedSlot) => void;
}

interface ScheduleCell {
  busy: boolean;
  label: string;
  style: 'class' | 'event' | 'booking' | 'free';
  dim: boolean;
}

const coversSlot = (booking: Booking, date: string, time: string) =>
  booking.status !== 'Cancelled' &&
  date >= booking.date &&
  date <= booking.endDate &&
  time >= booking.start &&
  time < booking.end;

export function ScheduleModal({
  facility,
  bookings = [],
  selectedDate,
  historyBooking,
  onClose,
  onSelectSlot,
}: ScheduleModalProps) {
  const [date, setDate] = useState(selectedDate || historyBooking?.date || '2026-12-06');
  const [classOnly, setClassOnly] = useState(false);
  const weekStart = startOfWeek(date);
  const dates = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  const readOnly = Boolean(historyBooking) || !onSelectSlot;

  const matrix = useMemo(() => {
    const entries = facility.id === 'A401' ? sampleWeeks[weekStart] || [] : [];
    const activeBookings = historyBooking
      ? [historyBooking, ...bookings.filter((booking) => booking.no !== historyBooking.no)]
      : bookings;

    return timeSlots.map((time, timeIndex) => dates.map((day, dayIndex) => {
      const booking = activeBookings.find((item) => item.id === facility.id && coversSlot(item, day, time));
      if (booking) {
        const firstCoveredSlot = timeSlots.findIndex((slot) => slot >= booking.start && slot < booking.end);
        return {
          busy: true,
          label: timeIndex === firstCoveredSlot ? booking.need : '',
          style: booking.no === historyBooking?.no ? 'event' : 'booking',
          dim: false,
        } satisfies ScheduleCell;
      }

      const entry = entries.find(([column, first, last]) =>
        column === dayIndex && timeIndex >= first && timeIndex <= last,
      );
      if (entry) {
        const isClass = /^(MAN|MEM|UNC)/.test(entry[3]);
        return {
          busy: true,
          label: timeIndex === entry[1] ? entry[3] : '',
          style: /^(Replacement|UKM|Training)/i.test(entry[3]) ? 'event' : 'class',
          dim: classOnly && !isClass,
        } satisfies ScheduleCell;
      }

      return { busy: false, label: '', style: 'free', dim: false } satisfies ScheduleCell;
    }));
  }, [bookings, classOnly, facility.id, historyBooking, weekStart]);

  const exportSchedule = () => {
    downloadCsv(`schedule-${facility.id}-${weekStart}.csv`, [
      ['Slot/Date', ...dates],
      ...timeSlots.map((time, index) => [
        displayTime(time),
        ...matrix[index].map((cell) => cell.dim ? '' : cell.label || (cell.busy ? 'Booked' : 'Available')),
      ]),
    ]);
  };

  return (
    <Modal
      title={facility.label}
      subtitle="Weekly availability · Select an empty slot to create a booking"
      size="wide"
      onClose={onClose}
      actions={
        <button className="button button--secondary button--small" type="button" onClick={exportSchedule}>
          <Download size={15} /> Export CSV
        </button>
      }
    >
      <div className="schedule-toolbar">
        <div className="week-controls">
          <button className="icon-button" type="button" onClick={() => setDate(addDays(date, -7))} aria-label="Previous week"><ChevronLeft size={19} /></button>
          <label className="date-control"><CalendarDays size={17} /><input type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-label="Schedule date" /></label>
          <button className="icon-button" type="button" onClick={() => setDate(addDays(date, 7))} aria-label="Next week"><ChevronRight size={19} /></button>
          <button className="button button--ghost button--small" type="button" onClick={() => setDate(todayWita())}>This week</button>
        </div>
        <label className="checkbox-label"><input type="checkbox" checked={classOnly} onChange={(event) => setClassOnly(event.target.checked)} /> Show class only</label>
      </div>

      <div className="schedule-summary">
        <strong>{formatDate(weekStart)} — {formatDate(addDays(weekStart, 6))}</strong>
        <div className="schedule-legend"><span className="legend-class">Class</span><span className="legend-booking">Booked</span><span className="legend-event">Selected booking</span></div>
      </div>

      <div className="table-scroll schedule-scroll">
        <table className="schedule-table">
          <thead>
            <tr>
              <th scope="col">Slot / Date</th>
              {dates.map((day) => <th scope="col" key={day}><span>{shortDay(day)}</span>{formatDate(day)}</th>)}
            </tr>
          </thead>
          <tbody>
            {timeSlots.map((time, timeIndex) => (
              <tr key={time}>
                <th scope="row">{displayTime(time)}</th>
                {matrix[timeIndex].map((cell, dayIndex) => (
                  <td key={dates[dayIndex]}>
                    {cell.busy ? (
                      <span
                        className={`schedule-slot schedule-slot--${cell.style} ${cell.dim ? 'schedule-slot--dim' : ''}`}
                        title={cell.dim ? 'Non-class activity' : cell.label || 'Not available'}
                      >
                        {!cell.dim && cell.label}
                      </span>
                    ) : readOnly ? (
                      <span className="schedule-slot schedule-slot--empty" aria-label="Available" />
                    ) : (
                      <button
                        className="schedule-slot schedule-slot--available"
                        type="button"
                        aria-label={`Book ${dates[dayIndex]} at ${displayTime(time)}`}
                        onClick={() => onSelectSlot?.({
                          date: dates[dayIndex],
                          start: time,
                          end: endTimeSlots[timeIndex + 1],
                        })}
                      />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="schedule-note">Available slots are shown in white. All times use Central Indonesia Time (WITA).</p>
    </Modal>
  );
}
