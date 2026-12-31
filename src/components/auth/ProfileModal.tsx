import React, { useState } from 'react';
import { KeyRound, User, X } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ open, onClose }) => {
  const { activeProfile, updateCollaboratorProfile } = useCrm();
  const [displayName, setDisplayName] = useState(activeProfile.displayName);
  const [newPassword, setNewPassword] = useState('');
  const [saved, setSaved] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCollaboratorProfile(
      activeProfile.id,
      displayName,
      newPassword || undefined
    );
    setNewPassword('');
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-sm rounded-2xl border border-[#EAE6E0] bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4">
          <h3 className="text-base font-semibold text-[#231F20]">
            Mon compte (Associé {activeProfile.id})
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
              Nom affiché
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#756F68]" />
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl border border-[#EAE6E0] py-2 pl-9 pr-3 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#231F20]">
              Nouveau mot de passe (optionnel)
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#756F68]" />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Laisser vide pour ne pas changer"
                className="w-full rounded-xl border border-[#EAE6E0] py-2 pl-9 pr-3 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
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
              {saved ? 'Enregistré ✓' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
