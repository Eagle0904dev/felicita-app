export type CollaboratorId = 'A' | 'B';

export interface CollaboratorProfile {
  id: CollaboratorId;
  displayName: string;
  email?: string;
}

export type Assignee = 'A' | 'B' | 'BOTH';

export type CollaboratorFilter = 'ALL' | 'ME' | 'PARTNER';

export type NavTab =
  | 'planning'
  | 'dossiers'
  | 'clients'
  | 'prospects'
  | 'prestataires'
  | 'finances';

export type RevenueType = 'Honoraires' | 'Commission' | 'Autre';

export interface Revenue {
  id: string;
  invoiceNumber: string;
  tripId?: string;
  clientName: string;
  type: RevenueType;
  amount: number;
  receivedDate: string; // YYYY-MM-DD (empty if pending)
  createdAt: string;
}

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  supplier: string;
  description: string;
  amount: number;
  receiptUrl: string;
  createdAt: string;
}

export interface FinanceSettings {
  urssafRate: number; // e.g. 12.3
  annualGoal: number; // e.g. 5000
}

export type ProspectPriority = 'Urgent' | 'Normal' | 'Large';

export type ProspectStatus =
  | 'Nouveau'
  | 'Estimation budgétaire envoyée'
  | 'Relance M Bienvenue'
  | 'Relance 2 - EB (J7)'
  | 'Payé'
  | 'Projet en pause'
  | 'Projet annulé'
  | 'Refusé';

export interface DiscoveryCall {
  dates?: string;
  duration?: string;
  travelers?: string;
  airport?: string;
  wishes?: string;
  avoid?: string;
  pace?: string;
  accommodations?: string;
  extra?: string;
}

export interface Prospect {
  id: string;
  name: string;
  priority: ProspectPriority;
  email: string;
  status: ProspectStatus;
  destination: string;
  period: string;
  phone: string;
  phoneCallAt: string;
  adNotes: string;
  discovery?: DiscoveryCall;
  createdAt: string;
}

export type SupplierCategory =
  | 'Hôtel'
  | 'Réceptif / DMC'
  | 'Transport / Chauffeur'
  | 'Guide'
  | 'Restaurant'
  | 'Autre';

export interface Supplier {
  id: string;
  name: string;
  category: SupplierCategory;
  destination: string;
  contact: string;
  notes: string;
  createdAt: string;
}

export type TripStatus =
  | 'demande_recue'
  | 'en_preparation'
  | 'devis_envoye'
  | 'valide'
  | 'termine';

export type ClientComposition = 'Couple' | 'Famille' | 'Solo' | 'Amis';

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  composition: ClientComposition;
  preferences: string;
  driveUrl: string;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface TripNote {
  id: string;
  author: CollaboratorId;
  content: string;
  createdAt: string; // ISO string
}

export interface Trip {
  id: string;
  clientId: string;
  destination: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  status: TripStatus;
  assignee: Assignee;
  totalAmount?: number;
  depositPaid?: boolean;
  balancePaid?: boolean;
  checklist: ChecklistItem[];
  notes: TripNote[];
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  assignee: Assignee;
  clientId?: string;
  tripId?: string;
  createdAt: string;
}

export type AppointmentType =
  | 'Appel découverte'
  | 'Visio devis'
  | 'Point suivi'
  | 'Autre';

export interface Appointment {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  type: AppointmentType;
  assignee: Assignee;
  clientId?: string;
  tripId?: string;
}

export interface CrmStoreData {
  clients: Client[];
  trips: Trip[];
  tasks: Task[];
  appointments: Appointment[];
  suppliers: Supplier[];
  prospects: Prospect[];
  revenues: Revenue[];
  expenses: Expense[];
  financeSettings: FinanceSettings;
}

export const TRIP_STATUS_CONFIG: Record<
  TripStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  demande_recue: {
    label: 'Demande reçue',
    bg: 'bg-[#F3F0EC]',
    text: 'text-[#5C5650]',
    dot: 'bg-[#A39B93]',
  },
  en_preparation: {
    label: 'En préparation',
    bg: 'bg-[#FEF6D6]',
    text: 'text-[#9A6B00]',
    dot: 'bg-[#FCD000]',
  },
  devis_envoye: {
    label: 'Devis envoyé',
    bg: 'bg-[#FFF1EE]',
    text: 'text-[#C84B39]',
    dot: 'bg-[#FA7966]',
  },
  valide: {
    label: 'Validé',
    bg: 'bg-[#EEF7F2]',
    text: 'text-[#1F6B4E]',
    dot: 'bg-[#2E8B66]',
  },
  termine: {
    label: 'Terminé',
    bg: 'bg-[#F2F0ED]',
    text: 'text-[#6E6862]',
    dot: 'bg-[#9E978F]',
  },
};

export const TRIP_STATUS_ORDER: TripStatus[] = [
  'demande_recue',
  'en_preparation',
  'devis_envoye',
  'valide',
  'termine',
];

export const COLLABORATOR_LABELS: Record<CollaboratorId, string> = {
  A: 'Collaborateur A',
  B: 'Collaborateur B',
};
