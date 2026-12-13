import { useState, type FormEvent } from 'react';
import { Bell, Palette, Search, UserRound } from 'lucide-react';
import { ROLE, USER_NAME } from '../data/facilities';
import type { Page } from '../types';

interface HeaderProps {
  pendingCount: number;
  onNavigate: (page: Page) => void;
}

type HeaderPopover = 'notifications' | 'profile' | 'theme' | null;

export function Header({ pendingCount, onNavigate }: HeaderProps) {
  const [menuQuery, setMenuQuery] = useState('');
  const [popover, setPopover] = useState<HeaderPopover>(null);

  const searchMenu = (event: FormEvent) => {
    event.preventDefault();
    const query = menuQuery.trim().toLowerCase();
    if (!query) return;
    onNavigate(query.includes('history') || query.includes('riwayat') ? 'history' : 'list');
    setMenuQuery('');
  };

  const togglePopover = (target: Exclude<HeaderPopover, null>) => {
    setPopover((current) => current === target ? null : target);
  };

  return (
    <header className="app-header">
      <button className="brand" type="button" onClick={() => onNavigate('list')} aria-label="Go to booking list">
        <span className="brand__copy">
          <strong>UC MAKASSAR</strong>
          <small>CIPUTRA SCHOOL OF BUSINESS</small>
        </span>
      </button>

      <div className="header-actions">
        <form className="menu-search" onSubmit={searchMenu} role="search">
          <input
            type="search"
            value={menuQuery}
            onChange={(event) => setMenuQuery(event.target.value)}
            placeholder="Search menu..."
            aria-label="Search menu"
          />
          <Search size={21} aria-hidden="true" />
        </form>

        <div className="popover-anchor">
          <button
            className="icon-button header-icon"
            type="button"
            aria-label={`${pendingCount} pending booking notifications`}
            aria-expanded={popover === 'notifications'}
            onClick={() => togglePopover('notifications')}
          >
            <Bell size={22} fill="currentColor" />
            {pendingCount > 0 && <span className="notification-dot" />}
          </button>
          {popover === 'notifications' && (
            <div className="header-popover notification-popover">
              <strong>Booking notifications</strong>
              <p>{pendingCount ? `${pendingCount} booking${pendingCount > 1 ? 's are' : ' is'} waiting for approval.` : 'No pending bookings at the moment.'}</p>
              <button type="button" className="text-button" onClick={() => { onNavigate('history'); setPopover(null); }}>
                View booking history
              </button>
            </div>
          )}
        </div>

        <div className="popover-anchor">
          <button className="icon-button header-icon" type="button" aria-label="Portal appearance" aria-expanded={popover === 'theme'} onClick={() => togglePopover('theme')}>
            <Palette size={22} fill="currentColor" />
          </button>
          {popover === 'theme' && (
            <div className="header-popover">
              <strong>Portal appearance</strong>
              <p>The original UC Makassar portal theme is active.</p>
            </div>
          )}
        </div>

        <div className="greeting">
          <strong>Hi, {USER_NAME}</strong>
          <span>Have a wonderful day</span>
        </div>
        <div className="popover-anchor">
          <button className="avatar-button" type="button" aria-label="Open profile" aria-expanded={popover === 'profile'} onClick={() => togglePopover('profile')}>
            <span className="avatar"><UserRound size={29} /><small>NO PHOTO</small></span>
          </button>
          {popover === 'profile' && (
            <div className="header-popover profile-popover">
              <strong>{USER_NAME}</strong>
              <span>820260144</span>
              <p>{ROLE}</p>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
