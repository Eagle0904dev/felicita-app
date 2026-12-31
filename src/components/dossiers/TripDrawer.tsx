import React, { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  CheckSquare,
  Circle,
  Euro,
  MessageSquare,
  Plus,
  Send,
  Square,
  Trash2,
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import {
  TRIP_STATUS_CONFIG,
  TRIP_STATUS_ORDER,
  type Assignee,
  type TripStatus,
} from '../../types/crm';
import { formatNoteTimestamp } from '../../utils/dates';
import { CollaboratorBadge, StatusBadge } from '../ui/Badge';
import { Drawer } from '../ui/Drawer';

export const TripDrawer: React.FC = () => {
  const {
    activeUser,
    data,
    selectedTripId,
    closeTripDrawer,
    openClientDrawer,
    updateTrip,
    deleteTrip,
    toggleTripChecklistItem,
    addTripChecklistItem,
    removeTripChecklistItem,
    addTripNote,
  } = useCrm();

  const [newCheckItem, setNewCheckItem] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const trip = selectedTripId
    ? data.trips.find((t) => t.id === selectedTripId)
    : undefined;

  if (!trip) return null;

  const client = data.clients.find((c) => c.id === trip.clientId);

  const totalChecklist = trip.checklist.length;
  const doneChecklist = trip.checklist.filter((c) => c.completed).length;
  const progressPct =
    totalChecklist > 0 ? Math.round((doneChecklist / totalChecklist) * 100) : 0;

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCheckItem.trim()) return;
    addTripChecklistItem(trip.id, newCheckItem);
    setNewCheckItem('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addTripNote(trip.id, noteInput);
    setNoteInput('');
  };

  return (
    <Drawer
      open={Boolean(trip)}
      onClose={closeTripDrawer}
      title={trip.destination}
      subtitle={client ? `Client : ${client.name}` : 'Dossier voyage'}
      widthClass="max-w-xl"
    >
      <div className="space-y-6">
        {/* Top Meta & Client Link */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EAE6E0] bg-[#FAF8F5]/60 p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={trip.status} />
            <CollaboratorBadge assignee={trip.assignee} />
          </div>
          {client && (
            <button
              type="button"
              onClick={() => openClientDrawer(client.id)}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-[#FA7966] shadow-2xs ring-1 ring-[#EAE6E0] transition-colors hover:bg-[#FFF1EE]"
            >
              <span>Voir fiche client</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Editable Fields: Status, Assignee, Dates */}
        <section className="space-y-4 rounded-xl border border-[#EAE6E0] bg-white p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#756F68]">
            Paramètres du dossier
          </h3>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              Destination
            </label>
            <input
              type="text"
              value={trip.destination}
              onChange={(e) =>
                updateTrip(trip.id, { destination: e.target.value })
              }
              className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Statut Kanban
              </label>
              <select
                value={trip.status}
                onChange={(e) =>
                  updateTrip(trip.id, { status: e.target.value as TripStatus })
                }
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
                value={trip.assignee}
                onChange={(e) =>
                  updateTrip(trip.id, { assignee: e.target.value as Assignee })
                }
                className="w-full rounded-xl border border-[#EAE6E0] bg-white px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              >
                <option value="A">Collaborateur A</option>
                <option value="B">Collaborateur B</option>
                <option value="BOTH">Les deux</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Date de départ
              </label>
              <input
                type="date"
                value={trip.startDate}
                onChange={(e) =>
                  updateTrip(trip.id, { startDate: e.target.value })
                }
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Date de retour
              </label>
              <input
                type="date"
                value={trip.endDate}
                onChange={(e) =>
                  updateTrip(trip.id, { endDate: e.target.value })
                }
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
          </div>
        </section>

        {/* Simplified Payment Tracking */}
        <section className="space-y-3 rounded-xl border border-[#EAE6E0] bg-white p-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#756F68]">
              <Euro className="h-3.5 w-3.5" />
              Suivi des paiements
            </h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                trip.balancePaid
                  ? 'bg-emerald-50 text-emerald-700'
                  : trip.depositPaid
                    ? 'bg-sky-50 text-sky-700'
                    : 'bg-[#FAF8F5] text-[#756F68]'
              }`}
            >
              {trip.balancePaid
                ? 'Soldé'
                : trip.depositPaid
                  ? 'Acompte OK'
                  : 'En attente'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                Montant devis (€)
              </label>
              <input
                type="number"
                min={0}
                step="50"
                value={trip.totalAmount ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  updateTrip(trip.id, {
                    totalAmount: val === '' ? undefined : Number(val),
                  });
                }}
                placeholder="Ex : 4500"
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                updateTrip(trip.id, { depositPaid: !trip.depositPaid })
              }
              className={`mt-auto flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                trip.depositPaid
                  ? 'border-sky-200 bg-sky-50 text-sky-700'
                  : 'border-[#EAE6E0] bg-[#FAF8F5]/60 text-[#756F68] hover:text-[#231F20]'
              }`}
            >
              {trip.depositPaid ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-600" />
              ) : (
                <Circle className="h-4 w-4 shrink-0" />
              )}
              <span>Acompte encaissé</span>
            </button>

            <button
              type="button"
              onClick={() =>
                updateTrip(trip.id, {
                  balancePaid: !trip.balancePaid,
                  depositPaid: !trip.balancePaid ? true : trip.depositPaid,
                })
              }
              className={`mt-auto flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                trip.balancePaid
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-[#EAE6E0] bg-[#FAF8F5]/60 text-[#756F68] hover:text-[#231F20]'
              }`}
            >
              {trip.balancePaid ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <Circle className="h-4 w-4 shrink-0" />
              )}
              <span>Solde réglé</span>
            </button>
          </div>
        </section>

        {/* Interactive Pre-departure Checklist */}
        <section className="space-y-3 rounded-xl border border-[#EAE6E0] bg-white p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#756F68]">
              Checklist pré-départ
            </h3>
            <span className="text-xs font-medium text-[#231F20]">
              {doneChecklist}/{totalChecklist} ({progressPct}%)
            </span>
          </div>

          {/* Progress Bar */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#FAF8F5]">
            <div
              className="h-full rounded-full bg-[#FA7966] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="space-y-1.5 pt-1">
            {trip.checklist.map((item) => (
              <div
                key={item.id}
                className="group flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-[#FAF8F5]"
              >
                <button
                  type="button"
                  onClick={() => toggleTripChecklistItem(trip.id, item.id)}
                  className="flex flex-1 items-center gap-2.5 text-left"
                >
                  {item.completed ? (
                    <CheckSquare className="h-4 w-4 shrink-0 text-[#FA7966]" />
                  ) : (
                    <Square className="h-4 w-4 shrink-0 text-[#BDBDBD]" />
                  )}
                  <span
                    className={`text-sm ${
                      item.completed
                        ? 'text-[#756F68] line-through'
                        : 'text-[#231F20]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => removeTripChecklistItem(trip.id, item.id)}
                  className="rounded p-1 text-[#BDBDBD] opacity-0 transition-opacity hover:text-rose-600 group-hover:opacity-100"
                  aria-label="Supprimer l'étape"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddChecklist} className="flex gap-2 pt-1">
            <input
              type="text"
              value={newCheckItem}
              onChange={(e) => setNewCheckItem(e.target.value)}
              placeholder="Ajouter une étape (ex : Assurance validée)..."
              className="flex-1 rounded-xl border border-[#EAE6E0] px-3 py-1.5 text-xs text-[#231F20] outline-none focus:border-[#FA7966]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl border border-[#EAE6E0] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#231F20] hover:bg-[#EAE6E0]/60"
            >
              <Plus className="h-3.5 w-3.5" />
              Ajouter
            </button>
          </form>
        </section>

        {/* Collaborative Timestamped Notes */}
        <section className="space-y-3 rounded-xl border border-[#EAE6E0] bg-white p-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#756F68]" />
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#756F68]">
              Fil de notes collaboratif
            </h3>
          </div>

          <div className="space-y-2.5">
            {trip.notes.length === 0 ? (
              <p className="rounded-xl bg-[#FAF8F5] px-3 py-4 text-center text-xs text-[#756F68]">
                Aucune note pour le moment. Ajoutez un suivi ci-dessous.
              </p>
            ) : (
              trip.notes.map((note) => {
                const isA = note.author === 'A';
                return (
                  <div
                    key={note.id}
                    className="rounded-xl border border-[#EAE6E0] bg-[#FAF8F5]/50 p-3"
                  >
                    <p className="text-xs leading-relaxed text-[#231F20]">
                      <span
                        className="font-semibold"
                        style={{ color: isA ? '#1D4ED8' : '#047857' }}
                      >
                        Collab {note.author} – {formatNoteTimestamp(note.createdAt)} :
                      </span>{' '}
                      {note.content}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleAddNote} className="space-y-2 pt-1">
            <textarea
              rows={2}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder={`Ajouter une note (signée Collaborateur ${activeUser})...`}
              className="w-full resize-none rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FA7966] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#E86552]"
              >
                <Send className="h-3.5 w-3.5" />
                Publier la note
              </button>
            </div>
          </form>
        </section>

        {/* Danger Zone: Delete Trip */}
        <section className="flex items-center justify-between rounded-xl border border-rose-100 bg-rose-50/40 px-4 py-3">
          {confirmDelete ? (
            <>
              <span className="text-xs font-medium text-rose-700">
                Supprimer ce dossier voyage ?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-[#EAE6E0] bg-white px-2.5 py-1 text-xs font-medium text-[#231F20] hover:bg-[#FAF8F5]"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(false);
                    deleteTrip(trip.id);
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-medium text-white hover:bg-rose-700"
                >
                  Confirmer
                </button>
              </div>
            </>
          ) : (
            <>
              <span className="text-xs text-[#756F68]">
                Archiver / supprimer définitivement ce dossier
              </span>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Supprimer ce dossier
              </button>
            </>
          )}
        </section>
      </div>
    </Drawer>
  );
};
