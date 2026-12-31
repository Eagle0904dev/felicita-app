import type { CrmStoreData } from '../types/crm';

const STORAGE_KEY = 'atelier_voyages_crm_prod_v1';

export function createEmptyData(): CrmStoreData {
  return {
    clients: [],
    trips: [],
    tasks: [],
    appointments: [],
    suppliers: [],
    prospects: [],
    revenues: [],
    expenses: [],
    financeSettings: { urssafRate: 12.3, annualGoal: 5000 },
  };
}

/**
 * Repository interface designed to be swapped cleanly with a Supabase client later.
 */
export interface CrmRepository {
  load(): CrmStoreData;
  save(data: CrmStoreData): void;
  reset(): CrmStoreData;
}

class LocalStorageCrmRepository implements CrmRepository {
  load(): CrmStoreData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const empty = createEmptyData();
        this.save(empty);
        return empty;
      }
      const parsed = JSON.parse(raw) as Partial<CrmStoreData>;
      if (
        !Array.isArray(parsed.clients) ||
        !Array.isArray(parsed.trips) ||
        !Array.isArray(parsed.tasks) ||
        !Array.isArray(parsed.appointments)
      ) {
        const empty = createEmptyData();
        this.save(empty);
        return empty;
      }
      return {
        clients: parsed.clients,
        trips: parsed.trips,
        tasks: parsed.tasks,
        appointments: parsed.appointments,
        suppliers: Array.isArray(parsed.suppliers) ? parsed.suppliers : [],
        prospects: Array.isArray(parsed.prospects) ? parsed.prospects : [],
        revenues: Array.isArray(parsed.revenues) ? parsed.revenues : [],
        expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
        financeSettings: parsed.financeSettings ?? {
          urssafRate: 12.3,
          annualGoal: 5000,
        },
      };
    } catch {
      const empty = createEmptyData();
      this.save(empty);
      return empty;
    }
  }

  save(data: CrmStoreData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('Erreur lors de la sauvegarde locale :', err);
    }
  }

  reset(): CrmStoreData {
    const empty = createEmptyData();
    this.save(empty);
    return empty;
  }
}

export const crmRepository: CrmRepository = new LocalStorageCrmRepository();
