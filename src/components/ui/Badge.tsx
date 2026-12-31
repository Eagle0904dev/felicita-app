import React from 'react';
import {
  TRIP_STATUS_CONFIG,
  type Assignee,
  type ClientComposition,
  type TripStatus,
} from '../../types/crm';

export const CollaboratorBadge: React.FC<{
  assignee: Assignee;
  compact?: boolean;
}> = ({ assignee, compact = false }) => {
  if (assignee === 'A') {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
        style={{ backgroundColor: '#EDF5FA', color: '#1E5B84' }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#1E5B84]" />
        {compact ? 'Collab A' : 'Collaborateur A'}
      </span>
    );
  }
  if (assignee === 'B') {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
        style={{ backgroundColor: '#EEF7F2', color: '#1F6B4E' }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#1F6B4E]" />
        {compact ? 'Collab B' : 'Collaborateur B'}
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{ backgroundColor: '#FEF6D6', color: '#9A6B00' }}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#D99B00]" />
      Les deux
    </span>
  );
};

export const StatusBadge: React.FC<{ status: TripStatus }> = ({ status }) => {
  const cfg = TRIP_STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${cfg.bg} ${cfg.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

export const CompositionBadge: React.FC<{ composition: ClientComposition }> = ({
  composition,
}) => {
  const styles: Record<ClientComposition, string> = {
    Couple: 'bg-rose-50 text-rose-700',
    Famille: 'bg-amber-50 text-amber-700',
    Solo: 'bg-sky-50 text-sky-700',
    Amis: 'bg-violet-50 text-violet-700',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[composition]}`}
    >
      {composition}
    </span>
  );
};
