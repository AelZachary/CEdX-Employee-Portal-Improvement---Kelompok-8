import { describe, expect, it } from 'vitest';
import { facilities, rooms } from '../data/facilities';
import type { BookingDraft } from '../types';
import { filterFacilities, validateBooking } from './booking';

const validDraft: BookingDraft = {
  purpose: 'Meeting',
  participants: 12,
  description: 'Weekly project meeting',
  equipment: 'Projector',
  date: '2026-12-14',
  endDate: '2026-12-14',
  day: 'Monday',
  start: '08:20:00',
  end: '09:10:00',
};

describe('filterFacilities', () => {
  it('filters facilities by category, type, floor, and keyword', () => {
    expect(filterFacilities(facilities, { query: '', category: 'asset', type: '', item: '' })).toHaveLength(4);
    expect(filterFacilities(facilities, { query: '', category: '', type: '', item: '' })).toHaveLength(10);
    expect(filterFacilities(facilities, { query: '', category: 'room', type: 'Classroom', item: '' })).toHaveLength(4);
    expect(filterFacilities(facilities, { query: '', category: 'room', type: '', item: 'floor-3' })).toHaveLength(4);
    expect(filterFacilities(facilities, { query: 'projector', category: '', type: '', item: '' })).toHaveLength(2);
    expect(filterFacilities(facilities, { query: 'not-a-facility', category: '', type: '', item: '' })).toHaveLength(0);
  });
});

describe('validateBooking', () => {
  it('accepts valid booking details', () => {
    expect(validateBooking(validDraft, rooms[0])).toBeNull();
  });

  it('rejects capacity overflow, invalid dates, and invalid times', () => {
    expect(validateBooking({ ...validDraft, participants: 37 }, rooms[0])).toContain('capacity');
    expect(validateBooking({ ...validDraft, endDate: '2026-12-13' }, rooms[0])).toContain('end date');
    expect(validateBooking({ ...validDraft, end: validDraft.start }, rooms[0])).toContain('end time');
    expect(validateBooking({ ...validDraft, description: '   ' }, rooms[0])).toContain('description');
  });
});
