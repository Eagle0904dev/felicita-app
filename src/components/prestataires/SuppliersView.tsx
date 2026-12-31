import React, { useMemo, useState } from 'react';
import { MapPin, Phone, Plus, Search } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type { SupplierCategory } from '../../types/crm';
import { NewSupplierModal } from './NewSupplierModal';

const CATEGORIES: ('Tous' | SupplierCategory)[] = [
  'Tous',
  'Hôtel',
  'Réceptif / DMC',
  'Transport / Chauffeur',
  'Guide',
  'Restaurant',
  'Autre',
];

const CATEGORY_STYLE: Record<SupplierCategory, string> = {
  Hôtel: 'bg-[#FFF1EE] text-[#C84B39]',
  'Réceptif / DMC': 'bg-[#EDF5FA] text-[#1E5B84]',
  'Transport / Chauffeur': 'bg-[#FEF6D6] text-[#9A6B00]',
  Guide: 'bg-[#EEF7F2] text-[#1F6B4E]',
  Restaurant: 'bg-[#F5F0FA] text-[#6B4699]',
  Autre: 'bg-[#F3F0EC] text-[#5C5650]',
};

export const SuppliersView: React.FC = () => {
  const { data, openSupplierDrawer } = useCrm();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'Tous' | SupplierCategory
  >('Tous');
  const [isNewOpen, setIsNewOpen] = useState(false);

  const filteredSuppliers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.suppliers.filter((s) => {
      if (selectedCategory !== 'Tous' && s.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.destination.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.contact.toLowerCase().includes(q) ||
        s.notes.toLowerCase().includes(q)
      );
    });
  }, [data.suppliers, query, selectedCategory]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#231F20]">
            Prestataires de confiance
          </h1>
          <p className="text-sm text-[#756F68]">
            Carnet d’adresses partagé — {data.suppliers.length} prestataire
            {data.suppliers.length > 1 ? 's' : ''}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsNewOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FA7966] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#E86552]"
        >
          <Plus className="h-4 w-4" />
          <span>Nouveau prestataire</span>
        </button>
      </div>

      {/* Search + Category Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#756F68]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par nom, destination, contact..."
            className="w-full rounded-xl border border-[#EAE6E0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#231F20] outline-none transition-colors placeholder:text-[#BDBDBD] focus:border-[#FA7966]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#231F20] text-white'
                    : 'border border-[#EAE6E0] bg-white text-[#756F68] hover:text-[#231F20]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Cards Grid */}
      {filteredSuppliers.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE6E0] bg-white px-6 py-12 text-center text-sm text-[#756F68]">
          {query.trim() || selectedCategory !== 'Tous'
            ? 'Aucun prestataire ne correspond à votre recherche.'
            : 'Aucun prestataire enregistré pour le moment. Cliquez sur « Nouveau prestataire » pour commencer.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSuppliers.map((supplier) => (
            <button
              key={supplier.id}
              type="button"
              onClick={() => openSupplierDrawer(supplier.id)}
              className="flex flex-col justify-between rounded-2xl border border-[#EAE6E0] bg-white p-4 text-left transition-all hover:border-[#FA7966]/45 hover:shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#231F20]">
                    {supplier.name}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${CATEGORY_STYLE[supplier.category]}`}
                  >
                    {supplier.category}
                  </span>
                </div>

                <div className="mt-2.5 space-y-1 text-xs text-[#756F68]">
                  {supplier.destination && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{supplier.destination}</span>
                    </div>
                  )}
                  {supplier.contact && (
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate text-[#231F20]">
                        {supplier.contact}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {supplier.notes && (
                <p className="mt-3 line-clamp-2 border-t border-[#EAE6E0] pt-2.5 text-xs leading-relaxed text-[#756F68]">
                  {supplier.notes}
                </p>
              )}
            </button>
          ))}
        </div>
      )}

      <NewSupplierModal
        open={isNewOpen}
        onClose={() => setIsNewOpen(false)}
      />
    </div>
  );
};
