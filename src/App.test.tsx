import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

beforeEach(() => {
  window.location.hash = '#list';
  localStorage.clear();
});

describe('Academic Facility Portal', () => {
  it('filters the facility list and resets filters', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('6 Rooms')).toBeInTheDocument();
    expect(screen.getByText('4 Non-Room Assets')).toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox', { name: /Category/ }), 'asset');
    expect(screen.queryByText('6 Rooms')).not.toBeInTheDocument();
    expect(screen.getByText('4 Non-Room Assets')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Reserve Asset' })).toHaveLength(4);

    await user.type(screen.getByRole('searchbox', { name: 'Search booking items' }), 'no matching facility');
    expect(screen.getByText('No facilities found')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear all filters' }));
    expect(screen.getByText('6 Rooms')).toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox', { name: /Category/ }), 'room');
    await user.selectOptions(screen.getByRole('combobox', { name: /Item Type/ }), 'Classroom');
    expect(screen.getByText('4 Rooms')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Book Room' })).toHaveLength(4);
    expect(screen.getByText('Room 401 — Cyber')).toBeInTheDocument();
    expect(screen.queryByText('Room A307 — Agile')).not.toBeInTheDocument();
  });

  it('shows the A401 weekly table from the Figma reference', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: 'Search booking items' }), 'Cyber');
    await user.click(screen.getByRole('button', { name: 'Book Room' }));

    expect(await screen.findByRole('dialog', { name: 'Classroom (A401)' })).toBeInTheDocument();
    expect(screen.getByLabelText('Schedule date')).toHaveValue('2026-12-13');
    expect(screen.getByRole('columnheader', { name: '2026-12-19' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download Excel' })).toBeInTheDocument();
    expect(screen.getByText('Replacement UKM Theater')).toBeInTheDocument();
    expect(screen.queryByText('Christmas Lollypop 2026')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Book 2026-12-13 at 07:30' })).toBeInTheDocument();
  });

  it('submits a booking, persists it, shows approval details, and cancels it', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getAllByRole('button', { name: 'Book Room' })[0]);
    expect(await screen.findByRole('dialog', { name: /Laboratorium \(A106\)/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Book 2026-12-13 at 07:30' }));

    expect(await screen.findByRole('dialog', { name: /Booking form/ })).toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: /Purpose/ }), 'Meeting');
    const participants = screen.getByRole('spinbutton', { name: /Participants/ });
    await user.clear(participants);
    await user.type(participants, '12');
    await user.type(screen.getByRole('textbox', { name: /Description/ }), 'Team review');
    await user.click(screen.getByRole('button', { name: 'Submit for Approval' }));

    expect(await screen.findByRole('heading', { name: 'Booking History', level: 1 })).toBeInTheDocument();
    const newBookingRow = screen.getByText('Team review').closest('tr');
    expect(newBookingRow).not.toBeNull();
    expect(within(newBookingRow!).getByText('Meeting')).toBeInTheDocument();
    expect(within(newBookingRow!).getByRole('button', { name: 'Cancel' })).toBeInTheDocument();

    const stored = JSON.parse(localStorage.getItem('ucm-booking-demo-v1') || '[]');
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ need: 'Team review', participants: 12, status: 'Pending' });

    await user.click(within(newBookingRow!).getByRole('button', { name: 'History' }));
    expect(await screen.findByRole('dialog', { name: 'Approval History' })).toBeInTheDocument();
    expect(screen.getByText('Awaiting approver')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Booking Table' }));
    expect(await screen.findByRole('dialog', { name: /Laboratorium \(A106\)/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close dialog' }));

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await user.click(within(newBookingRow!).getByRole('button', { name: 'Cancel' }));
    expect(within(newBookingRow!).queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('ucm-booking-demo-v1') || '[]')[0].status).toBe('Cancelled');

    unmount();
    render(<App />);
    const restoredRow = (await screen.findByText('Team review')).closest('tr');
    expect(restoredRow).not.toBeNull();
    expect(within(restoredRow!).queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
  });
});
