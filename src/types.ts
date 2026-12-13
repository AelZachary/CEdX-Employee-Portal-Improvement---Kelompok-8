export type Page = 'list' | 'history';
export type FacilityKind = 'room' | 'asset';
export type BookingStatus = 'Pending' | 'Approved' | 'Cancelled';

export interface Facility {
  id: string;
  name: string;
  type: string;
  description: string;
  time: string;
  equipment: string;
  kind: FacilityKind;
  label: string;
  floor?: number;
  capacity?: number;
}

export interface Booking {
  no: string;
  id: string;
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
  created: string;
  status: BookingStatus;
  demo?: boolean;
}

export interface BookingDraft {
  purpose: string;
  participants: number;
  description: string;
  equipment: string;
  date: string;
  endDate: string;
  day: string;
  start: string;
  end: string;
}

export interface SelectedSlot {
  date: string;
  start: string;
  end: string;
}

export type ScheduleEntry = [
  dayColumn: number,
  firstSlot: number,
  lastSlot: number,
  label: string,
];
