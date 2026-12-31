import React, { useState } from 'react';
import { MapPin, Phone, Trash2 } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type { SupplierCategory } from '../../types/crm';
import { Drawer } from '../ui/Drawer';

const CATEGORIES: SupplierCategory[] = [
  'Hôtel',
  'Réceptif / DMC',
  'Transport / Chauffeur',
  'Guide',
  'Restaurant',
  'Autre',
];

export const SupplierDrawer: React.FC = () => {
  const {
    data,
    selectedSupplierId,
    closeSupplierDrawer,
    updateSupplier,
    deleteSupplier,
  } = useCrm();

  const [confirmDelete, setConfirmDelete] = useState(false);

  const supplier = selectedSupplierId
    ? data.suppliers.find((s) => s.id === selectedSupplierId)
    : undefined;

  if (!supplier) return null;

  return (
    <Drawer
      open={Boolean(supplier)}
      onClose={closeSupplierDrawer}
      title={supplier.name}
      subtitle={
        [supplier.category, supplier.destination].filter(Boolean).join(' • ') ||
        'Prestataire de confiance'
      }
      widthClass="max-w-lg"
    >
      <div className="space-y-5">
        <section className="space-y-4 rounded-xl border border-[#EAE6E0] bg-white p-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              Nom du prestataire
            </label>
            <input
              type="text"
              value={supplier.name}
              onChange={(e) =>
                updateSupplier(supplier.id, { name: e.target.value })
              }
              className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Catégorie
              </label>
              <select
                value={supplier.category}
                onChange={(e) =>
                  updateSupplier(supplier.id, {
                    category: e.target.value as SupplierCategory,
                  })
                }
                className="w-full rounded-xl border border-[#EAE6E0] bg-white px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Destination
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#756F68]" />
                <input
                  type="text"
                  value={supplier.destination}
                  onChange={(e) =>
                    updateSupplier(supplier.id, { destination: e.target.value })
                  }
                  placeholder="Pays / Ville..."
                  className="w-full rounded-xl border border-[#EAE6E0] py-2 pl-9 pr-3 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              Contact rapide (Tél, WhatsApp ou Email)
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#756F68]" />
              <input
                type="text"
                value={supplier.contact}
                onChange={(e) =>
                  updateSupplier(supplier.id, { contact: e.target.value })
                }
                placeholder="+33 6... ou email@..."
                className="w-full rounded-xl border border-[#EAE6E0] py-2 pl-9 pr-3 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
          </div>
        </section>

        <section className="space-y-2 rounded-xl border border-[#EAE6E0] bg-white p-4">
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#756F68]">
            Notes & Conditions
          </label>
          <textarea
            rows={5}
            value={supplier.notes}
            onChange={(e) =>
              updateSupplier(supplier.id, { notes: e.target.value })
            }
            placeholder="Tarifs négociés, contact privilégié, retours clients..."
            className="w-full resize-none rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm leading-relaxed text-[#231F20] outline-none focus:border-[#FA7966]"
          />
        </section>

        <section className="flex items-center justify-between gap-2 rounded-xl border border-rose-100 bg-rose-50/40 px-4 py-3">
          {confirmDelete ? (
            <>
              <span className="text-xs font-medium text-rose-700">
                Supprimer ce prestataire ?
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
                    deleteSupplier(supplier.id);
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
                Retirer de la liste des prestataires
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
