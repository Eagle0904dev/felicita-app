import React, { useMemo, useState } from 'react';
import { ExternalLink, Mail, Phone, Plus, Search } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { CompositionBadge } from '../ui/Badge';
import { NewClientModal } from './NewClientModal';

export const ClientsView: React.FC = () => {
  const { data, openClientDrawer } = useCrm();
  const [query, setQuery] = useState('');
  const [isNewClientOpen, setIsNewClientOpen] = useState(false);

  const filteredClients = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data.clients;

    return data.clients.filter((client) => {
      if (
        client.name.toLowerCase().includes(q) ||
        client.email.toLowerCase().includes(q)
      ) {
        return true;
      }
      const clientTrips = data.trips.filter((t) => t.clientId === client.id);
      return clientTrips.some((t) => t.destination.toLowerCase().includes(q));
    });
  }, [data.clients, data.trips, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#231F20]">
            Fichier Client
          </h1>
          <p className="text-sm text-[#756F68]">
            Base commune partagée — {data.clients.length} client
            {data.clients.length > 1 ? 's' : ''} enregistré
            {data.clients.length > 1 ? 's' : ''}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsNewClientOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FA7966] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#E86552]"
        >
          <Plus className="h-4 w-4" />
          <span>Nouveau client</span>
        </button>
      </div>

      {/* Instant Search Bar */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#756F68]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher par nom, email ou destination..."
          className="w-full rounded-xl border border-[#EAE6E0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#231F20] outline-none transition-colors placeholder:text-[#BDBDBD] focus:border-[#FA7966]"
        />
      </div>

      {/* Clean Table */}
      <div className="overflow-hidden rounded-2xl border border-[#EAE6E0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#EAE6E0] bg-[#FAF8F5]/60 text-xs font-medium uppercase tracking-wide text-[#756F68]">
                <th className="px-5 py-3.5">Client</th>
                <th className="px-5 py-3.5">Coordonnées</th>
                <th className="px-5 py-3.5">Composition</th>
                <th className="px-5 py-3.5">Dossiers voyages</th>
                <th className="px-5 py-3.5 text-right">Drive</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE6E0]">
              {filteredClients.map((client) => {
                const clientTrips = data.trips.filter(
                  (t) => t.clientId === client.id
                );
                return (
                  <tr
                    key={client.id}
                    onClick={() => openClientDrawer(client.id)}
                    className="cursor-pointer transition-colors hover:bg-[#FAF8F5]/70"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-[#231F20]">
                        {client.name}
                      </p>
                      {client.preferences && (
                        <p className="mt-0.5 max-w-xs truncate text-xs text-[#756F68]">
                          {client.preferences}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-1 text-xs text-[#756F68]">
                        <div className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5" />
                          <span>{client.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5" />
                          <span>{client.phone}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <CompositionBadge composition={client.composition} />
                    </td>
                    <td className="px-5 py-4">
                      {clientTrips.length === 0 ? (
                        <span className="text-xs text-[#BDBDBD]">Aucun dossier</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {clientTrips.map((trip) => (
                            <span
                              key={trip.id}
                              className="inline-block rounded-lg bg-[#FAF8F5] px-2 py-1 text-xs font-medium text-[#231F20]"
                            >
                              {trip.destination.split('—')[0].trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td
                      className="px-5 py-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {client.driveUrl ? (
                        <a
                          href={client.driveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#EAE6E0] px-2.5 py-1.5 text-xs font-medium text-[#FA7966] transition-colors hover:bg-[#FFF1EE]"
                        >
                          <span>Drive</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-[#BDBDBD]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredClients.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-sm text-[#756F68]"
                  >
                    {query.trim()
                      ? `Aucun client ne correspond à « ${query} ».`
                      : 'Aucun client enregistré pour le moment. Cliquez sur « Nouveau client » pour commencer.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <NewClientModal
        open={isNewClientOpen}
        onClose={() => setIsNewClientOpen(false)}
      />
    </div>
  );
};
