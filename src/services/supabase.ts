import { createClient } from '@supabase/supabase-js';
import type {
  Appointment,
  Client,
  CollaboratorId,
  CollaboratorProfile,
  CrmStoreData,
  Expense,
  FinanceSettings,
  Prospect,
  Revenue,
  Supplier,
  Task,
  Trip,
} from '../types/crm';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://neyojiwzkskjptwglswi.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_v2w-mPhkZOy840Ua6iTUUA_q2OqL_HZ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// --- Row mappers (snake_case DB <-> camelCase TS) ---

interface ClientRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  composition: Client['composition'];
  preferences: string;
  drive_url: string;
  created_at: string;
}

interface TripRow {
  id: string;
  client_id: string;
  destination: string;
  start_date: string;
  end_date: string;
  status: Trip['status'];
  assignee: Trip['assignee'];
  total_amount: number | null;
  deposit_paid: boolean | null;
  balance_paid: boolean | null;
  checklist: Trip['checklist'];
  notes: Trip['notes'];
  created_at: string;
}

interface TaskRow {
  id: string;
  title: string;
  due_date: string;
  completed: boolean;
  assignee: Task['assignee'];
  client_id: string | null;
  trip_id: string | null;
  created_at: string;
}

interface AppointmentRow {
  id: string;
  title: string;
  date: string;
  start_time: string;
  end_time: string;
  type: Appointment['type'];
  assignee: Appointment['assignee'];
  client_id: string | null;
  trip_id: string | null;
}

interface SupplierRow {
  id: string;
  name: string;
  category: Supplier['category'];
  destination: string;
  contact: string;
  notes: string;
  created_at: string;
}

interface ProspectRow {
  id: string;
  name: string;
  priority: Prospect['priority'];
  email: string;
  status: Prospect['status'];
  destination: string;
  period: string;
  phone: string;
  phone_call_at: string;
  ad_notes: string;
  discovery: Prospect['discovery'] | null;
  created_at: string;
}

interface RevenueRow {
  id: string;
  invoice_number: string;
  trip_id: string | null;
  client_name: string;
  type: Revenue['type'];
  amount: number;
  received_date: string;
  created_at: string;
}

interface ExpenseRow {
  id: string;
  date: string;
  supplier: string;
  description: string;
  amount: number;
  receipt_url: string;
  created_at: string;
}

interface FinanceSettingsRow {
  id: string;
  urssaf_rate: number;
  annual_goal: number;
}

function mapClientFromRow(r: ClientRow): Client {
  return {
    id: r.id,
    name: r.name,
    email: r.email || '',
    phone: r.phone || '',
    composition: r.composition || 'Couple',
    preferences: r.preferences || '',
    driveUrl: r.drive_url || '',
    createdAt: r.created_at,
  };
}

function mapClientToRow(c: Client): ClientRow {
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    composition: c.composition,
    preferences: c.preferences,
    drive_url: c.driveUrl,
    created_at: c.createdAt,
  };
}

function mapTripFromRow(r: TripRow): Trip {
  return {
    id: r.id,
    clientId: r.client_id,
    destination: r.destination,
    startDate: r.start_date || '',
    endDate: r.end_date || '',
    status: r.status,
    assignee: r.assignee,
    totalAmount: r.total_amount ?? undefined,
    depositPaid: Boolean(r.deposit_paid),
    balancePaid: Boolean(r.balance_paid),
    checklist: Array.isArray(r.checklist) ? r.checklist : [],
    notes: Array.isArray(r.notes) ? r.notes : [],
    createdAt: r.created_at,
  };
}

function mapTripToRow(t: Trip): TripRow {
  return {
    id: t.id,
    client_id: t.clientId,
    destination: t.destination,
    start_date: t.startDate,
    end_date: t.endDate,
    status: t.status,
    assignee: t.assignee,
    total_amount: t.totalAmount ?? null,
    deposit_paid: Boolean(t.depositPaid),
    balance_paid: Boolean(t.balancePaid),
    checklist: t.checklist,
    notes: t.notes,
    created_at: t.createdAt,
  };
}

function mapTaskFromRow(r: TaskRow): Task {
  return {
    id: r.id,
    title: r.title,
    dueDate: r.due_date,
    completed: Boolean(r.completed),
    assignee: r.assignee,
    clientId: r.client_id ?? undefined,
    tripId: r.trip_id ?? undefined,
    createdAt: r.created_at,
  };
}

function mapTaskToRow(t: Task): TaskRow {
  return {
    id: t.id,
    title: t.title,
    due_date: t.dueDate,
    completed: t.completed,
    assignee: t.assignee,
    client_id: t.clientId ?? null,
    trip_id: t.tripId ?? null,
    created_at: t.createdAt,
  };
}

function mapAppointmentFromRow(r: AppointmentRow): Appointment {
  return {
    id: r.id,
    title: r.title,
    date: r.date,
    startTime: r.start_time,
    endTime: r.end_time,
    type: r.type,
    assignee: r.assignee,
    clientId: r.client_id ?? undefined,
    tripId: r.trip_id ?? undefined,
  };
}

function mapAppointmentToRow(a: Appointment): AppointmentRow {
  return {
    id: a.id,
    title: a.title,
    date: a.date,
    start_time: a.startTime,
    end_time: a.endTime,
    type: a.type,
    assignee: a.assignee,
    client_id: a.clientId ?? null,
    trip_id: a.tripId ?? null,
  };
}

function mapSupplierFromRow(r: SupplierRow): Supplier {
  return {
    id: r.id,
    name: r.name,
    category: r.category || 'Autre',
    destination: r.destination || '',
    contact: r.contact || '',
    notes: r.notes || '',
    createdAt: r.created_at,
  };
}

function mapSupplierToRow(s: Supplier): SupplierRow {
  return {
    id: s.id,
    name: s.name,
    category: s.category,
    destination: s.destination,
    contact: s.contact,
    notes: s.notes,
    created_at: s.createdAt,
  };
}

function mapProspectFromRow(r: ProspectRow): Prospect {
  return {
    id: r.id,
    name: r.name,
    priority: r.priority || 'Normal',
    email: r.email || '',
    status: r.status || 'Nouveau',
    destination: r.destination || '',
    period: r.period || '',
    phone: r.phone || '',
    phoneCallAt: r.phone_call_at || '',
    adNotes: r.ad_notes || '',
    discovery: r.discovery ?? undefined,
    createdAt: r.created_at,
  };
}

function mapProspectToRow(p: Prospect): ProspectRow {
  return {
    id: p.id,
    name: p.name,
    priority: p.priority,
    email: p.email,
    status: p.status,
    destination: p.destination,
    period: p.period,
    phone: p.phone,
    phone_call_at: p.phoneCallAt,
    ad_notes: p.adNotes,
    discovery: p.discovery ?? {},
    created_at: p.createdAt,
  };
}

function mapRevenueFromRow(r: RevenueRow): Revenue {
  return {
    id: r.id,
    invoiceNumber: r.invoice_number || '',
    tripId: r.trip_id ?? undefined,
    clientName: r.client_name || '',
    type: r.type || 'Honoraires',
    amount: Number(r.amount) || 0,
    receivedDate: r.received_date || '',
    createdAt: r.created_at,
  };
}

function mapRevenueToRow(r: Revenue): RevenueRow {
  return {
    id: r.id,
    invoice_number: r.invoiceNumber,
    trip_id: r.tripId ?? null,
    client_name: r.clientName,
    type: r.type,
    amount: r.amount,
    received_date: r.receivedDate,
    created_at: r.createdAt,
  };
}

function mapExpenseFromRow(r: ExpenseRow): Expense {
  return {
    id: r.id,
    date: r.date,
    supplier: r.supplier || '',
    description: r.description || '',
    amount: Number(r.amount) || 0,
    receiptUrl: r.receipt_url || '',
    createdAt: r.created_at,
  };
}

function mapExpenseToRow(e: Expense): ExpenseRow {
  return {
    id: e.id,
    date: e.date,
    supplier: e.supplier,
    description: e.description,
    amount: e.amount,
    receipt_url: e.receiptUrl,
    created_at: e.createdAt,
  };
}

// --- API Operations ---

export async function fetchAllCrmData(): Promise<CrmStoreData> {
  const [
    clientsRes,
    tripsRes,
    tasksRes,
    aptsRes,
    suppliersRes,
    prospectsRes,
    revenuesRes,
    expensesRes,
    settingsRes,
  ] = await Promise.all([
    supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('trips')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('tasks')
      .select('*')
      .order('due_date', { ascending: true }),
    supabase
      .from('appointments')
      .select('*')
      .order('date', { ascending: true }),
    supabase
      .from('suppliers')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('prospects')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('revenues')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('expenses')
      .select('*')
      .order('date', { ascending: false }),
    supabase
      .from('finance_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle(),
  ]);

  if (clientsRes.error) throw clientsRes.error;
  if (tripsRes.error) throw tripsRes.error;
  if (tasksRes.error) throw tasksRes.error;
  if (aptsRes.error) throw aptsRes.error;

  const settingsRow = settingsRes.data as FinanceSettingsRow | null;

  return {
    clients: (clientsRes.data as ClientRow[]).map(mapClientFromRow),
    trips: (tripsRes.data as TripRow[]).map(mapTripFromRow),
    tasks: (tasksRes.data as TaskRow[]).map(mapTaskFromRow),
    appointments: (aptsRes.data as AppointmentRow[]).map(mapAppointmentFromRow),
    suppliers:
      !suppliersRes.error && Array.isArray(suppliersRes.data)
        ? (suppliersRes.data as SupplierRow[]).map(mapSupplierFromRow)
        : [],
    prospects:
      !prospectsRes.error && Array.isArray(prospectsRes.data)
        ? (prospectsRes.data as ProspectRow[]).map(mapProspectFromRow)
        : [],
    revenues:
      !revenuesRes.error && Array.isArray(revenuesRes.data)
        ? (revenuesRes.data as RevenueRow[]).map(mapRevenueFromRow)
        : [],
    expenses:
      !expensesRes.error && Array.isArray(expensesRes.data)
        ? (expensesRes.data as ExpenseRow[]).map(mapExpenseFromRow)
        : [],
    financeSettings:
      !settingsRes.error && settingsRow
        ? {
            urssafRate: Number(settingsRow.urssaf_rate) || 12.3,
            annualGoal: Number(settingsRow.annual_goal) || 5000,
          }
        : { urssafRate: 12.3, annualGoal: 5000 },
  };
}

export async function upsertClientRemote(client: Client): Promise<void> {
  const { error } = await supabase
    .from('clients')
    .upsert(mapClientToRow(client), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteClientRemote(clientId: string): Promise<void> {
  const { error } = await supabase.from('clients').delete().eq('id', clientId);
  if (error) throw error;
}

export async function upsertTripRemote(trip: Trip): Promise<void> {
  const { error } = await supabase
    .from('trips')
    .upsert(mapTripToRow(trip), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteTripRemote(tripId: string): Promise<void> {
  const { error } = await supabase.from('trips').delete().eq('id', tripId);
  if (error) throw error;
}

export async function upsertTaskRemote(task: Task): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .upsert(mapTaskToRow(task), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteTaskRemote(taskId: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', taskId);
  if (error) throw error;
}

export async function upsertAppointmentRemote(apt: Appointment): Promise<void> {
  const { error } = await supabase
    .from('appointments')
    .upsert(mapAppointmentToRow(apt), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteAppointmentRemote(aptId: string): Promise<void> {
  const { error } = await supabase
    .from('appointments')
    .delete()
    .eq('id', aptId);
  if (error) throw error;
}

export async function upsertSupplierRemote(supplier: Supplier): Promise<void> {
  const { error } = await supabase
    .from('suppliers')
    .upsert(mapSupplierToRow(supplier), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteSupplierRemote(supplierId: string): Promise<void> {
  const { error } = await supabase
    .from('suppliers')
    .delete()
    .eq('id', supplierId);
  if (error) throw error;
}

export async function upsertProspectRemote(prospect: Prospect): Promise<void> {
  const { error } = await supabase
    .from('prospects')
    .upsert(mapProspectToRow(prospect), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteProspectRemote(prospectId: string): Promise<void> {
  const { error } = await supabase
    .from('prospects')
    .delete()
    .eq('id', prospectId);
  if (error) throw error;
}

export async function upsertRevenueRemote(revenue: Revenue): Promise<void> {
  const { error } = await supabase
    .from('revenues')
    .upsert(mapRevenueToRow(revenue), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteRevenueRemote(revenueId: string): Promise<void> {
  const { error } = await supabase
    .from('revenues')
    .delete()
    .eq('id', revenueId);
  if (error) throw error;
}

export async function upsertExpenseRemote(expense: Expense): Promise<void> {
  const { error } = await supabase
    .from('expenses')
    .upsert(mapExpenseToRow(expense), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteExpenseRemote(expenseId: string): Promise<void> {
  const { error } = await supabase
    .from('expenses')
    .delete()
    .eq('id', expenseId);
  if (error) throw error;
}

export async function upsertFinanceSettingsRemote(
  settings: FinanceSettings
): Promise<void> {
  const { error } = await supabase.from('finance_settings').upsert(
    {
      id: 'default',
      urssaf_rate: settings.urssafRate,
      annual_goal: settings.annualGoal,
    },
    { onConflict: 'id' }
  );
  if (error) throw error;
}

export function subscribeToCrmRealtime(onRemoteChange: () => void): () => void {
  const channel = supabase
    .channel('atelier-voyages-crm-sync')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'clients' },
      onRemoteChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'trips' },
      onRemoteChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'tasks' },
      onRemoteChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'appointments' },
      onRemoteChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'suppliers' },
      onRemoteChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'prospects' },
      onRemoteChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'revenues' },
      onRemoteChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'expenses' },
      onRemoteChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'finance_settings' },
      onRemoteChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'collaborators' },
      onRemoteChange
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}

interface CollaboratorRow {
  id: CollaboratorId;
  display_name: string;
  email: string | null;
}

export const DEFAULT_COLLABORATORS: CollaboratorProfile[] = [
  { id: 'A', displayName: 'Collaborateur A' },
  { id: 'B', displayName: 'Collaborateur B' },
];

export async function fetchCollaboratorsRemote(): Promise<CollaboratorProfile[]> {
  const { data, error } = await supabase
    .from('collaborators')
    .select('id, display_name, email')
    .order('id', { ascending: true });

  if (error || !data || data.length === 0) {
    return DEFAULT_COLLABORATORS;
  }

  return (data as CollaboratorRow[]).map((r) => ({
    id: r.id,
    displayName: r.display_name,
    email: r.email ?? undefined,
  }));
}

export async function upsertCollaboratorRemote(
  profile: CollaboratorProfile
): Promise<void> {
  const { error } = await supabase.from('collaborators').upsert(
    {
      id: profile.id,
      display_name: profile.displayName,
      email: profile.email ?? null,
    },
    { onConflict: 'id' }
  );
  if (error) throw error;
}

export async function signInRemote(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    return { ok: false, error: 'Email ou mot de passe incorrect.' };
  }
  return { ok: true };
}

export async function signOutRemote(): Promise<void> {
  await supabase.auth.signOut();
}

export async function updatePasswordRemote(
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}
