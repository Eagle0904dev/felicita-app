import React, { useState } from 'react';
import {
  Briefcase,
  CalendarDays,
  Euro,
  Kanban,
  LogOut,
  Settings2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type { CollaboratorFilter, NavTab } from '../../types/crm';
import { ProfileModal } from '../auth/ProfileModal';
import { UpdatePill } from '../ui/UpdatePill';

const TABS: { id: NavTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'planning', label: 'Planning & Tâches', icon: CalendarDays },
  { id: 'prospects', label: 'Prospects', icon: UserPlus },
  { id: 'dossiers', label: 'Dossiers Voyages', icon: Kanban },
  { id: 'clients', label: 'Fichier Client', icon: Users },
  { id: 'prestataires', label: 'Prestataires', icon: Briefcase },
  { id: 'finances', label: 'Finances', icon: Euro },
];

const FILTERS: { id: CollaboratorFilter; label: string }[] = [
  { id: 'ALL', label: 'Tous' },
  { id: 'ME', label: 'Moi' },
  { id: 'PARTNER', label: 'Mon associé' },
];

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    activeUser,
    activeProfile,
    logout,
    collaboratorFilter,
    setCollaboratorFilter,
    syncStatus,
    syncError,
    retrySync,
  } = useCrm();

  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const showFilter = activeTab === 'planning' || activeTab === 'dossiers';

  return (
    <header className="sticky top-0 z-30 border-b border-[#EAE6E0] bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand + Main Tabs */}
        <div className="flex items-center gap-6 sm:gap-8">
          <div className="flex items-center">
            <img
              src="./logo-felicita.png"
              alt="Felicità Travel Planner"
              className="h-10 w-auto object-contain"
            />
          </div>

          <nav className="flex items-center gap-1" aria-label="Navigation principale">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#FAF8F5] text-[#231F20]'
                      : 'text-[#756F68] hover:bg-[#FAF8F5]/60 hover:text-[#231F20]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${isActive ? 'text-[#FA7966]' : 'text-[#756F68]'}`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Update Pill, Sync Status & Collaborator Profile */}
        <div className="flex items-center gap-3">
          <UpdatePill />
          <button
            type="button"
            onClick={retrySync}
            className="hidden items-center gap-1.5 rounded-full border border-[#EAE6E0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#756F68] transition-colors hover:bg-[#FAF8F5] sm:inline-flex"
            title={syncError || 'État de synchronisation avec Supabase (cliquer pour rafraîchir)'}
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
            <span>
              {syncStatus === 'synced'
                ? 'Synchronisé'
                : syncStatus === 'syncing'
                  ? 'Synchro...'
                  : 'Hors ligne'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsProfileOpen(true)}
            title="Modifier mon nom ou mon mot de passe"
            className="inline-flex items-center gap-2 rounded-full border border-[#EAE6E0] bg-white px-3 py-1.5 text-xs font-medium transition-colors hover:bg-[#FAF8F5]"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: activeUser === 'A' ? '#1D4ED8' : '#047857',
              }}
            />
            <span
              style={{
                color: activeUser === 'A' ? '#1D4ED8' : '#047857',
              }}
            >
              {activeProfile.displayName}
            </span>
            <Settings2 className="h-3.5 w-3.5 text-[#756F68]" />
          </button>

          <button
            type="button"
            onClick={logout}
            title="Se déconnecter"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE6E0] bg-white px-3 py-1.5 text-xs font-medium text-[#756F68] transition-colors hover:bg-[#FAF8F5] hover:text-[#231F20]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </div>
      </div>

      {/* Contextual Quick Filter Bar (Planning & Dossiers) */}
      {showFilter && (
        <div className="border-t border-[#EAE6E0] bg-[#FAF8F5]/60">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-2 sm:px-6">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#756F68]">Afficher :</span>
              <div className="inline-flex rounded-lg border border-[#EAE6E0] bg-white p-0.5">
                {FILTERS.map((f) => {
                  const active = collaboratorFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setCollaboratorFilter(f.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#231F20] text-white'
                          : 'text-[#756F68] hover:text-[#231F20]'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="hidden text-xs text-[#756F68] sm:block">
              Vos notes et actions sont automatiquement signées{' '}
              <span className="font-medium text-[#231F20]">
                {activeProfile.displayName}
              </span>
            </p>
          </div>
        </div>
      )}

      <ProfileModal
        open={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
    </header>
  );
};
