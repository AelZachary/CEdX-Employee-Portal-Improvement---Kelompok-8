import { Menu, Star } from 'lucide-react';
import type { Page } from '../types';

interface NavigationProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

export function Navigation({ activePage, onNavigate }: NavigationProps) {
  return (
    <aside className="side-rail" aria-label="Booking navigation">
      <button type="button" className={activePage === 'list' ? 'active' : ''} onClick={() => onNavigate('list')} aria-label="Booking List" aria-current={activePage === 'list' ? 'page' : undefined} title="Booking List">
        <Menu size={25} />
      </button>
      <button type="button" className={activePage === 'history' ? 'active' : ''} onClick={() => onNavigate('history')} aria-label="Booking History" aria-current={activePage === 'history' ? 'page' : undefined} title="Booking History">
        <Star size={23} fill="currentColor" />
      </button>
    </aside>
  );
}
