import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, Euro, Plus, User } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import {
  TRIP_STATUS_CONFIG,
  TRIP_STATUS_ORDER,
  type TripStatus,
} from '../../types/crm';
import { formatDateRange } from '../../utils/dates';
import { CollaboratorBadge } from '../ui/Badge';
import { NewTripModal } from './NewTripModal';

export const KanbanView: React.FC = () => {
  const { data, matchesFilter, moveTripStatus, openTripDrawer } = useCrm();
  const [draggedTripId, setDraggedTripId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TripStatus | null>(null);
  const [isNewTripOpen, setIsNewTripOpen] = useState(false);

  const visibleTrips = data.trips.filter((t) => matchesFilter(t.assignee));

  const validatedTrips = visibleTrips.filter((t) => t.status === 'valide');
  const confirmedTrips = visibleTrips.filter(
    (t) => t.status === 'valide' || t.status === 'termine'
  );
  const totalVolume = confirmedTrips.reduce(
    (sum, t) => sum + (t.totalAmount ?? 0),
    0
  );
  const pendingPayments = validatedTrips.filter((t) => !t.balancePaid);
  const pendingAmount = pendingPayments.reduce(
    (sum, t) => sum + (t.totalAmount ?? 0),
    0
  );

  const getClientName = (clientId: string) =>
    data.clients.find((c) => c.id === clientId)?.name ?? 'Client inconnu';

  const handleDrop = (e: React.DragEvent, targetStatus: TripStatus) => {
    e.preventDefault();
    const tripId = e.dataTransfer.getData('text/plain') || draggedTripId;
    if (tripId) {
      moveTripStatus(tripId, targetStatus);
    }
    setDraggedTripId(null);
    setDragOverColumn(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#231F20]">
            Dossiers Voyages
          </h1>
          <p className="text-sm text-[#756F68]">
            Glissez-déposez un dossier entre les colonnes ou cliquez pour ouvrir la fiche.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsNewTripOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FA7966] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#E86552]"
        >
          <Plus className="h-4 w-4" />
          <span>Nouveau dossier</span>
        </button>
      </div>

      {/* Mini-compteur d'activité (3 chiffres sobres) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-[#EAE6E0] bg-white px-4 py-3">
          <div>
            <p className="text-xs font-medium text-[#756F68]">Dossiers validés</p>
            <p className="mt-0.5 text-lg font-semibold text-[#231F20]">
              {validatedTrips.length}
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF7F2] text-[#1F6B4E]">
            <CheckCircle2 className="h-4 w-4" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#EAE6E0] bg-white px-4 py-3">
          <div>
            <p className="text-xs font-medium text-[#756F68]">
              Volume d’affaires
            </p>
            <p className="mt-0.5 text-lg font-semibold text-[#231F20]">
              {totalVolume.toLocaleString('fr-FR')} €
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF1EE] text-[#FA7966]">
            <Euro className="h-4 w-4" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#EAE6E0] bg-white px-4 py-3">
          <div>
            <p className="text-xs font-medium text-[#756F68]">
              Paiements en attente
            </p>
            <p className="mt-0.5 text-lg font-semibold text-[#231F20]">
              {pendingPayments.length} dossier
              {pendingPayments.length > 1 ? 's' : ''}
              {pendingAmount > 0 && (
                <span className="ml-1.5 text-xs font-normal text-[#756F68]">
                  ({pendingAmount.toLocaleString('fr-FR')} €)
                </span>
              )}
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEF6D6] text-[#9A6B00]">
            <Clock className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* 5-column Kanban */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        {TRIP_STATUS_ORDER.map((status) => {
          const cfg = TRIP_STATUS_CONFIG[status];
          const columnTrips = visibleTrips.filter((t) => t.status === status);
          const isOver = dragOverColumn === status;

          return (
            <div
              key={status}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverColumn !== status) setDragOverColumn(status);
              }}
              onDragLeave={() => {
                if (dragOverColumn === status) setDragOverColumn(null);
              }}
              onDrop={(e) => handleDrop(e, status)}
              className={`flex min-h-[480px] flex-col rounded-2xl border p-3 transition-colors ${
                isOver
                  ? 'border-[#FA7966] bg-[#FFF1EE]/40'
                  : 'border-[#EAE6E0] bg-[#FAF8F5]/80'
              }`}
            >
              {/* Column Header */}
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-[#231F20]">
                    {cfg.label}
                  </h2>
                </div>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-[#756F68] shadow-2xs">
                  {columnTrips.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex-1 space-y-2.5">
                {columnTrips.map((trip) => {
                  const isDragging = draggedTripId === trip.id;
                  return (
                    <div
                      key={trip.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedTripId(trip.id);
                        e.dataTransfer.setData('text/plain', trip.id);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragEnd={() => {
                        setDraggedTripId(null);
                        setDragOverColumn(null);
                      }}
                      onClick={() => openTripDrawer(trip.id)}
                      className={`cursor-pointer rounded-xl border border-[#EAE6E0] bg-white p-3.5 shadow-2xs transition-all hover:border-[#FA7966]/40 hover:shadow-sm ${
                        isDragging ? 'opacity-50' : ''
                      }`}
                    >
                      <h3 className="text-sm font-semibold leading-snug text-[#231F20]">
                        {trip.destination}
                      </h3>

                      <div className="mt-2 space-y-1.5 text-xs text-[#756F68]">
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 shrink-0 text-[#756F68]" />
                          <span className="truncate font-medium text-[#231F20]">
                            {getClientName(trip.clientId)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-[#756F68]" />
                          <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5">
                        <CollaboratorBadge assignee={trip.assignee} compact />
                        {(trip.totalAmount !== undefined ||
                          trip.depositPaid ||
                          trip.balancePaid) && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                              trip.balancePaid
                                ? 'bg-emerald-50 text-emerald-700'
                                : trip.depositPaid
                                  ? 'bg-sky-50 text-sky-700'
                                  : 'bg-[#FAF8F5] text-[#756F68]'
                            }`}
                          >
                            {trip.totalAmount
                              ? `${trip.totalAmount.toLocaleString('fr-FR')} €`
                              : ''}
                            {trip.totalAmount &&
                            (trip.balancePaid || trip.depositPaid)
                              ? ' • '
                              : ''}
                            {trip.balancePaid
                              ? 'Soldé'
                              : trip.depositPaid
                                ? 'Acompte OK'
                                : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {columnTrips.length === 0 && (
                  <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-[#EAE6E0] text-xs text-[#BDBDBD]">
                    Aucun dossier
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <NewTripModal
        open={isNewTripOpen}
        onClose={() => setIsNewTripOpen(false)}
      />
    </div>
  );
};
