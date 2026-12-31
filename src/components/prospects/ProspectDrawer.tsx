import React, { useState } from 'react';
import { PhoneCall, Trash2, UserCheck } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type {
  DiscoveryCall,
  ProspectPriority,
  ProspectStatus,
} from '../../types/crm';
import { Drawer } from '../ui/Drawer';

const PRIORITIES: ProspectPriority[] = ['Urgent', 'Normal', 'Large'];

const STATUSES: ProspectStatus[] = [
  'Nouveau',
  'Estimation budgétaire envoyée',
  'Relance M Bienvenue',
  'Relance 2 - EB (J7)',
  'Payé',
  'Projet en pause',
  'Projet annulé',
  'Refusé',
];

export const ProspectDrawer: React.FC = () => {
  const {
    data,
    selectedProspectId,
    closeProspectDrawer,
    updateProspect,
    deleteProspect,
    convertProspectToClient,
  } = useCrm();

  const [confirmDelete, setConfirmDelete] = useState(false);

  const prospect = selectedProspectId
    ? data.prospects.find((p) => p.id === selectedProspectId)
    : undefined;

  if (!prospect) return null;

  const discovery = prospect.discovery ?? {};
  const updateDiscovery = (field: keyof DiscoveryCall, value: string) => {
    updateProspect(prospect.id, {
      discovery: { ...discovery, [field]: value },
    });
  };

  return (
    <Drawer
      open={Boolean(prospect)}
      onClose={closeProspectDrawer}
      title={prospect.name}
      subtitle={
        [prospect.destination, prospect.period].filter(Boolean).join(' • ') ||
        'Fiche prospect'
      }
      widthClass="max-w-xl"
    >
      <div className="space-y-5">
        {/* Convert to Client CTA */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#EAE6E0] bg-[#FAF8F5]/80 px-4 py-3">
          <span className="text-xs text-[#756F68]">
            Ce prospect passe client ?
          </span>
          <button
            type="button"
            onClick={() => convertProspectToClient(prospect.id)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FA7966] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#E86552]"
          >
            <UserCheck className="h-3.5 w-3.5" />
            Convertir en client
          </button>
        </div>

        <section className="space-y-4 rounded-xl border border-[#EAE6E0] bg-white p-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              NOM / Prénom
            </label>
            <input
              type="text"
              value={prospect.name}
              onChange={(e) =>
                updateProspect(prospect.id, { name: e.target.value })
              }
              className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Priorité
              </label>
              <select
                value={prospect.priority}
                onChange={(e) =>
                  updateProspect(prospect.id, {
                    priority: e.target.value as ProspectPriority,
                  })
                }
                className="w-full rounded-xl border border-[#EAE6E0] bg-white px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                État
              </label>
              <select
                value={prospect.status}
                onChange={(e) =>
                  updateProspect(prospect.id, {
                    status: e.target.value as ProspectStatus,
                  })
                }
                className="w-full rounded-xl border border-[#EAE6E0] bg-white px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Adresse mail
              </label>
              <input
                type="email"
                value={prospect.email}
                onChange={(e) =>
                  updateProspect(prospect.id, { email: e.target.value })
                }
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Numéro de téléphone
              </label>
              <input
                type="tel"
                value={prospect.phone}
                onChange={(e) =>
                  updateProspect(prospect.id, { phone: e.target.value })
                }
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Destination
              </label>
              <input
                type="text"
                value={prospect.destination}
                onChange={(e) =>
                  updateProspect(prospect.id, { destination: e.target.value })
                }
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Période
              </label>
              <input
                type="text"
                value={prospect.period}
                onChange={(e) =>
                  updateProspect(prospect.id, { period: e.target.value })
                }
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              RDV téléphonique
            </label>
            <input
              type="datetime-local"
              value={prospect.phoneCallAt}
              onChange={(e) =>
                updateProspect(prospect.id, { phoneCallAt: e.target.value })
              }
              className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </div>
        </section>

        {/* Fiche Appel Découverte (commune à tous les voyages) */}
        <section className="space-y-4 rounded-xl border border-[#EAE6E0] bg-white p-4">
          <div className="flex items-center gap-2">
            <PhoneCall className="h-4 w-4 text-[#FA7966]" />
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#756F68]">
              Appel découverte
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                Dates
              </label>
              <input
                type="text"
                value={discovery.dates ?? ''}
                onChange={(e) => updateDiscovery('dates', e.target.value)}
                placeholder="Ex : 10 au 20 juin 2027"
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                Durée
              </label>
              <input
                type="text"
                value={discovery.duration ?? ''}
                onChange={(e) => updateDiscovery('duration', e.target.value)}
                placeholder="Ex : 10 jours / 9 nuits"
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                Nb voyageurs
              </label>
              <input
                type="text"
                value={discovery.travelers ?? ''}
                onChange={(e) => updateDiscovery('travelers', e.target.value)}
                placeholder="Ex : 2 adultes, 2 enfants"
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                Aéroport départ
              </label>
              <input
                type="text"
                value={discovery.airport ?? ''}
                onChange={(e) => updateDiscovery('airport', e.target.value)}
                placeholder="Ex : Paris CDG, Lyon..."
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#231F20]">
              Envies / Rêves
            </label>
            <textarea
              rows={2}
              value={discovery.wishes ?? ''}
              onChange={(e) => updateDiscovery('wishes', e.target.value)}
              placeholder="Incontournables, expériences rêvées..."
              className="w-full resize-none rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#231F20]">
              À éviter
            </label>
            <textarea
              rows={2}
              value={discovery.avoid ?? ''}
              onChange={(e) => updateDiscovery('avoid', e.target.value)}
              placeholder="Contraintes, allergies, visites à éviter..."
              className="w-full resize-none rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                Rythme
              </label>
              <input
                type="text"
                value={discovery.pace ?? ''}
                onChange={(e) => updateDiscovery('pace', e.target.value)}
                placeholder="Ex : Tranquille, équilibré, sportif..."
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                Logements
              </label>
              <input
                type="text"
                value={discovery.accommodations ?? ''}
                onChange={(e) =>
                  updateDiscovery('accommodations', e.target.value)
                }
                placeholder="Ex : Charme 4*, boutique-hôtel..."
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#231F20]">
              Infos supp
            </label>
            <textarea
              rows={2}
              value={discovery.extra ?? ''}
              onChange={(e) => updateDiscovery('extra', e.target.value)}
              placeholder="Budget indicatif, remarques diverses..."
              className="w-full resize-none rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </div>
        </section>

        <section className="flex items-center justify-between gap-2 rounded-xl border border-rose-100 bg-rose-50/40 px-4 py-3">
          {confirmDelete ? (
            <>
              <span className="text-xs font-medium text-rose-700">
                Supprimer ce prospect ?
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
                    deleteProspect(prospect.id);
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
                Supprimer cette fiche prospect
              </span>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Supprimer
              </button>
            </>
          )}
        </section>
      </div>
    </Drawer>
  );
};
