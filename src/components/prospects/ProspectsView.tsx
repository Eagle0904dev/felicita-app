import React, { useMemo, useState } from 'react';
import { Mail, Phone, Plus, Search } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type { ProspectPriority, ProspectStatus } from '../../types/crm';
import { NewProspectModal } from './NewProspectModal';

const PRIORITIES: ('Toutes' | ProspectPriority)[] = [
  'Toutes',
  'Urgent',
  'Normal',
  'Large',
];

const STATUSES: ('Tous' | ProspectStatus)[] = [
  'Tous',
  'Nouveau',
  'Estimation budgétaire envoyée',
  'Relance M Bienvenue',
  'Relance 2 - EB (J7)',
  'Payé',
  'Projet en pause',
  'Projet annulé',
  'Refusé',
];

const PRIORITY_STYLE: Record<ProspectPriority, string> = {
  Urgent: 'bg-rose-50 text-rose-700',
  Normal: 'bg-[#EDF5FA] text-[#1E5B84]',
  Large: 'bg-[#EEF7F2] text-[#1F6B4E]',
};

const STATUS_STYLE: Record<ProspectStatus, string> = {
  Nouveau: 'bg-[#F3F0EC] text-[#5C5650]',
  'Estimation budgétaire envoyée': 'bg-[#EDF5FA] text-[#1E5B84]',
  'Relance M Bienvenue': 'bg-[#FEF6D6] text-[#9A6B00]',
  'Relance 2 - EB (J7)': 'bg-[#FFF1EE] text-[#C84B39]',
  Payé: 'bg-[#EEF7F2] text-[#1F6B4E]',
  'Projet en pause': 'bg-[#F3F0EC] text-[#756F68]',
  'Projet annulé': 'bg-rose-50 text-rose-700',
  Refusé: 'bg-rose-50 text-rose-700',
};

function formatPhoneCall(val: string): string {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ProspectsView: React.FC = () => {
  const { data, openProspectDrawer } = useCrm();
  const [query, setQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<
    'Toutes' | ProspectPriority
  >('Toutes');
  const [statusFilter, setStatusFilter] = useState<'Tous' | ProspectStatus>(
    'Tous'
  );
  const [isNewOpen, setIsNewOpen] = useState(false);

  const filteredProspects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.prospects.filter((p) => {
      if (priorityFilter !== 'Toutes' && p.priority !== priorityFilter) {
        return false;
      }
      if (statusFilter !== 'Tous' && p.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.destination.toLowerCase().includes(q) ||
        p.adNotes.toLowerCase().includes(q)
      );
    });
  }, [data.prospects, query, priorityFilter, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#231F20]">
            Prospects
          </h1>
          <p className="text-sm text-[#756F68]">
            Suivi des demandes entrantes — {data.prospects.length} prospect
            {data.prospects.length > 1 ? 's' : ''}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsNewOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FA7966] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#E86552]"
        >
          <Plus className="h-4 w-4" />
          <span>Nouveau prospect</span>
        </button>
      </div>

      {/* Search + Priority + Status filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#756F68]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par nom, email, destination..."
            className="w-full rounded-xl border border-[#EAE6E0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#231F20] outline-none transition-colors placeholder:text-[#BDBDBD] focus:border-[#FA7966]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            {PRIORITIES.map((prio) => {
              const active = priorityFilter === prio;
              return (
                <button
                  key={prio}
                  type="button"
                  onClick={() => setPriorityFilter(prio)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#231F20] text-white'
                      : 'border border-[#EAE6E0] bg-white text-[#756F68] hover:text-[#231F20]'
                  }`}
                >
                  {prio}
                </button>
              );
            })}
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'Tous' | ProspectStatus)
            }
            className="rounded-xl border border-[#EAE6E0] bg-white px-3 py-1.5 text-xs font-medium text-[#231F20] outline-none focus:border-[#FA7966]"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === 'Tous' ? 'Tous les états' : s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Clean Table */}
      <div className="overflow-hidden rounded-2xl border border-[#EAE6E0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#EAE6E0] bg-[#FAF8F5]/60 text-xs font-medium uppercase tracking-wide text-[#756F68]">
                <th className="px-4 py-3.5">NOM / Prénom</th>
                <th className="px-4 py-3.5">Priorité</th>
                <th className="px-4 py-3.5">État</th>
                <th className="px-4 py-3.5">Destination & Période</th>
                <th className="px-4 py-3.5">Coordonnées</th>
                <th className="px-4 py-3.5">RDV téléphonique</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE6E0]">
              {filteredProspects.map((prospect) => (
                <tr
                  key={prospect.id}
                  onClick={() => openProspectDrawer(prospect.id)}
                  className="cursor-pointer transition-colors hover:bg-[#FAF8F5]/70"
                >
                  <td className="px-4 py-3.5 text-sm font-semibold text-[#231F20]">
                    {prospect.name}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${PRIORITY_STYLE[prospect.priority]}`}
                    >
                      {prospect.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[prospect.status]}`}
                    >
                      {prospect.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-medium text-[#231F20]">
                      {prospect.destination || '—'}
                    </p>
                    {prospect.period && (
                      <p className="text-[11px] text-[#756F68]">
                        {prospect.period}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="space-y-0.5 text-xs text-[#756F68]">
                      {prospect.email && (
                        <div className="flex items-center gap-1.5">
                          <Mail className="h-3 w-3 shrink-0" />
                          <span className="max-w-[170px] truncate">
                            {prospect.email}
                          </span>
                        </div>
                      )}
                      {prospect.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-3 w-3 shrink-0" />
                          <span>{prospect.phone}</span>
                        </div>
                      )}
                      {!prospect.email && !prospect.phone && <span>—</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#756F68]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{formatPhoneCall(prospect.phoneCallAt)}</span>
                      {prospect.discovery &&
                        Object.values(prospect.discovery).some(
                          (v) => typeof v === 'string' && v.trim().length > 0
                        ) && (
                          <span className="rounded-full bg-[#EEF7F2] px-2 py-0.5 text-[10px] font-medium text-[#1F6B4E]">
                            Appel ✓
                          </span>
                        )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredProspects.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-[#756F68]"
                  >
                    {query.trim() ||
                    priorityFilter !== 'Toutes' ||
                    statusFilter !== 'Tous'
                      ? 'Aucun prospect ne correspond à ces filtres.'
                      : 'Aucun prospect enregistré pour le moment. Cliquez sur « Nouveau prospect » pour commencer.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <NewProspectModal
        open={isNewOpen}
        onClose={() => setIsNewOpen(false)}
      />
    </div>
  );
};
