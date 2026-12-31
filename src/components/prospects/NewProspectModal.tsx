import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type { ProspectPriority, ProspectStatus } from '../../types/crm';

interface NewProspectModalProps {
  open: boolean;
  onClose: () => void;
}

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

export const NewProspectModal: React.FC<NewProspectModalProps> = ({
  open,
  onClose,
}) => {
  const { addProspect } = useCrm();
  const [name, setName] = useState('');
  const [priority, setPriority] = useState<ProspectPriority>('Normal');
  const [status, setStatus] = useState<ProspectStatus>('Nouveau');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [destination, setDestination] = useState('');
  const [period, setPeriod] = useState('');
  const [phoneCallAt, setPhoneCallAt] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addProspect({
      name: name.trim(),
      priority,
      status,
      email: email.trim(),
      phone: phone.trim(),
      destination: destination.trim(),
      period: period.trim(),
      phoneCallAt: phoneCallAt.trim(),
      adNotes: '',
    });
    setName('');
    setEmail('');
    setPhone('');
    setDestination('');
    setPeriod('');
    setPhoneCallAt('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#EAE6E0] bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4">
          <h3 className="text-base font-semibold text-[#231F20]">
            Nouveau prospect
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#756F68] hover:bg-[#FAF8F5] hover:text-[#231F20]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#231F20]">
              NOM / Prénom
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex : Camille Dupont"
              className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                Priorité
              </label>
              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as ProspectPriority)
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
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                État
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProspectStatus)}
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                Adresse mail
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@exemple.fr"
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                Numéro de téléphone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="06 00 00 00 00"
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                Destination
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Ex : Égypte, Italie..."
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#231F20]">
                Période
              </label>
              <input
                type="text"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="Ex : juin 2027"
                className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#231F20]">
              RDV téléphonique
            </label>
            <input
              type="datetime-local"
              value={phoneCallAt}
              onChange={(e) => setPhoneCallAt(e.target.value)}
              className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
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
              Ajouter
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
