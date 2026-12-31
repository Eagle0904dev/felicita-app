import React, { useState } from 'react';
import { KeyRound, User, X } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ open, onClose }) => {
  const { activeProfile, authEmail, updateCollaboratorProfile } = useCrm();
  const [displayName, setDisplayName] = useState(activeProfile.displayName);
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword && newPassword.trim().length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    const res = await updateCollaboratorProfile(
      activeProfile.id,
      displayName,
      newPassword || undefined
    );
    if (!res.ok) {
      setError(res.error || 'Impossible de mettre à jour le mot de passe.');
      return;
    }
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
          <div>
            <h3 className="text-base font-semibold text-[#231F20]">
              Mon compte (Associé {activeProfile.id})
            </h3>
            {authEmail && (
              <p className="text-xs text-[#756F68]">{authEmail}</p>
            )}
          </div>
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
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Min. 6 caractères (laisser vide sinon)"
                className="w-full rounded-xl border border-[#EAE6E0] py-2 pl-9 pr-3 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
              />
            </div>
            {error && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {error}
              </p>
            )}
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
