import type { CrmStoreData } from '../types/crm';
import { addDays, getStartOfWeek, toIsoDate } from '../utils/dates';

export function createDemoData(): CrmStoreData {
  const today = new Date();
  const todayIso = toIsoDate(today);
  const weekStart = getStartOfWeek(today);

  const yesterdayIso = toIsoDate(addDays(today, -1));
  const twoDaysAgoIso = toIsoDate(addDays(today, -2));
  const inTwoDaysIso = toIsoDate(addDays(today, 2));
  const inFourDaysIso = toIsoDate(addDays(today, 4));

  // Ensure appointments fall cleanly within the current Monday–Sunday week
  const monIso = toIsoDate(weekStart);
  const wedIso = toIsoDate(addDays(weekStart, 2));
  const friIso = toIsoDate(addDays(weekStart, 4));

  // Validated trip departure/return in or near current week so it shows in the calendar banner
  const validatedStart = toIsoDate(addDays(weekStart, 1));
  const validatedEnd = toIsoDate(addDays(weekStart, 6));

  return {
    suppliers: [],
    prospects: [],
    revenues: [],
    expenses: [],
    financeSettings: { urssafRate: 12.3, annualGoal: 5000 },
    clients: [
      {
        id: 'cli-1',
        name: 'Clara & Thomas Moreau',
        email: 'clara.moreau@exemple.fr',
        phone: '06 12 45 78 90',
        composition: 'Couple',
        preferences:
          'Budget moyen 6 000 € / pers. Aiment les boutiques-hôtels de charme, la gastronomie locale et les étapes calmes. Sans gluten pour Clara.',
        driveUrl: 'https://drive.google.com/drive/folders/demo-moreau-japon',
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'cli-2',
        name: 'Famille Bernard',
        email: 'marc.bernard@exemple.fr',
        phone: '06 54 32 10 98',
        composition: 'Famille',
        preferences:
          '2 adultes + 2 enfants (8 et 11 ans). Budget ~8 500 € global. Privilégient les vols directs, hébergements avec piscine et activités nature.',
        driveUrl: 'https://drive.google.com/drive/folders/demo-bernard-costarica',
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'cli-3',
        name: 'Sophie Laurent',
        email: 'sophie.laurent@exemple.fr',
        phone: '06 77 88 99 00',
        composition: 'Solo',
        preferences:
          'Voyageuse indépendante, budget ~3 200 €. Cherche des retraites bien-être, randonnées encadrées et transferts fiables.',
        driveUrl: 'https://drive.google.com/drive/folders/demo-laurent-oman',
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'cli-4',
        name: 'Julien & Amis',
        email: 'julien.mercier@exemple.fr',
        phone: '06 23 41 65 87',
        composition: 'Amis',
        preferences:
          'Groupe de 4 trentenaires. Budget ~2 500 € / pers. Road-trips dynamiques, belles adresses le soir et locations de voiture automatiques.',
        driveUrl: 'https://drive.google.com/drive/folders/demo-julien-andalousie',
        createdAt: twoDaysAgoIso,
      },
    ],
    trips: [
      {
        id: 'trip-1',
        clientId: 'cli-1',
        destination: 'Japon — Kyoto & Naoshima',
        startDate: toIsoDate(addDays(today, 38)),
        endDate: toIsoDate(addDays(today, 50)),
        status: 'devis_envoye',
        assignee: 'A',
        checklist: [
          { id: 'chk-1', label: 'Vols internationaux pré-réservés', completed: true },
          { id: 'chk-2', label: 'Ryokan Kyoto confirmé', completed: true },
          { id: 'chk-3', label: 'Billets Shinkansen & JR Pass', completed: false },
          { id: 'chk-4', label: 'Carnet de voyage envoyé', completed: false },
        ],
        notes: [
          {
            id: 'note-1',
            author: 'A',
            content: 'Client rappelé, ok pour l’option ryokan 4* avec dîner kaiseki sans gluten.',
            createdAt: new Date(today.getTime() - 86400000 * 2).toISOString(),
          },
          {
            id: 'note-2',
            author: 'B',
            content: 'J’ai vérifié les dispos du ferry vers Naoshima, tout est fluide.',
            createdAt: new Date(today.getTime() - 3600000 * 5).toISOString(),
          },
        ],
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'trip-2',
        clientId: 'cli-2',
        destination: 'Costa Rica — Nature & Volcans',
        startDate: validatedStart,
        endDate: validatedEnd,
        status: 'valide',
        assignee: 'BOTH',
        checklist: [
          { id: 'chk-5', label: 'Vols Air France confirmés', completed: true },
          { id: 'chk-6', label: 'Lodges Arenal & Manuel Antonio validés', completed: true },
          { id: 'chk-7', label: '4x4 et transferts validés', completed: true },
          { id: 'chk-8', label: 'Carnet de voyage envoyé', completed: false },
        ],
        notes: [
          {
            id: 'note-3',
            author: 'B',
            content: 'Acompte encaissé, vouchers hôtels déposés sur le Drive.',
            createdAt: new Date(today.getTime() - 86400000).toISOString(),
          },
        ],
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'trip-3',
        clientId: 'cli-3',
        destination: 'Oman — Désert & Fjords',
        startDate: toIsoDate(addDays(today, 22)),
        endDate: toIsoDate(addDays(today, 30)),
        status: 'en_preparation',
        assignee: 'B',
        checklist: [
          { id: 'chk-9', label: 'Chauffeur-guide francophone bloqué', completed: true },
          { id: 'chk-10', label: 'Campement Wahiba Sands confirmé', completed: false },
          { id: 'chk-11', label: 'Assurance rapatriement vérifiée', completed: false },
        ],
        notes: [
          {
            id: 'note-4',
            author: 'B',
            content: 'En attente du tarif final du campement désert pour boucler le chiffrage.',
            createdAt: new Date(today.getTime() - 3600000 * 14).toISOString(),
          },
        ],
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'trip-4',
        clientId: 'cli-4',
        destination: 'Andalousie — Séville & Grenade',
        startDate: toIsoDate(addDays(today, 65)),
        endDate: toIsoDate(addDays(today, 72)),
        status: 'demande_recue',
        assignee: 'A',
        checklist: [
          { id: 'chk-12', label: 'Appel découverte effectué', completed: false },
          { id: 'chk-13', label: 'Pré-sélection boutique-hôtels', completed: false },
        ],
        notes: [],
        createdAt: todayIso,
      },
      {
        id: 'trip-5',
        clientId: 'cli-1',
        destination: 'Italie — Pouilles en liberté',
        startDate: toIsoDate(addDays(today, -35)),
        endDate: toIsoDate(addDays(today, -27)),
        status: 'termine',
        assignee: 'B',
        checklist: [
          { id: 'chk-14', label: 'Vols réservés', completed: true },
          { id: 'chk-15', label: 'Masseria confirmées', completed: true },
          { id: 'chk-16', label: 'Carnet envoyé', completed: true },
        ],
        notes: [
          {
            id: 'note-5',
            author: 'B',
            content: 'Très bon retour client à leur arrivée, ont déjà recommandé l’agence !',
            createdAt: new Date(today.getTime() - 86400000 * 25).toISOString(),
          },
        ],
        createdAt: twoDaysAgoIso,
      },
    ],
    tasks: [
      {
        id: 'task-1',
        title: 'Relancer devis Japon (option ryokan)',
        dueDate: yesterdayIso,
        completed: false,
        assignee: 'A',
        clientId: 'cli-1',
        tripId: 'trip-1',
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'task-2',
        title: 'Envoyer carnet de voyage Costa Rica',
        dueDate: todayIso,
        completed: false,
        assignee: 'BOTH',
        clientId: 'cli-2',
        tripId: 'trip-2',
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'task-3',
        title: 'Confirmer campement Wahiba Sands',
        dueDate: inTwoDaysIso,
        completed: false,
        assignee: 'B',
        clientId: 'cli-3',
        tripId: 'trip-3',
        createdAt: yesterdayIso,
      },
      {
        id: 'task-4',
        title: 'Préparer 2 propositions hôtels Séville',
        dueDate: inFourDaysIso,
        completed: false,
        assignee: 'A',
        clientId: 'cli-4',
        tripId: 'trip-4',
        createdAt: todayIso,
      },
    ],
    appointments: [
      {
        id: 'apt-1',
        title: 'Visio devis Japon — Clara & Thomas',
        date: wedIso,
        startTime: '10:30',
        endTime: '11:15',
        type: 'Visio devis',
        assignee: 'A',
        clientId: 'cli-1',
        tripId: 'trip-1',
      },
      {
        id: 'apt-2',
        title: 'Point suivi pré-départ Costa Rica',
        date: friIso,
        startTime: '14:00',
        endTime: '14:45',
        type: 'Point suivi',
        assignee: 'BOTH',
        clientId: 'cli-2',
        tripId: 'trip-2',
      },
      {
        id: 'apt-3',
        title: 'Appel découverte — Julien & Amis',
        date: monIso,
        startTime: '16:00',
        endTime: '16:30',
        type: 'Appel découverte',
        assignee: 'A',
        clientId: 'cli-4',
        tripId: 'trip-4',
      },
    ],
  };
}
