import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import {
  TRIP_STATUS_CONFIG,
  TRIP_STATUS_ORDER,
  type Assignee,
  type TripStatus,
} from '../../types/crm';

interface NewTripModalProps {
  open: boolean;
  onClose: () => void;
  preselectedClientId?: string;
}

export const NewTripModal: React.FC<NewTripModalProps> = ({
  open,
  onClose,
  preselectedClientId,
}) => {
  const { activeUser, data, addTrip, openTripDrawer } = useCrm();
  const [clientId, setClientId] = useState(
    preselectedClientId || data.clients[0]?.id || ''
  );
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState<TripStatus>('demande_recue');
  const [assignee, setAssignee] = useState<Assignee>(activeUser);

  if (!open) return null;

  const resolvedClientId = preselectedClientId || clientId || data.clients[0]?.id || '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim() || !resolvedClientId) return;
    const created = addTrip({
      clientId: resolvedClientId,
      destination: destination.trim(),
      startDate,
      endDate,
      status,
      assignee,
    });
    setDestination('');
    setStartDate('');
    setEndDate('');
    onClose();
    openTripDrawer(created.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#EAE6E0] bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4">
          <h3 className="text-base font-semibold text-[#231F20]">
            Nouveau dossier voyage
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#756F68] hover:bg-[#FAF8F5] hover:text-[#231F20]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              Client
            </label>
            <select
              value={resolvedClientId}
              onChange={(e) => setClientId(e.target.value)}
              disabled={Boolean(preselectedClientId)}
              className="w-full rounded-xl border border-[#EAE6E0] bg-white px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966] disabled:bg-[#FAF8F5]"
            >
              {data.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              Destination & intitulé
            </label>
            <input
              type="text"
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Ex : Pérou — Cuzco & Vallée Sacrée"
              className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Date de départ
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Date de retour
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Statut initial
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TripStatus)}
                className="w-full rounded-xl border border-[#EAE6E0] bg-white px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              >
                {TRIP_STATUS_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {TRIP_STATUS_CONFIG[s].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Responsable
              </label>
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value as Assignee)}
                className="w-full rounded-xl border border-[#EAE6E0] bg-white px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              >
                <option value="A">Collaborateur A</option>
                <option value="B">Collaborateur B</option>
                <option value="BOTH">Les deux</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#EAE6E0] px-4 py-2 text-sm font-medium text-[#231F20] hover:bg-[#FAF8F5]"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#FA7966] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#E86552]"
            >
              Créer le dossier
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
