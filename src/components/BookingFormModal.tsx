import { useState, type FormEvent } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { APPROVER, REQUESTER, ROLE } from '../data/facilities';
import type { Booking, BookingDraft, Facility, SelectedSlot } from '../types';
import { currentDateTimeWita, dayOf, endTimeSlots, timeSlots } from '../utils/date';
import { validateBooking } from '../utils/booking';
import { Modal } from './Modal';

interface BookingFormModalProps {
  facility: Facility;
  slot: SelectedSlot;
  onClose: () => void;
  onBack: () => void;
  onSubmit: (booking: Booking) => void;
}

const purposes = ['Other', 'Class / Lecture', 'Meeting', 'UKM'];
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'All Day In Range'];

export function BookingFormModal({ facility, slot, onClose, onBack, onSubmit }: BookingFormModalProps) {
  const [draft, setDraft] = useState<BookingDraft>({
    purpose: '',
    participants: 1,
    description: '',
    equipment: '',
    date: slot.date,
    endDate: slot.date,
    day: dayOf(slot.date),
    start: slot.start,
    end: slot.end,
  });
  const [error, setError] = useState('');

  const update = <Key extends keyof BookingDraft>(key: Key, value: BookingDraft[Key]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setError('');
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateBooking(draft, facility);
    if (validationError) {
      setError(validationError);
      return;
    }

    onSubmit({
      no: `UCM-${Date.now()}`,
      id: facility.id,
      item: `${facility.label}${facility.floor ? ` (Floor ${facility.floor})` : ''}`,
      date: draft.date,
      endDate: draft.endDate,
      day: draft.day,
      start: draft.start,
      end: draft.end,
      need: draft.description.trim(),
      capacity: facility.capacity || 0,
      participants: draft.participants,
      purpose: draft.purpose,
      equipment: draft.equipment.trim(),
      requester: REQUESTER,
      created: currentDateTimeWita(),
      status: 'Pending',
    });
  };

  return (
    <Modal
      title={`Booking form: ${facility.label}`}
      subtitle="Complete the details below. Your request will be sent for approval."
      onClose={onClose}
    >
      <form className="booking-form" onSubmit={submit}>
        <div className="form-grid">
          <label className="form-field form-field--wide">
            <span>Role</span>
            <input value={ROLE} readOnly aria-label="Role" />
          </label>
          <label className="form-field form-field--wide">
            <span>Purpose <b>*</b></span>
            <select value={draft.purpose} onChange={(event) => update('purpose', event.target.value)} required>
              <option value="">— Select purpose —</option>
              {purposes.map((purpose) => <option key={purpose}>{purpose}</option>)}
            </select>
          </label>
          <label className="form-field form-field--wide">
            <span>Participants <b>*</b></span>
            <input
              type="number"
              min="1"
              max={facility.capacity}
              value={draft.participants}
              onChange={(event) => update('participants', Number(event.target.value))}
              required
            />
            {facility.capacity && <small>Maximum room capacity: <strong>{facility.capacity} people</strong>.</small>}
          </label>
          <label className="form-field">
            <span>Description <b>*</b></span>
            <textarea rows={4} value={draft.description} onChange={(event) => update('description', event.target.value)} placeholder="Describe your activity or event" required />
          </label>
          <label className="form-field">
            <span>Equipment</span>
            <textarea rows={4} value={draft.equipment} onChange={(event) => update('equipment', event.target.value)} placeholder="Additional equipment (optional)" />
          </label>
          <label className="form-field">
            <span>Start date <b>*</b></span>
            <input
              type="date"
              value={draft.date}
              onChange={(event) => {
                const value = event.target.value;
                setDraft((current) => ({
                  ...current,
                  date: value,
                  day: current.day === 'All Day In Range' || !value ? current.day : dayOf(value),
                }));
                setError('');
              }}
              required
            />
          </label>
          <label className="form-field">
            <span>End date <b>*</b></span>
            <input type="date" value={draft.endDate} min={draft.date} onChange={(event) => update('endDate', event.target.value)} required />
          </label>
          <label className="form-field form-field--wide">
            <span>Day</span>
            <select value={draft.day} onChange={(event) => update('day', event.target.value)}>
              {days.map((day) => <option key={day}>{day}</option>)}
            </select>
            <small>Choose “All Day In Range” to book the item from start to end date.</small>
          </label>
          <label className="form-field">
            <span>Slot start <b>*</b></span>
            <select value={draft.start} onChange={(event) => update('start', event.target.value)} required>
              {timeSlots.map((time) => <option key={time} value={time}>{time}</option>)}
            </select>
          </label>
          <label className="form-field">
            <span>Slot end <b>*</b></span>
            <select value={draft.end} onChange={(event) => update('end', event.target.value)} required>
              {endTimeSlots.map((time) => <option key={time} value={time}>{time}</option>)}
            </select>
          </label>
        </div>

        <div className="approval-notice">
          <span>Approval route</span>
          <p>Will be approved by <strong>Property Management · {APPROVER}</strong></p>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions">
          <button className="button button--ghost" type="button" onClick={onBack}><ArrowLeft size={16} /> Back to schedule</button>
          <button className="button button--success" type="submit"><Send size={16} /> Submit for Approval</button>
        </div>
      </form>
    </Modal>
  );
}
