import type { BookingDraft, Facility, FacilityKind } from '../types';

export interface FacilityFilters {
  query: string;
  category: '' | FacilityKind;
  type: string;
  item: string;
}

export const filterFacilities = (
  facilities: Facility[],
  { query, category, type, item }: FacilityFilters,
) => {
  const normalizedQuery = query.trim().toLowerCase();
  const roomFacilities = facilities.filter((facility) => facility.kind === 'room');
  let visibleRooms = roomFacilities;

  // Match the default groups shown in the approved Figma design. Specific
  // searches and item filters always reveal every matching facility.
  if (!normalizedQuery && !item) {
    if (type === 'Classroom') visibleRooms = roomFacilities.filter((facility) => facility.id !== 'A307');
    else if (!type && category === 'room') visibleRooms = roomFacilities.filter((facility) => !['204', '505'].includes(facility.id));
    else if (!type && !category) visibleRooms = roomFacilities.filter((facility) => !['A307', 'A401'].includes(facility.id));
  }

  return [...visibleRooms, ...facilities.filter((facility) => facility.kind === 'asset')].filter((facility) => {
    const searchable = `${facility.name} ${facility.type} ${facility.description} ${facility.equipment}`.toLowerCase();
    return (
      (!category || facility.kind === category) &&
      (!type || facility.type === type) &&
      (!item || item === facility.id || item === `floor-${facility.floor}`) &&
      searchable.includes(normalizedQuery)
    );
  });
};

export const validateBooking = (
  draft: BookingDraft,
  facility: Facility,
): string | null => {
  if (!draft.purpose) return 'Please select a booking purpose.';
  if (!draft.description.trim()) return 'Please add a booking description.';
  if (!draft.date || !draft.endDate || draft.endDate < draft.date) {
    return 'The end date must be the same as or after the start date.';
  }
  if (!draft.start || !draft.end || draft.end <= draft.start) {
    return 'The end time must be after the start time.';
  }
  if (!Number.isInteger(draft.participants) || draft.participants < 1) {
    return 'Participants must be at least 1 person.';
  }
  if (facility.capacity && draft.participants > facility.capacity) {
    return `Participants cannot exceed the room capacity (${facility.capacity}).`;
  }
  return null;
};

export const bookingToRow = (booking: {
  no: string;
  item: string;
  date: string;
  endDate: string;
  day: string;
  start: string;
  end: string;
  need: string;
  capacity: number;
  participants: number;
  purpose: string;
  equipment: string;
  requester: string;
}) => [
  booking.no,
  booking.item,
  booking.date === booking.endDate
    ? booking.date
    : `${booking.date} – ${booking.endDate}`,
  booking.day,
  `${booking.start} – ${booking.end}`,
  booking.need,
  String(booking.capacity || '—'),
  String(booking.participants),
  booking.purpose,
  booking.equipment || '—',
  'UC Makassar',
  booking.requester,
];
