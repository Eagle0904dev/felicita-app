import React, { useState } from 'react';
import { Calendar, CheckSquare, X } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type { AppointmentType, Assignee } from '../../types/crm';
import { toIsoDate } from '../../utils/dates';

interface AddEventModalProps {
  open: boolean;
  onClose: () => void;
  defaultDate?: string;
}

export const AddEventModal: React.FC<AddEventModalProps> = ({
  open,
  onClose,
  defaultDate,
}) => {
  const { activeUser, data, addAppointment, addTask } = useCrm();
  const [kind, setKind] = useState<'appointment' | 'task'>('appointment');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate || toIsoDate(new Date()));
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('10:45');
  const [aptType, setAptType] = useState<AppointmentType>('Appel découverte');
  const [assignee, setAssignee] = useState<Assignee>(activeUser);
  const [clientId, setClientId] = useState<string>('');
  const [tripId, setTripId] = useState<string>('');

  if (!open) return null;

  const filteredTrips = clientId
    ? data.trips.filter((t) => t.clientId === clientId)
    : data.trips;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const selectedTrip = tripId ? data.trips.find((t) => t.id === tripId) : undefined;
    const resolvedClientId = clientId || selectedTrip?.clientId || undefined;

    if (kind === 'appointment') {
      addAppointment({
        title: title.trim(),
        date,
        startTime,
        endTime,
        type: aptType,
        assignee,
        clientId: resolvedClientId,
        tripId: tripId || undefined,
      });
    } else {
      addTask({
        title: title.trim(),
        dueDate: date,
        assignee,
        clientId: resolvedClientId,
        tripId: tripId || undefined,
      });
    }

    setTitle('');
    onClose();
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
            Ajouter au planning
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#756F68] hover:bg-[#FAF8F5] hover:text-[#231F20]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Type switch */}
        <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-[#FAF8F5] p-1">
          <button
            type="button"
            onClick={() => setKind('appointment')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition-all ${
              kind === 'appointment'
                ? 'bg-white text-[#231F20] shadow-xs'
                : 'text-[#756F68] hover:text-[#231F20]'
            }`}
          >
            <Calendar className="h-3.5 w-3.5 text-[#FA7966]" />
            Rendez-vous
          </button>
          <button
            type="button"
            onClick={() => setKind('task')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition-all ${
              kind === 'task'
                ? 'bg-white text-[#231F20] shadow-xs'
                : 'text-[#756F68] hover:text-[#231F20]'
            }`}
          >
            <CheckSquare className="h-3.5 w-3.5 text-[#FA7966]" />
            Tâche à faire
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              {kind === 'appointment' ? 'Objet du rendez-vous' : 'Intitulé de la tâche'}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                kind === 'appointment'
                  ? 'Ex : Visio devis Japon'
                  : 'Ex : Relancer hôtel Kyoto'
              }
              className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                {kind === 'appointment' ? 'Date' : 'Échéance'}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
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

          {kind === 'appointment' && (
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                  Type
                </label>
                <select
                  value={aptType}
                  onChange={(e) => setAptType(e.target.value as AppointmentType)}
                  className="w-full rounded-xl border border-[#EAE6E0] bg-white px-2.5 py-2 text-xs text-[#231F20] outline-none focus:border-[#FA7966]"
                >
                  <option value="Appel découverte">Appel découverte</option>
                  <option value="Visio devis">Visio devis</option>
                  <option value="Point suivi">Point suivi</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                  Début
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-xl border border-[#EAE6E0] px-2.5 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                  Fin
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-xl border border-[#EAE6E0] px-2.5 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 border-t border-[#EAE6E0] pt-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#756F68]">
                Client lié (optionnel)
              </label>
              <select
                value={clientId}
                onChange={(e) => {
                  setClientId(e.target.value);
                  setTripId('');
                }}
                className="w-full rounded-xl border border-[#EAE6E0] bg-white px-2.5 py-2 text-xs text-[#231F20] outline-none focus:border-[#FA7966]"
              >
                <option value="">Aucun client</option>
                {data.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#756F68]">
                Dossier lié (optionnel)
              </label>
              <select
                value={tripId}
                onChange={(e) => setTripId(e.target.value)}
                className="w-full rounded-xl border border-[#EAE6E0] bg-white px-2.5 py-2 text-xs text-[#231F20] outline-none focus:border-[#FA7966]"
              >
                <option value="">Aucun dossier</option>
                {filteredTrips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.destination}
                  </option>
                ))}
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
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
