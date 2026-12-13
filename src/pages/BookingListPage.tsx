import { useMemo, useState, type FormEvent } from 'react';
import {
  Archive,
  Building2,
  CheckCircle2,
  ChevronDown,
  LayoutGrid,
  LayoutList,
  ListFilter,
  PackageOpen,
  Search,
} from 'lucide-react';
import { BookingFormModal } from '../components/BookingFormModal';
import { FacilityCard } from '../components/FacilityCard';
import { ScheduleModal } from '../components/ScheduleModal';
import { demoBookings, facilities, PROJECT } from '../data/facilities';
import type { Booking, Facility, FacilityKind, SelectedSlot } from '../types';
import { filterFacilities, type FacilityFilters } from '../utils/booking';

interface BookingListPageProps {
  bookings: Booking[];
  onCreateBooking: (booking: Booking) => void;
}

const emptyFilters: FacilityFilters = { query: '', category: '', type: '', item: '' };
const floorLabel = (floor: number) => `${floor}${(['', 'st', 'nd', 'rd'][floor] || 'th')} Floor`;

export function BookingListPage({ bookings, onCreateBooking }: BookingListPageProps) {
  const [filters, setFilters] = useState<FacilityFilters>(emptyFilters);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<SelectedSlot | null>(null);
  const allBookings = useMemo(() => [...bookings, ...demoBookings], [bookings]);

  const typePool = facilities.filter((facility) => !filters.category || facility.kind === filters.category);
  const itemPool = typePool.filter((facility) => !filters.type || facility.type === filters.type);
  const types = [...new Set(typePool.map((facility) => facility.type))];
  const floors = [...new Set(itemPool.filter((facility) => facility.kind === 'room').map((facility) => facility.floor))].sort((a, b) => (a || 0) - (b || 0));
  const assetOptions = itemPool.filter((facility) => facility.kind === 'asset');
  const results = useMemo(() => filterFacilities(facilities, filters), [filters]);
  const roomResults = results.filter((facility) => facility.kind === 'room');
  const assetResults = results.filter((facility) => facility.kind === 'asset');
  const hasActiveFilters = Boolean(filters.query || filters.category || filters.type || filters.item);

  const updateCategory = (category: '' | FacilityKind) => {
    setFilters((current) => ({ ...current, category, type: '', item: '' }));
  };
  const updateType = (type: string) => {
    setFilters((current) => ({ ...current, type, item: '' }));
  };
  const closeModal = () => {
    setSelectedFacility(null);
    setSelectedSlot(null);
  };
  const submitBooking = (booking: Booking) => {
    onCreateBooking(booking);
    closeModal();
  };

  const renderGroup = (kind: FacilityKind, group: Facility[]) => {
    if (!group.length) return null;
    const isRoom = kind === 'room';
    const Icon = isRoom ? Building2 : PackageOpen;
    const title = isRoom ? 'Rooms & Spaces' : 'Non-Room Assets & Equipment';
    return (
      <section className={`result-group result-group--${kind}`} key={kind}>
        <div className="result-group__heading">
          <div>
            <Icon size={21} />
            <h3>{title}</h3>
            <p>{isRoom ? 'Classified by capacity & intended use' : 'Grouped by equipment & transport type'}</p>
          </div>
        </div>
        <div className={`facility-list ${hasActiveFilters ? 'facility-list--expanded' : ''}`} tabIndex={0} aria-label={title}>
          {group.map((facility) => (
            <FacilityCard key={facility.id} facility={facility} onBook={(item) => { setSelectedFacility(item); setSelectedSlot(null); }} />
          ))}
        </div>
      </section>
    );
  };

  return (
    <section className="panel booking-list-panel" aria-labelledby="booking-list-title">
      <div className="panel__bar">
        <div className="panel__title"><span><LayoutList size={20} /></span><h1 id="booking-list-title">Booking List</h1></div>
        <label className="panel-search">
          <input type="search" value={filters.query} onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))} placeholder="Search..." aria-label="Search booking items" />
          <Search size={19} />
        </label>
        <span className="portal-chip">Academic Facility Portal</span>
      </div>

      <div className="booking-layout">
        <form className="filters-card" onSubmit={(event: FormEvent) => event.preventDefault()}>
          <div className="filters-card__heading"><h2>Search Filters</h2><button className="text-button" type="button" onClick={() => setFilters(emptyFilters)}>Reset</button></div>

          <label className="filter-field">
            <span>Project</span>
            <div className="filter-select">
              <select value={PROJECT} onChange={() => undefined} aria-label="Project"><option>{PROJECT}</option></select>
              <CheckCircle2 className="filter-select__feature filter-select__project-check" size={20} fill="currentColor" />
              <ChevronDown className="filter-select__chevron" size={17} />
            </div>
          </label>

          <label className="filter-field">
            <span>Category</span>
            <div className="filter-select">
              <select value={filters.category} onChange={(event) => updateCategory(event.target.value as '' | FacilityKind)}><option value="">All Categories</option><option value="room">Rooms & Spaces</option><option value="asset">Non-Room Assets</option></select>
              <LayoutGrid className="filter-select__feature" size={18} />
              <ChevronDown className="filter-select__chevron" size={17} />
            </div>
            <small>Filter by Rooms & Spaces or Non-Room Assets</small>
          </label>

          <label className="filter-field">
            <span>Item Type</span>
            <div className="filter-select">
              <select value={filters.type} onChange={(event) => updateType(event.target.value)}><option value="">All Item Types</option>{types.map((type) => <option key={type}>{type}</option>)}</select>
              <ListFilter className="filter-select__feature" size={18} />
              <ChevronDown className="filter-select__chevron" size={17} />
            </div>
            <small>Filter by item classification</small>
          </label>

          <label className="filter-field">
            <span>Item</span>
            <div className="filter-select">
              <select value={filters.item} onChange={(event) => setFilters((current) => ({ ...current, item: event.target.value }))}><option value="">All Items</option>{floors.map((floor) => <option key={floor} value={`floor-${floor}`}>{floorLabel(floor || 0)}</option>)}{assetOptions.map((asset) => <option key={asset.id} value={asset.id}>{asset.name}</option>)}</select>
              <Archive className="filter-select__feature" size={18} />
              <ChevronDown className="filter-select__chevron" size={17} />
            </div>
            <small>Pick a specific floor or asset, or leave on All Items</small>
          </label>
        </form>

        <div className="booking-results">
          <div className="results-heading">
            <div><h2>Booking Results</h2><p>Organized by Room & Non-Room Asset categories for {PROJECT}</p></div>
            <div className="result-counts" aria-live="polite">
              {roomResults.length > 0 && <span className="count count--room">{roomResults.length} Rooms</span>}
              {assetResults.length > 0 && <span className="count count--asset">{assetResults.length} Non-Room Assets</span>}
            </div>
          </div>
          {results.length ? <>{renderGroup('room', roomResults)}{renderGroup('asset', assetResults)}</> : (
            <div className="empty-state"><Search size={28} /><h3>No facilities found</h3><p>Try changing your search keyword or filters.</p><button className="button button--secondary" type="button" onClick={() => setFilters(emptyFilters)}>Clear all filters</button></div>
          )}
        </div>
      </div>

      {selectedFacility && !selectedSlot && (
        <ScheduleModal facility={selectedFacility} bookings={allBookings} onClose={closeModal} onSelectSlot={setSelectedSlot} />
      )}
      {selectedFacility && selectedSlot && (
        <BookingFormModal facility={selectedFacility} slot={selectedSlot} onClose={closeModal} onBack={() => setSelectedSlot(null)} onSubmit={submitBooking} />
      )}
    </section>
  );
}
