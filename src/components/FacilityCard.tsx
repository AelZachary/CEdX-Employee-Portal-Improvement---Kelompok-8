import { CarFront, Clock3, Monitor } from 'lucide-react';
import type { Facility } from '../types';

interface FacilityCardProps {
  facility: Facility;
  onBook: (facility: Facility) => void;
}

export function FacilityCard({ facility, onBook }: FacilityCardProps) {
  const EquipmentIcon = facility.id === 'car' ? CarFront : Monitor;
  return (
    <article className="facility-card">
      <div className="facility-card__content">
        <div className="facility-card__title">
          <h3>{facility.name}</h3>
          <span className={`tag tag--${facility.kind}`}>{facility.type}</span>
        </div>
        <p>{facility.description}</p>
        <div className="facility-card__meta">
          <span><Clock3 size={18} />{facility.time && `${facility.time} WITA`}</span>
          <span><EquipmentIcon size={18} />{facility.equipment}</span>
        </div>
      </div>
      <button className="button button--primary facility-card__action" type="button" onClick={() => onBook(facility)}>
        {facility.kind === 'asset' ? 'Reserve Asset' : 'Book Room'}
      </button>
    </article>
  );
}
