import React, { useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  PlaneLanding,
  PlaneTakeoff,
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type { Appointment, Task, Trip } from '../../types/crm';
import { getMonthGridDays, getWeekDays, toIsoDate } from '../../utils/dates';
import { CollaboratorBadge } from '../ui/Badge';

interface CalendarGridProps {
  mode: 'week' | 'month';
  cursorDate: Date;
}

const WEEKDAY_NAMES = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export const CalendarGrid: React.FC<CalendarGridProps> = ({ mode, cursorDate }) => {
  const { data, matchesFilter, openTripDrawer, openClientDrawer, toggleTask } =
    useCrm();

  const todayIso = toIsoDate(new Date());

  const days = useMemo(() => {
    if (mode === 'week') return getWeekDays(cursorDate);
    return getMonthGridDays(cursorDate.getFullYear(), cursorDate.getMonth());
  }, [mode, cursorDate]);

  const validatedTrips = useMemo(
    () =>
      data.trips.filter(
        (t) => t.status === 'valide' && matchesFilter(t.assignee)
      ),
    [data.trips, matchesFilter]
  );

  const visibleAppointments = useMemo(
    () => data.appointments.filter((a) => matchesFilter(a.assignee)),
    [data.appointments, matchesFilter]
  );

  const visibleTasks = useMemo(
    () => data.tasks.filter((t) => matchesFilter(t.assignee)),
    [data.tasks, matchesFilter]
  );

  const getClientName = (clientId?: string) =>
    clientId ? data.clients.find((c) => c.id === clientId)?.name : undefined;

  const openLinked = (tripId?: string, clientId?: string) => {
    if (tripId) openTripDrawer(tripId);
    else if (clientId) openClientDrawer(clientId);
  };

  if (mode === 'week') {
    return (
      <div className="grid grid-cols-1 divide-y divide-[#EAE6E0] overflow-hidden rounded-2xl border border-[#EAE6E0] bg-white lg:grid-cols-7 lg:divide-x lg:divide-y-0">
        {days.map((day) => {
          const iso = toIsoDate(day);
          const isToday = iso === todayIso;
          const departures = validatedTrips.filter((t) => t.startDate === iso);
          const returns = validatedTrips.filter((t) => t.endDate === iso);
          const dayAppointments: Appointment[] = visibleAppointments
            .filter((a) => a.date === iso)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          const dayTasks: Task[] = visibleTasks.filter((t) => t.dueDate === iso);

          return (
            <div key={iso} className="flex min-h-[260px] flex-col">
              {/* Day Header */}
              <div
                className={`border-b border-[#EAE6E0] px-3 py-2.5 ${
                  isToday ? 'bg-[#FFF1EE]/50' : 'bg-[#FAF8F5]/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wide text-[#756F68]">
                    {day.toLocaleDateString('fr-FR', { weekday: 'short' })}
                  </span>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                      isToday
                        ? 'bg-[#FA7966] text-white'
                        : 'text-[#231F20]'
                    }`}
                  >
                    {day.getDate()}
                  </span>
                </div>
              </div>

              {/* Top Banner: Validated Trip Departures & Returns */}
              {(departures.length > 0 || returns.length > 0) && (
                <div className="space-y-1 border-b border-[#EAE6E0] bg-emerald-50/40 px-2 py-1.5">
                  {departures.map((trip: Trip) => (
                    <button
                      key={`dep-${trip.id}`}
                      type="button"
                      onClick={() => openTripDrawer(trip.id)}
                      className="flex w-full items-center gap-1.5 rounded-md bg-emerald-100/80 px-2 py-1 text-left text-[11px] font-medium text-emerald-800 transition-colors hover:bg-emerald-200/70"
                    >
                      <PlaneTakeoff className="h-3 w-3 shrink-0" />
                      <span className="truncate">
                        Départ : {trip.destination.split('—')[0].trim()}
                      </span>
                    </button>
                  ))}
                  {returns.map((trip: Trip) => (
                    <button
                      key={`ret-${trip.id}`}
                      type="button"
                      onClick={() => openTripDrawer(trip.id)}
                      className="flex w-full items-center gap-1.5 rounded-md bg-teal-100/80 px-2 py-1 text-left text-[11px] font-medium text-teal-800 transition-colors hover:bg-teal-200/70"
                    >
                      <PlaneLanding className="h-3 w-3 shrink-0" />
                      <span className="truncate">
                        Retour : {trip.destination.split('—')[0].trim()}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Day Events: Appointments + Task Deadlines */}
              <div className="flex-1 space-y-2 p-2.5">
                {dayAppointments.map((apt) => {
                  const clientName = getClientName(apt.clientId);
                  const clickable = Boolean(apt.tripId || apt.clientId);
                  return (
                    <div
                      key={apt.id}
                      onClick={() =>
                        clickable && openLinked(apt.tripId, apt.clientId)
                      }
                      className={`rounded-xl border border-[#EAE6E0] bg-white p-2.5 shadow-2xs transition-all ${
                        clickable
                          ? 'cursor-pointer hover:border-[#FA7966]/40 hover:shadow-xs'
                          : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-[#756F68]">
                        <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#FA7966]">
                          <Clock className="h-3 w-3" />
                          {apt.startTime}
                        </span>
                        <span className="max-w-full truncate rounded bg-[#FAF8F5] px-1.5 py-0.5 text-[10px] font-medium text-[#756F68]">
                          {apt.type}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium leading-snug text-[#231F20]">
                        {apt.title}
                      </p>
                      {clientName && (
                        <p className="mt-0.5 truncate text-[11px] text-[#756F68]">
                          {clientName}
                        </p>
                      )}
                      <div className="mt-2">
                        <CollaboratorBadge assignee={apt.assignee} compact />
                      </div>
                    </div>
                  );
                })}

                {dayTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`rounded-xl border border-dashed border-[#EAE6E0] px-2.5 py-2 transition-colors ${
                      task.completed ? 'bg-[#FAF8F5]/60 opacity-60' : 'bg-[#FAF8F5]/40'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className="mt-0.5 shrink-0 text-[#756F68] hover:text-[#FA7966]"
                        aria-label="Marquer comme terminée"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Circle className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openLinked(task.tripId, task.clientId)}
                        className={`text-left text-[11px] font-medium leading-snug ${
                          task.completed
                            ? 'text-[#756F68] line-through'
                            : 'text-[#231F20] hover:text-[#FA7966]'
                        }`}
                      >
                        {task.title}
                      </button>
                    </div>
                  </div>
                ))}

                {dayAppointments.length === 0 &&
                  dayTasks.length === 0 &&
                  departures.length === 0 &&
                  returns.length === 0 && (
                    <div className="flex h-full min-h-[120px] items-center justify-center">
                      <span className="text-[11px] text-[#BDBDBD]">Rien de prévu</span>
                    </div>
                  )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Month View
  const currentMonth = cursorDate.getMonth();

  return (
    <div className="overflow-hidden rounded-2xl border border-[#EAE6E0] bg-white">
      <div className="grid grid-cols-7 border-b border-[#EAE6E0] bg-[#FAF8F5]/60">
        {WEEKDAY_NAMES.map((name) => (
          <div
            key={name}
            className="px-2 py-2 text-center text-xs font-medium text-[#756F68]"
          >
            {name}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 divide-x divide-y divide-[#EAE6E0]">
        {days.map((day) => {
          const iso = toIsoDate(day);
          const isCurrentMonth = day.getMonth() === currentMonth;
          const isToday = iso === todayIso;
          const departures = validatedTrips.filter((t) => t.startDate === iso);
          const returns = validatedTrips.filter((t) => t.endDate === iso);
          const dayAppointments = visibleAppointments.filter((a) => a.date === iso);
          const dayTasks = visibleTasks.filter((t) => t.dueDate === iso);

          return (
            <div
              key={iso}
              className={`min-h-[110px] p-1.5 ${
                isCurrentMonth ? 'bg-white' : 'bg-[#FAF8F5]/50 text-[#756F68]'
              }`}
            >
              <div className="mb-1 flex justify-end">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                    isToday
                      ? 'bg-[#FA7966] font-semibold text-white'
                      : isCurrentMonth
                        ? 'text-[#231F20]'
                        : 'text-[#BDBDBD]'
                  }`}
                >
                  {day.getDate()}
                </span>
              </div>

              <div className="space-y-1">
                {departures.map((t) => (
                  <button
                    key={`m-dep-${t.id}`}
                    type="button"
                    onClick={() => openTripDrawer(t.id)}
                    className="block w-full truncate rounded bg-emerald-100 px-1.5 py-0.5 text-left text-[10px] font-medium text-emerald-800 hover:bg-emerald-200"
                  >
                    ✈ Départ {t.destination.split('—')[0].trim()}
                  </button>
                ))}
                {returns.map((t) => (
                  <button
                    key={`m-ret-${t.id}`}
                    type="button"
                    onClick={() => openTripDrawer(t.id)}
                    className="block w-full truncate rounded bg-teal-100 px-1.5 py-0.5 text-left text-[10px] font-medium text-teal-800 hover:bg-teal-200"
                  >
                    ↩ Retour {t.destination.split('—')[0].trim()}
                  </button>
                ))}
                {dayAppointments.map((apt) => (
                  <button
                    key={apt.id}
                    type="button"
                    onClick={() => openLinked(apt.tripId, apt.clientId)}
                    className="block w-full truncate rounded bg-[#FFF1EE] px-1.5 py-0.5 text-left text-[10px] font-medium text-[#1D4ED8] hover:bg-blue-100"
                  >
                    {apt.startTime} {apt.title}
                  </button>
                ))}
                {dayTasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => openLinked(task.tripId, task.clientId)}
                    className={`block w-full truncate rounded border border-[#EAE6E0] bg-[#FAF8F5] px-1.5 py-0.5 text-left text-[10px] ${
                      task.completed ? 'text-[#756F68] line-through' : 'text-[#231F20]'
                    }`}
                  >
                    • {task.title}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
