import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  Trash2,
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type { Task } from '../../types/crm';
import { addDays, formatShortDate, toIsoDate } from '../../utils/dates';
import { CollaboratorBadge } from '../ui/Badge';

export const TodoSidebar: React.FC = () => {
  const {
    data,
    matchesFilter,
    toggleTask,
    deleteTask,
    openTripDrawer,
    openClientDrawer,
  } = useCrm();

  const [showCompleted, setShowCompleted] = useState(false);

  const todayIso = toIsoDate(new Date());
  const weekLimitIso = toIsoDate(addDays(new Date(), 7));

  const visibleTasks = useMemo(
    () =>
      data.tasks
        .filter((t) => matchesFilter(t.assignee))
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [data.tasks, matchesFilter]
  );

  const activeTasks = visibleTasks.filter((t) => !t.completed);
  const completedTasks = visibleTasks.filter((t) => t.completed);

  const overdue = activeTasks.filter((t) => t.dueDate < todayIso);
  const today = activeTasks.filter((t) => t.dueDate === todayIso);
  const thisWeek = activeTasks.filter(
    (t) => t.dueDate > todayIso && t.dueDate <= weekLimitIso
  );
  const later = activeTasks.filter((t) => t.dueDate > weekLimitIso);

  const getLinkedLabel = (task: Task): string | null => {
    if (task.tripId) {
      const trip = data.trips.find((tr) => tr.id === task.tripId);
      if (trip) return trip.destination;
    }
    if (task.clientId) {
      const client = data.clients.find((c) => c.id === task.clientId);
      if (client) return client.name;
    }
    return null;
  };

  const renderGroup = (
    title: string,
    tasks: Task[],
    accentClass: string,
    icon?: React.ReactNode
  ) => {
    if (tasks.length === 0) return null;
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className={`flex items-center gap-1.5 text-xs font-semibold ${accentClass}`}>
            {icon}
            {title}
          </h3>
          <span className="rounded-full bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-medium text-[#756F68]">
            {tasks.length}
          </span>
        </div>
        <div className="space-y-2">
          {tasks.map((task) => {
            const linkedLabel = getLinkedLabel(task);
            const hasLink = Boolean(task.tripId || task.clientId);
            return (
              <div
                key={task.id}
                className="group rounded-xl border border-[#EAE6E0] bg-white p-3 transition-shadow hover:shadow-xs"
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className="mt-0.5 shrink-0 text-[#756F68] transition-colors hover:text-[#FA7966]"
                    aria-label="Basculer l'état de la tâche"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium leading-snug ${
                        task.completed
                          ? 'text-[#756F68] line-through'
                          : 'text-[#231F20]'
                      }`}
                    >
                      {task.title}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <CollaboratorBadge assignee={task.assignee} compact />
                      <span className="text-[11px] text-[#756F68]">
                        {formatShortDate(task.dueDate)}
                      </span>
                    </div>

                    {hasLink && linkedLabel && (
                      <button
                        type="button"
                        onClick={() => {
                          if (task.tripId) openTripDrawer(task.tripId);
                          else if (task.clientId) openClientDrawer(task.clientId);
                        }}
                        className="mt-2 inline-flex max-w-full items-center gap-1 rounded-md bg-[#FAF8F5] px-2 py-1 text-[11px] font-medium text-[#FA7966] transition-colors hover:bg-[#FFF1EE]"
                      >
                        <span className="truncate">{linkedLabel}</span>
                        <ArrowUpRight className="h-3 w-3 shrink-0" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    className="shrink-0 rounded p-1 text-[#BDBDBD] opacity-0 transition-opacity hover:bg-[#FAF8F5] hover:text-rose-600 group-hover:opacity-100"
                    title="Supprimer la tâche"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <aside className="flex flex-col rounded-2xl border border-[#EAE6E0] bg-white p-5">
      <div className="mb-4 flex items-center justify-between border-b border-[#EAE6E0] pb-3">
        <div>
          <h2 className="text-base font-semibold text-[#231F20]">À faire</h2>
          <p className="text-xs text-[#756F68]">
            {activeTasks.length} tâche{activeTasks.length > 1 ? 's' : ''} en cours
          </p>
        </div>
        {completedTasks.length > 0 && (
          <button
            type="button"
            onClick={() => setShowCompleted((s) => !s)}
            className="text-xs font-medium text-[#FA7966] hover:underline"
          >
            {showCompleted
              ? 'Masquer terminées'
              : `Terminées (${completedTasks.length})`}
          </button>
        )}
      </div>

      <div className="space-y-5">
        {renderGroup(
          'En retard',
          overdue,
          'text-rose-600',
          <AlertCircle className="h-3.5 w-3.5" />
        )}
        {renderGroup(
          "Aujourd'hui",
          today,
          'text-[#FA7966]',
          <CalendarClock className="h-3.5 w-3.5" />
        )}
        {renderGroup('Cette semaine', thisWeek, 'text-[#231F20]')}
        {renderGroup('À venir', later, 'text-[#756F68]')}

        {activeTasks.length === 0 && (
          <div className="rounded-xl bg-[#FAF8F5] p-6 text-center">
            <p className="text-sm font-medium text-[#231F20]">Tout est à jour !</p>
            <p className="mt-1 text-xs text-[#756F68]">
              Aucune tâche en attente pour ce filtre.
            </p>
          </div>
        )}

        {showCompleted && completedTasks.length > 0 && (
          <div className="border-t border-[#EAE6E0] pt-4">
            {renderGroup('Terminées', completedTasks, 'text-[#756F68]')}
          </div>
        )}
      </div>
    </aside>
  );
};
