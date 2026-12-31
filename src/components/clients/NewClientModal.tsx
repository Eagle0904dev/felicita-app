import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type { ClientComposition } from '../../types/crm';

interface NewClientModalProps {
  open: boolean;
  onClose: () => void;
}

const COMPOSITIONS: ClientComposition[] = ['Couple', 'Famille', 'Solo', 'Amis'];

export const NewClientModal: React.FC<NewClientModalProps> = ({
  open,
  onClose,
}) => {
  const { addClient, openClientDrawer } = useCrm();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [composition, setComposition] = useState<ClientComposition>('Couple');
  const [preferences, setPreferences] = useState('');
  const [driveUrl, setDriveUrl] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const created = addClient({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      composition,
      preferences: preferences.trim(),
      driveUrl: driveUrl.trim(),
    });
    setName('');
    setEmail('');
    setPhone('');
    setPreferences('');
    setDriveUrl('');
    onClose();
    openClientDrawer(created.id);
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
            Nouveau client
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#756F68] hover:bg-[#FAF8F5] hover:text-[#231F20]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              Nom / Intitulé du client
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex : Camille & Lucas Petit"
              className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Email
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
              <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
                Téléphone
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

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              Composition habituelle
            </label>
            <select
              value={composition}
              onChange={(e) =>
                setComposition(e.target.value as ClientComposition)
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

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              Lien dossier Drive
            </label>
            <input
              type="url"
              value={driveUrl}
              onChange={(e) => setDriveUrl(e.target.value)}
              placeholder="https://drive.google.com/..."
              className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              Préférences & Notes
            </label>
            <textarea
              rows={3}
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
              placeholder="Budget moyen, style de voyage, allergies..."
              className="w-full resize-none rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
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
              Ajouter le client
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
