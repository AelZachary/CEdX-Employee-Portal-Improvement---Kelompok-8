import { CalendarDays } from 'lucide-react';
import { APPROVER, ROLE } from '../data/facilities';
import type { Booking, BookingStatus } from '../types';
import { Modal } from './Modal';
import { StatusBadge } from './StatusBadge';

interface ApprovalModalProps {
  booking: Booking;
  onClose: () => void;
  onViewSchedule: () => void;
}

interface ApprovalRow {
  created: string;
  approved: string;
  status: BookingStatus | 'Created';
  title: string;
  actor: string;
  reason: string;
}

export function ApprovalModal({ booking, onClose, onViewSchedule }: ApprovalModalProps) {
  const requesterName = booking.requester.split(' - ')[0];
  const rows: ApprovalRow[] = [{
    created: booking.created,
    approved: booking.created,
    status: 'Created',
    title: 'Create',
    actor: requesterName,
    reason: ROLE,
  }];

  if (booking.status === 'Approved') {
    rows.push({ created: booking.created, approved: '2026-12-12 12:24:54', status: 'Approved', title: 'Approved', actor: 'Nurul Mukhlisah', reason: APPROVER });
  } else if (booking.status === 'Pending') {
    rows.push({ created: booking.created, approved: '—', status: 'Pending', title: 'Pending', actor: 'Awaiting approver', reason: APPROVER });
  } else {
    rows.push({ created: booking.created, approved: '—', status: 'Cancelled', title: 'Cancelled', actor: requesterName, reason: 'Cancelled by requester' });
  }

  return (
    <Modal
      title="Approval History"
      subtitle={`${booking.no} · ${booking.item}`}
      size="small"
      onClose={onClose}
      actions={<button className="button button--secondary button--small" type="button" onClick={onViewSchedule}><CalendarDays size={15} /> Booking Table</button>}
    >
      <div className="approval-current"><span>Current status</span><StatusBadge status={booking.status} /></div>
      <div className="table-scroll">
        <table className="approval-table">
          <thead><tr>{['Created Date', 'Approved Date', 'Status', 'Step', 'Creator / Approver', 'Role / Reason'].map((heading) => <th scope="col" key={heading}>{heading}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${row.title}-${index}`}>
                <td>{row.created}</td><td>{row.approved}</td><td><StatusBadge status={row.status} /></td><td>{row.title}</td><td>{row.actor}</td><td>{row.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
