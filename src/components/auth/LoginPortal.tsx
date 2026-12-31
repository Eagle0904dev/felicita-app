import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type { CollaboratorId } from '../../types/crm';
import { UpdatePill } from '../ui/UpdatePill';

export const LoginPortal: React.FC = () => {
  const { collaborators, login, syncStatus, syncError, retrySync } = useCrm();
  const [selectedId, setSelectedId] = useState<CollaboratorId>('A');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const ok = login(selectedId, password);
    if (!ok) {
      setError('Mot de passe incorrect. Veuillez réessayer.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#EAE6E0] bg-white p-8 shadow-sm">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <img
            src="./logo-felicita.png"
            alt="Felicità Travel Planner"
            className="h-24 w-auto object-contain"
          />
          <p className="mt-2 text-sm text-[#756F68]">
            Portail de connexion des associés
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          {/* Associate Selector */}
          <div>
            <label className="mb-2 block text-xs font-medium text-[#231F20]">
              Choisissez votre compte
            </label>
            <div className="grid grid-cols-2 gap-3">
              {collaborators.map((collab) => {
                const isSelected = selectedId === collab.id;
                const isA = collab.id === 'A';
                return (
                  <button
                    key={collab.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(collab.id);
                      setError('');
                    }}
                    className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? isA
                          ? 'border-[#1D4ED8] bg-[#EBF5FF]/70 ring-1 ring-[#1D4ED8]/20'
                          : 'border-[#047857] bg-[#ECFDF5]/70 ring-1 ring-[#047857]/20'
                        : 'border-[#EAE6E0] bg-white hover:bg-[#FAF8F5]/60'
                    }`}
                  >
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: isA ? '#EBF5FF' : '#ECFDF5',
                        color: isA ? '#1D4ED8' : '#047857',
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: isA ? '#1D4ED8' : '#047857',
                        }}
                      />
                      Associé {collab.id}
                    </span>
                    <span className="mt-2 truncate text-sm font-semibold text-[#231F20]">
                      {collab.displayName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-medium text-[#231F20]"
            >
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#756F68]" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Entrez votre mot de passe"
                className="w-full rounded-xl border border-[#EAE6E0] bg-white py-2.5 pl-10 pr-10 text-sm text-[#231F20] outline-none transition-colors focus:border-[#FA7966]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#756F68] hover:text-[#231F20]"
                aria-label="Afficher ou masquer le mot de passe"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {error && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#FA7966] py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#E86552]"
          >
            Se connecter
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE6E0] pt-4 text-[11px] text-[#756F68]">
          <span>Par défaut : atelierA / atelierB</span>
          <div className="flex items-center gap-2">
            <UpdatePill />
            <button
            type="button"
            onClick={retrySync}
            title={syncError || 'Cliquez pour rafraîchir la connexion'}
            className="inline-flex items-center gap-1.5 hover:text-[#231F20]"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                syncStatus === 'synced'
                  ? 'bg-emerald-500'
                  : syncStatus === 'syncing'
                    ? 'animate-pulse bg-amber-400'
                    : 'bg-rose-500'
              }`}
            />
            {syncStatus === 'synced'
              ? 'Base connectée'
              : syncStatus === 'syncing'
                ? 'Connexion...'
                : 'Hors ligne (réessayer)'}
          </button>
          </div>
        </div>
      </div>
    </div>
  );
};
