import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { crmRepository } from '../services/storage';
import {
  DEFAULT_COLLABORATORS,
  deleteAppointmentRemote,
  deleteClientRemote,
  deleteExpenseRemote,
  deleteProspectRemote,
  deleteRevenueRemote,
  deleteSupplierRemote,
  deleteTaskRemote,
  deleteTripRemote,
  fetchAllCrmData,
  fetchCollaboratorsRemote,
  signInRemote,
  signOutRemote,
  subscribeToCrmRealtime,
  supabase,
  updatePasswordRemote,
  upsertAppointmentRemote,
  upsertClientRemote,
  upsertCollaboratorRemote,
  upsertExpenseRemote,
  upsertFinanceSettingsRemote,
  upsertProspectRemote,
  upsertRevenueRemote,
  upsertSupplierRemote,
  upsertTaskRemote,
  upsertTripRemote,
} from '../services/supabase';
import type {
  Appointment,
  Assignee,
  Client,
  CollaboratorFilter,
  CollaboratorId,
  CollaboratorProfile,
  CrmStoreData,
  Expense,
  FinanceSettings,
  NavTab,
  Prospect,
  Revenue,
  Supplier,
  Task,
  Trip,
  TripStatus,
} from '../types/crm';

export type SyncStatus = 'syncing' | 'synced' | 'error';

interface CrmContextValue {
  isAuthenticated: boolean;
  authLoading: boolean;
  authEmail: string | null;
  activeUser: CollaboratorId;
  activeProfile: CollaboratorProfile;
  collaborators: CollaboratorProfile[];
  login: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateCollaboratorProfile: (
    id: CollaboratorId,
    displayName: string,
    newPassword?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  setActiveUser: (user: CollaboratorId) => void;
  collaboratorFilter: CollaboratorFilter;
  setCollaboratorFilter: (filter: CollaboratorFilter) => void;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;

  data: CrmStoreData;
  syncStatus: SyncStatus;
  syncError: string | null;
  retrySync: () => void;
  matchesFilter: (assignee: Assignee) => boolean;

  // Drawer state
  selectedTripId: string | null;
  openTripDrawer: (tripId: string) => void;
  closeTripDrawer: () => void;

  selectedClientId: string | null;
  openClientDrawer: (clientId: string) => void;
  closeClientDrawer: () => void;

  selectedSupplierId: string | null;
  openSupplierDrawer: (supplierId: string) => void;
  closeSupplierDrawer: () => void;

  selectedProspectId: string | null;
  openProspectDrawer: (prospectId: string) => void;
  closeProspectDrawer: () => void;

  // Client CRUD
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => Client;
  updateClient: (clientId: string, updates: Partial<Client>) => void;
  deleteClient: (clientId: string) => void;

  // Supplier CRUD
  addSupplier: (supplier: Omit<Supplier, 'id' | 'createdAt'>) => Supplier;
  updateSupplier: (supplierId: string, updates: Partial<Supplier>) => void;
  deleteSupplier: (supplierId: string) => void;

  // Prospect CRUD
  addProspect: (prospect: Omit<Prospect, 'id' | 'createdAt'>) => Prospect;
  updateProspect: (prospectId: string, updates: Partial<Prospect>) => void;
  deleteProspect: (prospectId: string) => void;
  convertProspectToClient: (prospectId: string) => Client | null;

  // Trip CRUD
  addTrip: (
    trip: Omit<Trip, 'id' | 'createdAt' | 'checklist' | 'notes'> & {
      checklist?: Trip['checklist'];
    }
  ) => Trip;
  updateTrip: (tripId: string, updates: Partial<Trip>) => void;
  deleteTrip: (tripId: string) => void;
  moveTripStatus: (tripId: string, status: TripStatus) => void;
  toggleTripChecklistItem: (tripId: string, itemId: string) => void;
  addTripChecklistItem: (tripId: string, label: string) => void;
  removeTripChecklistItem: (tripId: string, itemId: string) => void;
  addTripNote: (tripId: string, content: string) => void;

  // Task CRUD
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => Task;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;

  // Appointment CRUD
  addAppointment: (appointment: Omit<Appointment, 'id'>) => Appointment;
  deleteAppointment: (appointmentId: string) => void;

  // Finances CRUD
  addRevenue: (revenue: Omit<Revenue, 'id' | 'createdAt'>) => Revenue;
  updateRevenue: (revenueId: string, updates: Partial<Revenue>) => void;
  deleteRevenue: (revenueId: string) => void;
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => Expense;
  deleteExpense: (expenseId: string) => void;
  updateFinanceSettings: (settings: Partial<FinanceSettings>) => void;

  resetDemoData: () => void;
}

const CrmContext = createContext<CrmContextValue | undefined>(undefined);

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const CrmProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeUser, setActiveUser] = useState<CollaboratorId>('A');
  const [collaborators, setCollaborators] = useState<CollaboratorProfile[]>(
    DEFAULT_COLLABORATORS
  );
  const [collaboratorFilter, setCollaboratorFilter] =
    useState<CollaboratorFilter>('ALL');
  const [activeTab, setActiveTab] = useState<NavTab>('planning');
  const [data, setData] = useState<CrmStoreData>(() => crmRepository.load());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('syncing');
  const [syncError, setSyncError] = useState<string | null>(null);

  const isAuthenticated = authEmail !== null;
  const activeProfile =
    collaborators.find((c) => c.id === activeUser) ?? DEFAULT_COLLABORATORS[0];

  const login = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    return signInRemote(email, password);
  };

  const logout = async () => {
    await signOutRemote();
    setAuthEmail(null);
    setSelectedTripId(null);
    setSelectedClientId(null);
    setSelectedSupplierId(null);
    setSelectedProspectId(null);
    setData(crmRepository.reset());
  };

  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(
    null
  );
  const [selectedProspectId, setSelectedProspectId] = useState<string | null>(
    null
  );

  const dataRef = useRef(data);
  dataRef.current = data;

  // Persist local cache
  useEffect(() => {
    crmRepository.save(data);
  }, [data]);

  // Listen to Supabase Auth session
  useEffect(() => {
    let mounted = true;
    void supabase.auth.getSession().then(({ data: sessionData }) => {
      if (!mounted) return;
      setAuthEmail(sessionData.session?.user?.email ?? null);
      setAuthLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setAuthEmail(session?.user?.email ?? null);
        setAuthLoading(false);
      }
    );

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const refreshFromRemote = useCallback(async () => {
    if (!authEmail) return;
    try {
      setSyncStatus('syncing');
      setSyncError(null);
      const [remoteData, remoteCollabs] = await Promise.all([
        fetchAllCrmData(),
        fetchCollaboratorsRemote(),
      ]);
      setData(remoteData);
      setCollaborators(remoteCollabs);

      // Match logged-in email to Collaborator A or B
      const normalized = authEmail.toLowerCase();
      const matched = remoteCollabs.find(
        (c) => c.email?.toLowerCase() === normalized
      );
      if (matched) {
        setActiveUser(matched.id);
      } else {
        // Auto-link first unlinked slot if not assigned yet
        const unlinked = remoteCollabs.find((c) => !c.email);
        if (unlinked) {
          setActiveUser(unlinked.id);
          void upsertCollaboratorRemote({ ...unlinked, email: authEmail });
        }
      }

      setSyncStatus('synced');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : 'Erreur de connexion';
      console.error('Erreur de synchronisation Supabase :', err);
      setSyncError(msg);
      setSyncStatus('error');
    }
  }, [authEmail]);

  // Auto-retry when offline/error
  useEffect(() => {
    if (!authEmail || syncStatus !== 'error') return;
    const timer = setInterval(() => {
      void refreshFromRemote();
    }, 8000);
    return () => clearInterval(timer);
  }, [authEmail, syncStatus, refreshFromRemote]);

  // Initial fetch + Realtime subscription (only when authenticated)
  useEffect(() => {
    if (!authEmail) return;
    void refreshFromRemote();

    let debounceTimer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = subscribeToCrmRealtime(() => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        void refreshFromRemote();
      }, 250);
    });

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      unsubscribe();
    };
  }, [authEmail, refreshFromRemote]);

  const syncRemote = useCallback((op: Promise<void>) => {
    setSyncStatus('syncing');
    op.then(() => {
      setSyncStatus('synced');
    }).catch((err) => {
      console.error('Erreur écriture Supabase :', err);
      setSyncStatus('error');
    });
  }, []);

  const matchesFilter = (assignee: Assignee): boolean => {
    if (collaboratorFilter === 'ALL') return true;
    if (collaboratorFilter === 'ME') {
      return assignee === activeUser || assignee === 'BOTH';
    }
    const partner: CollaboratorId = activeUser === 'A' ? 'B' : 'A';
    return assignee === partner || assignee === 'BOTH';
  };

  const openTripDrawer = (tripId: string) => {
    setSelectedClientId(null);
    setSelectedSupplierId(null);
    setSelectedProspectId(null);
    setSelectedTripId(tripId);
  };

  const closeTripDrawer = () => setSelectedTripId(null);

  const openClientDrawer = (clientId: string) => {
    setSelectedTripId(null);
    setSelectedSupplierId(null);
    setSelectedProspectId(null);
    setSelectedClientId(clientId);
  };

  const closeClientDrawer = () => setSelectedClientId(null);

  const openSupplierDrawer = (supplierId: string) => {
    setSelectedTripId(null);
    setSelectedClientId(null);
    setSelectedProspectId(null);
    setSelectedSupplierId(supplierId);
  };

  const closeSupplierDrawer = () => setSelectedSupplierId(null);

  const openProspectDrawer = (prospectId: string) => {
    setSelectedTripId(null);
    setSelectedClientId(null);
    setSelectedSupplierId(null);
    setSelectedProspectId(prospectId);
  };

  const closeProspectDrawer = () => setSelectedProspectId(null);

  const addSupplier: CrmContextValue['addSupplier'] = (supplierInput) => {
    const newSupplier: Supplier = {
      ...supplierInput,
      id: uid('sup'),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setData((prev) => ({
      ...prev,
      suppliers: [newSupplier, ...prev.suppliers],
    }));
    syncRemote(upsertSupplierRemote(newSupplier));
    return newSupplier;
  };

  const updateSupplier: CrmContextValue['updateSupplier'] = (
    supplierId,
    updates
  ) => {
    const existing = dataRef.current.suppliers.find((s) => s.id === supplierId);
    if (!existing) return;
    const updated: Supplier = { ...existing, ...updates };
    setData((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) => (s.id === supplierId ? updated : s)),
    }));
    syncRemote(upsertSupplierRemote(updated));
  };

  const deleteSupplier = (supplierId: string) => {
    setData((prev) => ({
      ...prev,
      suppliers: prev.suppliers.filter((s) => s.id !== supplierId),
    }));
    setSelectedSupplierId((curr) => (curr === supplierId ? null : curr));
    syncRemote(deleteSupplierRemote(supplierId));
  };

  const addProspect: CrmContextValue['addProspect'] = (prospectInput) => {
    const newProspect: Prospect = {
      ...prospectInput,
      id: uid('pro'),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setData((prev) => ({
      ...prev,
      prospects: [newProspect, ...prev.prospects],
    }));
    syncRemote(upsertProspectRemote(newProspect));
    return newProspect;
  };

  const updateProspect: CrmContextValue['updateProspect'] = (
    prospectId,
    updates
  ) => {
    const existing = dataRef.current.prospects.find((p) => p.id === prospectId);
    if (!existing) return;
    const updated: Prospect = { ...existing, ...updates };
    setData((prev) => ({
      ...prev,
      prospects: prev.prospects.map((p) => (p.id === prospectId ? updated : p)),
    }));
    syncRemote(upsertProspectRemote(updated));
  };

  const deleteProspect = (prospectId: string) => {
    setData((prev) => ({
      ...prev,
      prospects: prev.prospects.filter((p) => p.id !== prospectId),
    }));
    setSelectedProspectId((curr) => (curr === prospectId ? null : curr));
    syncRemote(deleteProspectRemote(prospectId));
  };

  const convertProspectToClient = (prospectId: string): Client | null => {
    const prospect = dataRef.current.prospects.find((p) => p.id === prospectId);
    if (!prospect) return null;
    const d = prospect.discovery;
    const notesParts = [
      prospect.destination ? `Destination : ${prospect.destination}` : '',
      prospect.period ? `Période : ${prospect.period}` : '',
      d?.dates ? `Dates : ${d.dates}` : '',
      d?.duration ? `Durée : ${d.duration}` : '',
      d?.travelers ? `Voyageurs : ${d.travelers}` : '',
      d?.airport ? `Aéroport : ${d.airport}` : '',
      d?.wishes ? `Envies / Rêves : ${d.wishes}` : '',
      d?.avoid ? `À éviter : ${d.avoid}` : '',
      d?.pace ? `Rythme : ${d.pace}` : '',
      d?.accommodations ? `Logements : ${d.accommodations}` : '',
      d?.extra ? `Infos supp : ${d.extra}` : '',
    ].filter(Boolean);

    const newClient = addClient({
      name: prospect.name,
      email: prospect.email,
      phone: prospect.phone,
      composition: 'Couple',
      preferences: notesParts.join('\n'),
      driveUrl: '',
    });
    updateProspect(prospectId, { status: 'Payé' });
    openClientDrawer(newClient.id);
    return newClient;
  };

  const addClient: CrmContextValue['addClient'] = (clientInput) => {
    const newClient: Client = {
      ...clientInput,
      id: uid('cli'),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setData((prev) => ({ ...prev, clients: [newClient, ...prev.clients] }));
    syncRemote(upsertClientRemote(newClient));
    return newClient;
  };

  const updateClient: CrmContextValue['updateClient'] = (clientId, updates) => {
    const existing = dataRef.current.clients.find((c) => c.id === clientId);
    if (!existing) return;
    const updated: Client = { ...existing, ...updates };
    setData((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === clientId ? updated : c)),
    }));
    syncRemote(upsertClientRemote(updated));
  };

  const deleteClient = (clientId: string) => {
    const removedTripIds = new Set(
      dataRef.current.trips
        .filter((t) => t.clientId === clientId)
        .map((t) => t.id)
    );
    setData((prev) => ({
      ...prev,
      clients: prev.clients.filter((c) => c.id !== clientId),
      trips: prev.trips.filter((t) => t.clientId !== clientId),
      tasks: prev.tasks.map((task) => ({
        ...task,
        clientId: task.clientId === clientId ? undefined : task.clientId,
        tripId:
          task.tripId && removedTripIds.has(task.tripId)
            ? undefined
            : task.tripId,
      })),
      appointments: prev.appointments.map((apt) => ({
        ...apt,
        clientId: apt.clientId === clientId ? undefined : apt.clientId,
        tripId:
          apt.tripId && removedTripIds.has(apt.tripId) ? undefined : apt.tripId,
      })),
    }));
    setSelectedClientId((curr) => (curr === clientId ? null : curr));
    setSelectedTripId((curr) =>
      curr && removedTripIds.has(curr) ? null : curr
    );
    syncRemote(deleteClientRemote(clientId));
  };

  const addTrip: CrmContextValue['addTrip'] = (tripInput) => {
    const defaultChecklist = tripInput.checklist ?? [
      { id: uid('chk'), label: 'Vols réservés', completed: false },
      { id: uid('chk'), label: 'Hôtels confirmés', completed: false },
      { id: uid('chk'), label: 'Transferts validés', completed: false },
      { id: uid('chk'), label: 'Carnet de voyage envoyé', completed: false },
    ];
    const newTrip: Trip = {
      ...tripInput,
      id: uid('trip'),
      checklist: defaultChecklist,
      notes: [],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setData((prev) => ({ ...prev, trips: [newTrip, ...prev.trips] }));
    syncRemote(upsertTripRemote(newTrip));
    return newTrip;
  };

  const updateTrip: CrmContextValue['updateTrip'] = (tripId, updates) => {
    const existing = dataRef.current.trips.find((t) => t.id === tripId);
    if (!existing) return;
    const updated: Trip = { ...existing, ...updates };
    setData((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === tripId ? updated : t)),
    }));
    syncRemote(upsertTripRemote(updated));
  };

  const deleteTrip = (tripId: string) => {
    setData((prev) => ({
      ...prev,
      trips: prev.trips.filter((t) => t.id !== tripId),
      tasks: prev.tasks.map((task) =>
        task.tripId === tripId ? { ...task, tripId: undefined } : task
      ),
      appointments: prev.appointments.map((apt) =>
        apt.tripId === tripId ? { ...apt, tripId: undefined } : apt
      ),
    }));
    setSelectedTripId((curr) => (curr === tripId ? null : curr));
    syncRemote(deleteTripRemote(tripId));
  };

  const moveTripStatus: CrmContextValue['moveTripStatus'] = (tripId, status) => {
    updateTrip(tripId, { status });
  };

  const toggleTripChecklistItem = (tripId: string, itemId: string) => {
    const existing = dataRef.current.trips.find((t) => t.id === tripId);
    if (!existing) return;
    const updated: Trip = {
      ...existing,
      checklist: existing.checklist.map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      ),
    };
    setData((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === tripId ? updated : t)),
    }));
    syncRemote(upsertTripRemote(updated));
  };

  const addTripChecklistItem = (tripId: string, label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const existing = dataRef.current.trips.find((t) => t.id === tripId);
    if (!existing) return;
    const updated: Trip = {
      ...existing,
      checklist: [
        ...existing.checklist,
        { id: uid('chk'), label: trimmed, completed: false },
      ],
    };
    setData((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === tripId ? updated : t)),
    }));
    syncRemote(upsertTripRemote(updated));
  };

  const removeTripChecklistItem = (tripId: string, itemId: string) => {
    const existing = dataRef.current.trips.find((t) => t.id === tripId);
    if (!existing) return;
    const updated: Trip = {
      ...existing,
      checklist: existing.checklist.filter((item) => item.id !== itemId),
    };
    setData((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === tripId ? updated : t)),
    }));
    syncRemote(upsertTripRemote(updated));
  };

  const addTripNote = (tripId: string, content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const existing = dataRef.current.trips.find((t) => t.id === tripId);
    if (!existing) return;
    const updated: Trip = {
      ...existing,
      notes: [
        ...existing.notes,
        {
          id: uid('note'),
          author: activeUser,
          content: trimmed,
          createdAt: new Date().toISOString(),
        },
      ],
    };
    setData((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === tripId ? updated : t)),
    }));
    syncRemote(upsertTripRemote(updated));
  };

  const addTask: CrmContextValue['addTask'] = (taskInput) => {
    const newTask: Task = {
      ...taskInput,
      id: uid('task'),
      completed: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setData((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    syncRemote(upsertTaskRemote(newTask));
    return newTask;
  };

  const toggleTask = (taskId: string) => {
    const existing = dataRef.current.tasks.find((t) => t.id === taskId);
    if (!existing) return;
    const updated: Task = { ...existing, completed: !existing.completed };
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? updated : t)),
    }));
    syncRemote(upsertTaskRemote(updated));
  };

  const deleteTask = (taskId: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    syncRemote(deleteTaskRemote(taskId));
  };

  const addAppointment: CrmContextValue['addAppointment'] = (aptInput) => {
    const newApt: Appointment = {
      ...aptInput,
      id: uid('apt'),
    };
    setData((prev) => ({
      ...prev,
      appointments: [...prev.appointments, newApt],
    }));
    syncRemote(upsertAppointmentRemote(newApt));
    return newApt;
  };

  const deleteAppointment = (appointmentId: string) => {
    setData((prev) => ({
      ...prev,
      appointments: prev.appointments.filter((a) => a.id !== appointmentId),
    }));
    syncRemote(deleteAppointmentRemote(appointmentId));
  };

  const addRevenue: CrmContextValue['addRevenue'] = (revInput) => {
    const newRev: Revenue = {
      ...revInput,
      id: uid('rev'),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setData((prev) => ({ ...prev, revenues: [newRev, ...prev.revenues] }));
    syncRemote(upsertRevenueRemote(newRev));
    return newRev;
  };

  const updateRevenue: CrmContextValue['updateRevenue'] = (
    revenueId,
    updates
  ) => {
    const existing = dataRef.current.revenues.find((r) => r.id === revenueId);
    if (!existing) return;
    const updated: Revenue = { ...existing, ...updates };
    setData((prev) => ({
      ...prev,
      revenues: prev.revenues.map((r) => (r.id === revenueId ? updated : r)),
    }));
    syncRemote(upsertRevenueRemote(updated));
  };

  const deleteRevenue = (revenueId: string) => {
    setData((prev) => ({
      ...prev,
      revenues: prev.revenues.filter((r) => r.id !== revenueId),
    }));
    syncRemote(deleteRevenueRemote(revenueId));
  };

  const addExpense: CrmContextValue['addExpense'] = (expInput) => {
    const newExp: Expense = {
      ...expInput,
      id: uid('exp'),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setData((prev) => ({ ...prev, expenses: [newExp, ...prev.expenses] }));
    syncRemote(upsertExpenseRemote(newExp));
    return newExp;
  };

  const deleteExpense = (expenseId: string) => {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== expenseId),
    }));
    syncRemote(deleteExpenseRemote(expenseId));
  };

  const updateFinanceSettings = (updates: Partial<FinanceSettings>) => {
    const updated: FinanceSettings = {
      ...dataRef.current.financeSettings,
      ...updates,
    };
    setData((prev) => ({ ...prev, financeSettings: updated }));
    syncRemote(upsertFinanceSettingsRemote(updated));
  };

  const updateCollaboratorProfile = async (
    id: CollaboratorId,
    displayName: string,
    newPassword?: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const existing =
      collaborators.find((c) => c.id === id) ?? DEFAULT_COLLABORATORS[0];
    const updated: CollaboratorProfile = {
      ...existing,
      displayName: displayName.trim() || existing.displayName,
      email: existing.email ?? authEmail ?? undefined,
    };
    setCollaborators((prev) => prev.map((c) => (c.id === id ? updated : c)));
    syncRemote(upsertCollaboratorRemote(updated));

    if (newPassword && newPassword.trim()) {
      return updatePasswordRemote(newPassword.trim());
    }
    return { ok: true };
  };

  const resetDemoData = () => {
    const fresh = crmRepository.reset();
    setData(fresh);
    setSelectedTripId(null);
    setSelectedClientId(null);
  };

  return (
    <CrmContext.Provider
      value={{
        isAuthenticated,
        authLoading,
        authEmail,
        activeUser,
        activeProfile,
        collaborators,
        login,
        logout,
        updateCollaboratorProfile,
        setActiveUser,
        collaboratorFilter,
        setCollaboratorFilter,
        activeTab,
        setActiveTab,
        data,
        syncStatus,
        syncError,
        retrySync: () => {
          void refreshFromRemote();
        },
        matchesFilter,
        selectedTripId,
        openTripDrawer,
        closeTripDrawer,
        selectedClientId,
        openClientDrawer,
        closeClientDrawer,
        selectedSupplierId,
        openSupplierDrawer,
        closeSupplierDrawer,
        selectedProspectId,
        openProspectDrawer,
        closeProspectDrawer,
        addClient,
        updateClient,
        deleteClient,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        addProspect,
        updateProspect,
        deleteProspect,
        convertProspectToClient,
        addTrip,
        updateTrip,
        deleteTrip,
        moveTripStatus,
        toggleTripChecklistItem,
        addTripChecklistItem,
        removeTripChecklistItem,
        addTripNote,
        addTask,
        toggleTask,
        deleteTask,
        addAppointment,
        deleteAppointment,
        addRevenue,
        updateRevenue,
        deleteRevenue,
        addExpense,
        deleteExpense,
        updateFinanceSettings,
        resetDemoData,
      }}
    >
      {children}
    </CrmContext.Provider>
  );
};

export function useCrm(): CrmContextValue {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used inside CrmProvider');
  return ctx;
}
