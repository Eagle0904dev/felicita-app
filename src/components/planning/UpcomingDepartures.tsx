import React, { useMemo } from 'react';
import { ArrowUpRight, PlaneTakeoff } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { addDays, parseIsoDate, toIsoDate } from '../../utils/dates';

export const UpcomingDepartures: React.FC = () => {
  const { data, matchesFilter, openTripDrawer } = useCrm();

  const { upcoming, todayIso } = useMemo(() => {
    const now = new Date();
    const todayStr = toIsoDate(now);
    const limitStr = toIsoDate(addDays(now, 15));

    const list = data.trips
      .filter(
        (t) =>
          t.status === 'valide' &&
          Boolean(t.startDate) &&
          t.startDate >= todayStr &&
          t.startDate <= limitStr &&
          matchesFilter(t.assignee)
      )
      .sort((a, b) => a.startDate.localeCompare(b.startDate));

    return { upcoming: list, todayIso: todayStr };
  }, [data.trips, matchesFilter]);

  const getDaysUntil = (startIso: string): number => {
    const start = parseIsoDate(startIso);
    const today = parseIsoDate(todayIso);
    return Math.round((start.getTime() - today.getTime()) / 86400000);
  };

  const getCountdownLabel = (days: number): string => {
    if (days <= 0) return "Aujourd'hui";
    if (days === 1) return 'Demain';
    return `Dans ${days} j`;
  };

  return (
    <section className="rounded-2xl border border-[#EAE6E0] bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PlaneTakeoff className="h-4 w-4 text-[#FA7966]" />
          <h2 className="text-sm font-semibold text-[#231F20]">
            Départs imminents (J-15)
          </h2>
        </div>
        {upcoming.length > 0 && (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
            {upcoming.length}
          </span>
        )}
      </div>

      {upcoming.length === 0 ? (
        <p className="rounded-xl bg-[#FAF8F5] px-3 py-2.5 text-xs text-[#756F68]">
          Aucun départ validé dans les 15 prochains jours.
        </p>
      ) : (
        <div className="space-y-2.5">
          {upcoming.map((trip) => {
            const client = data.clients.find((c) => c.id === trip.clientId);
            const days = getDaysUntil(trip.startDate);
            const totalChk = trip.checklist.length;
            const doneChk = trip.checklist.filter((c) => c.completed).length;
            const pct = totalChk > 0 ? Math.round((doneChk / totalChk) * 100) : 100;
            const isUrgent = days <= 3;

            return (
              <button
                key={trip.id}
                type="button"
                onClick={() => openTripDrawer(trip.id)}
                className="group w-full rounded-xl border border-[#EAE6E0] bg-white p-3 text-left transition-all hover:border-[#FA7966]/40 hover:shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#231F20] group-hover:text-[#FA7966]">
                      {trip.destination}
                    </p>
                    {client && (
                      <p className="truncate text-xs text-[#756F68]">
                        {client.name}
                      </p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      isUrgent
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {getCountdownLabel(days)}
                  </span>
                </div>

                {/* Checklist progress */}
                <div className="mt-2.5 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#756F68]">
                      Checklist : {doneChk}/{totalChk}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#756F68]">
                      {trip.balancePaid ? (
                        <span className="text-emerald-700">Soldé</span>
                      ) : trip.depositPaid ? (
                        <span className="text-sky-700">Acompte OK</span>
                      ) : (
                        <span className="text-amber-700">Paiement en attente</span>
                      )}
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#FAF8F5]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        pct === 100 ? 'bg-emerald-500' : 'bg-[#FA7966]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
