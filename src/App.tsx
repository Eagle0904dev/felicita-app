import React from 'react';
import { LoginPortal } from './components/auth/LoginPortal';
import { ClientDrawer } from './components/clients/ClientDrawer';
import { ClientsView } from './components/clients/ClientsView';
import { KanbanView } from './components/dossiers/KanbanView';
import { TripDrawer } from './components/dossiers/TripDrawer';
import { FinancesView } from './components/finances/FinancesView';
import { Navbar } from './components/layout/Navbar';
import { PlanningView } from './components/planning/PlanningView';
import { SupplierDrawer } from './components/prestataires/SupplierDrawer';
import { SuppliersView } from './components/prestataires/SuppliersView';
import { ProspectDrawer } from './components/prospects/ProspectDrawer';
import { ProspectsView } from './components/prospects/ProspectsView';
import { CrmProvider, useCrm } from './context/CrmContext';

const CrmShell: React.FC = () => {
  const { activeTab, isAuthenticated, authLoading } = useCrm();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5]">
        <img
          src="./logo-felicita.png"
          alt="Felicità Travel Planner"
          className="h-20 w-auto animate-pulse object-contain"
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPortal />;
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#231F20]">
      <Navbar />
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {activeTab === 'planning' && <PlanningView />}
        {activeTab === 'prospects' && <ProspectsView />}
        {activeTab === 'dossiers' && <KanbanView />}
        {activeTab === 'clients' && <ClientsView />}
        {activeTab === 'prestataires' && <SuppliersView />}
        {activeTab === 'finances' && <FinancesView />}
      </main>

      {/* Global Slide-over Drawers */}
      <TripDrawer />
      <ClientDrawer />
      <SupplierDrawer />
      <ProspectDrawer />
    </div>
  );
};

export function App() {
  return (
    <CrmProvider>
      <CrmShell />
    </CrmProvider>
  );
}

export default App;
