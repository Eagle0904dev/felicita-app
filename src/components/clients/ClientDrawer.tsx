import React, { useState } from 'react';
import {
  ArrowUpRight,
  ExternalLink,
  FolderOpen,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type { ClientComposition } from '../../types/crm';
import { formatDateRange } from '../../utils/dates';
import { NewTripModal } from '../dossiers/NewTripModal';
import {
  CollaboratorBadge,
  CompositionBadge,
  StatusBadge,
} from '../ui/Badge';
import { Drawer } from '../ui/Drawer';

const COMPOSITIONS: ClientComposition[] = ['Couple', 'Famille', 'Solo', 'Amis'];

export const ClientDrawer: React.FC = () => {
  const {
    data,
    selectedClientId,
    closeClientDrawer,
    updateClient,
    deleteClient,
    openTripDrawer,
  } = useCrm();

  const [isNewTripOpen, setIsNewTripOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const client = selectedClientId
    ? data.clients.find((c) => c.id === selectedClientId)
    : undefined;

  if (!client) return null;

  const clientTrips = data.trips.filter((t) => t.clientId === client.id);

  return (
    <>
      <Drawer
        open={Boolean(client)}
        onClose={closeClientDrawer}
        title={client.name}
        subtitle={`${client.email} • ${client.phone}`}
        widthClass="max-w-xl"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between rounded-xl border border-[#EAE6E0] bg-[#FAF8F5]/60 px-4 py-3">
            <CompositionBadge composition={client.composition} />
            {client.driveUrl && (
              <a
                href={client.driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-[#FA7966] shadow-2xs ring-1 ring-[#EAE6E0] transition-colors hover:bg-[#FFF1EE]"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>Ouvrir le dossier Drive</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          {/* Coordonnées & Composition */}
          <section className="space-y-4 rounded-xl border border-[#EAE6E0] bg-white p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#756F68]">
              Coordonnées & Profil
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                  Nom complet
                </label>
                <input
                  type="text"
                  value={client.name}
                  onChange={(e) =>
                    updateClient(client.id, { name: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                  Composition habituelle
                </label>
                <select
                  value={client.composition}
                  onChange={(e) =>
                    updateClient(client.id, {
                      composition: e.target.value as ClientComposition,
                    })
                  }
                  className="w-full rounded-xl border border-[#EAE6E0] bg-white px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                >
                  {COMPOSITIONS.map((comp) => (
                    <option key={comp} value={comp}>
                      {comp}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                  Email
                </label>
                <input
                  type="email"
                  value={client.email}
                  onChange={(e) =>
                    updateClient(client.id, { email: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={client.phone}
                  onChange={(e) =>
                    updateClient(client.id, { phone: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Lien dossier Drive
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={client.driveUrl}
                  onChange={(e) =>
                    updateClient(client.id, { driveUrl: e.target.value })
                  }
                  placeholder="https://drive.google.com/..."
                  className="flex-1 rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                />
                {client.driveUrl && (
                  <a
                    href={client.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl border border-[#EAE6E0] px-3 text-[#FA7966] hover:bg-[#FFF1EE]"
                    title="Ouvrir dans un nouvel onglet"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </section>

          {/* Préférences & Notes */}
          <section className="space-y-2 rounded-xl border border-[#EAE6E0] bg-white p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#756F68]">
              Préférences & Notes
            </h3>
            <textarea
              rows={4}
              value={client.preferences}
              onChange={(e) =>
                updateClient(client.id, { preferences: e.target.value })
              }
              placeholder="Budget moyen, allergies, style de voyage, compagnies préférées..."
              className="w-full resize-none rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm leading-relaxed text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </section>

          {/* Dossiers Voyages liés */}
          <section className="space-y-3 rounded-xl border border-[#EAE6E0] bg-white p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#756F68]">
                Dossiers Voyages ({clientTrips.length})
              </h3>
              <button
                type="button"
                onClick={() => setIsNewTripOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#FA7966] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#E86552]"
              >
                <Plus className="h-3.5 w-3.5" />
                Créer un dossier pour ce client
              </button>
            </div>

            {clientTrips.length === 0 ? (
              <p className="rounded-xl bg-[#FAF8F5] px-3 py-4 text-center text-xs text-[#756F68]">
                Aucun dossier voyage lié pour l’instant.
              </p>
            ) : (
              <div className="space-y-2">
                {clientTrips.map((trip) => (
                  <button
                    key={trip.id}
                    type="button"
                    onClick={() => openTripDrawer(trip.id)}
                    className="flex w-full items-center justify-between rounded-xl border border-[#EAE6E0] bg-white p-3 text-left transition-all hover:border-[#FA7966]/40 hover:shadow-2xs"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-sm font-semibold text-[#231F20]">
                        {trip.destination}
                      </p>
                      <p className="mt-0.5 text-xs text-[#756F68]">
                        {formatDateRange(trip.startDate, trip.endDate)}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <StatusBadge status={trip.status} />
                        <CollaboratorBadge assignee={trip.assignee} compact />
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#756F68]" />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Danger Zone: Delete Client */}
          <section className="flex items-center justify-between gap-2 rounded-xl border border-rose-100 bg-rose-50/40 px-4 py-3">
            {confirmDelete ? (
              <>
                <span className="text-xs font-medium text-rose-700">
                  Supprimer ce client{clientTrips.length > 0 ? ` et ses ${clientTrips.length} dossier(s)` : ''} ?
                </span>
                <div className="flex shrink-0 items-center gap-2">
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
                      deleteClient(client.id);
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
                  Supprimer cette fiche client
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Supprimer ce client
                </button>
              </>
            )}
          </section>
        </div>
      </Drawer>

      <NewTripModal
        open={isNewTripOpen}
        onClose={() => setIsNewTripOpen(false)}
        preselectedClientId={client.id}
      />
    </>
  );
};
