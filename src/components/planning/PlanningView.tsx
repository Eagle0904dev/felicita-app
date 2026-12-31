import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { addDays } from '../../utils/dates';
import { AddEventModal } from './AddEventModal';
import { CalendarGrid } from './CalendarGrid';
import { TodoSidebar } from './TodoSidebar';
import { UpcomingDepartures } from './UpcomingDepartures';

export const PlanningView: React.FC = () => {
  const [mode, setMode] = useState<'week' | 'month'>('week');
  const [cursorDate, setCursorDate] = useState<Date>(() => new Date());
  const [isAddOpen, setIsAddOpen] = useState(false);

  const handlePrev = () => {
    if (mode === 'week') {
      setCursorDate((d) => addDays(d, -7));
    } else {
      setCursorDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
    }
  };

  const handleNext = () => {
    if (mode === 'week') {
      setCursorDate((d) => addDays(d, 7));
    } else {
      setCursorDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
    }
  };

  const handleToday = () => setCursorDate(new Date());

  const periodLabel =
    mode === 'week'
      ? `Semaine du ${cursorDate.toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}`
      : cursorDate.toLocaleDateString('fr-FR', {
          month: 'long',
          year: 'numeric',
        });

  return (
    <div className="space-y-5">
      {/* Top Action & Calendar Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold capitalize tracking-tight text-[#231F20]">
            {periodLabel}
          </h1>
          <div className="flex items-center gap-1 rounded-xl border border-[#EAE6E0] bg-white p-1">
            <button
              type="button"
              onClick={handlePrev}
              className="rounded-lg p-1.5 text-[#756F68] hover:bg-[#FAF8F5] hover:text-[#231F20]"
              aria-label="Période précédente"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="rounded-lg px-2.5 py-1 text-xs font-medium text-[#231F20] hover:bg-[#FAF8F5]"
            >
              Aujourd'hui
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="rounded-lg p-1.5 text-[#756F68] hover:bg-[#FAF8F5] hover:text-[#231F20]"
              aria-label="Période suivante"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-xl border border-[#EAE6E0] bg-white p-1">
            <button
              type="button"
              onClick={() => setMode('week')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === 'week'
                  ? 'bg-[#231F20] text-white'
                  : 'text-[#756F68] hover:text-[#231F20]'
              }`}
            >
              Semaine
            </button>
            <button
              type="button"
              onClick={() => setMode('month')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === 'month'
                  ? 'bg-[#231F20] text-white'
                  : 'text-[#756F68] hover:text-[#231F20]'
              }`}
            >
              Mois
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FA7966] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#E86552]"
          >
            <Plus className="h-4 w-4" />
            <span>Ajouter un RDV / une tâche</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Calendar + To-Do Sidebar */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8 2xl:col-span-9">
          <CalendarGrid mode={mode} cursorDate={cursorDate} />
        </div>
        <div className="space-y-5 xl:col-span-4 2xl:col-span-3">
          <UpcomingDepartures />
          <TodoSidebar />
        </div>
      </div>

      <AddEventModal open={isAddOpen} onClose={() => setIsAddOpen(false)} />
    </div>
  );
};
