import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Euro,
  ExternalLink,
  Plus,
  Receipt,
  Settings,
  Target,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import type { RevenueType } from '../../types/crm';
import { formatShortDate, toIsoDate } from '../../utils/dates';

const MONTHS = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

const REVENUE_TYPES: RevenueType[] = ['Honoraires', 'Commission', 'Autre'];

export const FinancesView: React.FC = () => {
  const {
    data,
    addRevenue,
    updateRevenue,
    deleteRevenue,
    addExpense,
    deleteExpense,
    updateFinanceSettings,
  } = useCrm();

  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [subTab, setSubTab] = useState<'revenues' | 'expenses' | 'monthly'>(
    'revenues'
  );
  const [showSettings, setShowSettings] = useState(false);
  const [showAddRevenue, setShowAddRevenue] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);

  // Settings form state
  const [urssafInput, setUrssafInput] = useState(
    String(data.financeSettings.urssafRate)
  );
  const [goalInput, setGoalInput] = useState(
    String(data.financeSettings.annualGoal)
  );

  // Add Revenue form state
  const [revInvoice, setRevInvoice] = useState('');
  const [revClient, setRevClient] = useState('');
  const [revTripId, setRevTripId] = useState('');
  const [revType, setRevType] = useState<RevenueType>('Honoraires');
  const [revAmount, setRevAmount] = useState('');
  const [revDate, setRevDate] = useState(() => toIsoDate(new Date()));

  // Add Expense form state
  const [expDate, setExpDate] = useState(() => toIsoDate(new Date()));
  const [expSupplier, setExpSupplier] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expReceipt, setExpReceipt] = useState('');

  const rate = data.financeSettings.urssafRate / 100;
  const annualGoal = data.financeSettings.annualGoal;

  const {
    totalCollected,
    totalPending,
    totalUrssaf,
    totalExpenses,
    netPocket,
    goalPct,
    remainingGoal,
    monthlyRows,
  } = useMemo(() => {
    const yearPrefix = `${selectedYear}-`;

    const collectedRevs = data.revenues.filter(
      (r) => r.receivedDate && r.receivedDate.startsWith(yearPrefix)
    );
    const pendingRevs = data.revenues.filter((r) => !r.receivedDate);
    const yearExpenses = data.expenses.filter(
      (e) => e.date && e.date.startsWith(yearPrefix)
    );

    const collected = collectedRevs.reduce((s, r) => s + r.amount, 0);
    const pending = pendingRevs.reduce((s, r) => s + r.amount, 0);
    const urssaf = Math.round(collected * rate * 100) / 100;
    const expenses = yearExpenses.reduce((s, e) => s + e.amount, 0);
    const pocket = collected - urssaf - expenses;
    const pct =
      annualGoal > 0 ? Math.min(100, Math.round((collected / annualGoal) * 100)) : 0;
    const rem = Math.max(0, Math.round(annualGoal - collected));

    const rows = MONTHS.map((label, idx) => {
      const mStr = `${selectedYear}-${String(idx + 1).padStart(2, '0')}`;
      const mCollected = collectedRevs
        .filter((r) => r.receivedDate.startsWith(mStr))
        .reduce((s, r) => s + r.amount, 0);
      const mUrssaf = Math.round(mCollected * rate * 100) / 100;
      const mExpenses = yearExpenses
        .filter((e) => e.date.startsWith(mStr))
        .reduce((s, e) => s + e.amount, 0);
      return {
        label,
        collected: mCollected,
        urssaf: mUrssaf,
        expenses: mExpenses,
        net: mCollected - mUrssaf - mExpenses,
      };
    });

    return {
      totalCollected: collected,
      totalPending: pending,
      totalUrssaf: urssaf,
      totalExpenses: expenses,
      netPocket: pocket,
      goalPct: pct,
      remainingGoal: rem,
      monthlyRows: rows,
    };
  }, [data.revenues, data.expenses, selectedYear, rate, annualGoal]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateFinanceSettings({
      urssafRate: Math.max(0, Number(urssafInput) || 0),
      annualGoal: Math.max(0, Number(goalInput) || 0),
    });
    setShowSettings(false);
  };

  const handleAddRevenue = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(revAmount);
    if (!num || num <= 0) return;
    const linkedTrip = revTripId
      ? data.trips.find((t) => t.id === revTripId)
      : undefined;
    const linkedClient = linkedTrip
      ? data.clients.find((c) => c.id === linkedTrip.clientId)?.name
      : undefined;

    addRevenue({
      invoiceNumber: revInvoice.trim(),
      tripId: revTripId || undefined,
      clientName: revClient.trim() || linkedClient || '',
      type: revType,
      amount: num,
      receivedDate: revDate,
    });
    setRevInvoice('');
    setRevClient('');
    setRevTripId('');
    setRevAmount('');
    setShowAddRevenue(false);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(expAmount);
    if (!num || num <= 0) return;
    addExpense({
      date: expDate,
      supplier: expSupplier.trim(),
      description: expDesc.trim(),
      amount: num,
      receiptUrl: expReceipt.trim(),
    });
    setExpSupplier('');
    setExpDesc('');
    setExpAmount('');
    setExpReceipt('');
    setShowAddExpense(false);
  };

  return (
    <div className="space-y-5">
      {/* Header + Year & Settings */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#231F20]">
            Finances & URSSAF
          </h1>
          <p className="text-sm text-[#756F68]">
            Encaissements, cotisations URSSAF ({data.financeSettings.urssafRate} %) et dépenses pro.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="rounded-xl border border-[#EAE6E0] bg-white px-3 py-2 text-sm font-medium text-[#231F20] outline-none focus:border-[#FA7966]"
          >
            {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
              <option key={y} value={y}>
                Année {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setUrssafInput(String(data.financeSettings.urssafRate));
              setGoalInput(String(data.financeSettings.annualGoal));
              setShowSettings(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE6E0] bg-white px-3 py-2 text-xs font-medium text-[#231F20] transition-colors hover:bg-[#FAF8F5]"
          >
            <Settings className="h-3.5 w-3.5 text-[#756F68]" />
            Réglages
          </button>

          <button
            type="button"
            onClick={() => setShowAddExpense(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE6E0] bg-white px-3.5 py-2 text-sm font-medium text-[#231F20] transition-colors hover:bg-[#FAF8F5]"
          >
            <Plus className="h-4 w-4 text-[#756F68]" />
            Dépense
          </button>

          <button
            type="button"
            onClick={() => setShowAddRevenue(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FA7966] px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#E86552]"
          >
            <Plus className="h-4 w-4" />
            Revenu
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#EAE6E0] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#756F68]">
              Encaissé ({selectedYear})
            </span>
            <span className="rounded-lg bg-[#FFF1EE] p-1.5 text-[#FA7966]">
              <Euro className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-xl font-semibold text-[#231F20]">
            {totalCollected.toLocaleString('fr-FR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{' '}
            €
          </p>
          {totalPending > 0 && (
            <p className="mt-1 text-[11px] text-[#756F68]">
              + {totalPending.toLocaleString('fr-FR')} € à recevoir
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[#EAE6E0] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#756F68]">
              URSSAF à reverser ({data.financeSettings.urssafRate}%)
            </span>
            <span className="rounded-lg bg-[#FEF6D6] p-1.5 text-[#9A6B00]">
              <Receipt className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-xl font-semibold text-[#231F20]">
            {totalUrssaf.toLocaleString('fr-FR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{' '}
            €
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE6E0] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#756F68]">
              Dépenses pro ({selectedYear})
            </span>
            <span className="rounded-lg bg-[#EDF5FA] p-1.5 text-[#1E5B84]">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-xl font-semibold text-[#231F20]">
            {totalExpenses.toLocaleString('fr-FR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{' '}
            €
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE6E0] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#756F68]">
              Reste dans ma poche
            </span>
            <span className="rounded-lg bg-[#EEF7F2] p-1.5 text-[#1F6B4E]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p
            className={`mt-2 text-xl font-semibold ${
              netPocket >= 0 ? 'text-[#1F6B4E]' : 'text-rose-600'
            }`}
          >
            {netPocket.toLocaleString('fr-FR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{' '}
            €
          </p>
        </div>
      </div>

      {/* Annual Goal Bar */}
      <div className="rounded-2xl border border-[#EAE6E0] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-medium text-[#231F20]">
            <Target className="h-4 w-4 text-[#FA7966]" />
            <span>
              Objectif {selectedYear} :{' '}
              {annualGoal.toLocaleString('fr-FR')} €
            </span>
          </div>
          <span className="font-semibold text-[#231F20]">
            {goalPct >= 100
              ? 'Objectif atteint !'
              : `${goalPct}% — Encore ${remainingGoal.toLocaleString('fr-FR')} €`}
          </span>
        </div>
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#FAF8F5]">
          <div
            className="h-full rounded-full bg-[#FA7966] transition-all duration-300"
            style={{ width: `${goalPct}%` }}
          />
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="inline-flex rounded-xl border border-[#EAE6E0] bg-white p-1">
        {[
          { id: 'revenues', label: `Revenus (${data.revenues.length})` },
          { id: 'expenses', label: `Dépenses pro (${data.expenses.length})` },
          { id: 'monthly', label: `Mois par mois (${selectedYear})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() =>
              setSubTab(t.id as 'revenues' | 'expenses' | 'monthly')
            }
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              subTab === t.id
                ? 'bg-[#231F20] text-white'
                : 'text-[#756F68] hover:text-[#231F20]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Revenues Table */}
      {subTab === 'revenues' && (
        <div className="overflow-hidden rounded-2xl border border-[#EAE6E0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EAE6E0] bg-[#FAF8F5]/60 text-xs font-medium uppercase tracking-wide text-[#756F68]">
                  <th className="px-4 py-3">Facture</th>
                  <th className="px-4 py-3">Client / Partenaire</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Montant</th>
                  <th className="px-4 py-3">Encaissement</th>
                  <th className="px-4 py-3">URSSAF</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE6E0]">
                {data.revenues.map((rev) => {
                  const isPaid = Boolean(rev.receivedDate);
                  const revUrssaf = isPaid
                    ? Math.round(rev.amount * rate * 100) / 100
                    : 0;
                  return (
                    <tr key={rev.id} className="hover:bg-[#FAF8F5]/60">
                      <td className="px-4 py-3 text-xs font-medium text-[#231F20]">
                        {rev.invoiceNumber || '—'}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-[#231F20]">
                        {rev.clientName || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#F3F0EC] px-2.5 py-0.5 text-xs font-medium text-[#5C5650]">
                          {rev.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-[#231F20]">
                        {rev.amount.toLocaleString('fr-FR', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}{' '}
                        €
                      </td>
                      <td className="px-4 py-3">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF7F2] px-2.5 py-0.5 text-xs font-medium text-[#1F6B4E]">
                            <CheckCircle2 className="h-3 w-3" />
                            {formatShortDate(rev.receivedDate)}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              updateRevenue(rev.id, {
                                receivedDate: toIsoDate(new Date()),
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-[#FEF6D6] px-2.5 py-0.5 text-xs font-medium text-[#9A6B00] hover:bg-[#FDEFA8]"
                            title="Cliquer pour marquer comme encaissé aujourd'hui"
                          >
                            <Clock className="h-3 w-3" />
                            À recevoir (marquer encaissé)
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#756F68]">
                        {isPaid
                          ? `${revUrssaf.toLocaleString('fr-FR', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })} €`
                          : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => deleteRevenue(rev.id)}
                          className="rounded p-1 text-[#BDBDBD] hover:text-rose-600"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {data.revenues.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-10 text-center text-sm text-[#756F68]"
                    >
                      Aucun revenu enregistré. Cliquez sur « + Revenu » pour commencer.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Expenses Table */}
      {subTab === 'expenses' && (
        <div className="overflow-hidden rounded-2xl border border-[#EAE6E0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EAE6E0] bg-[#FAF8F5]/60 text-xs font-medium uppercase tracking-wide text-[#756F68]">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Fournisseur</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Montant</th>
                  <th className="px-4 py-3">Justificatif</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE6E0]">
                {data.expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-[#FAF8F5]/60">
                    <td className="px-4 py-3 text-xs text-[#756F68]">
                      {formatShortDate(exp.date)}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-[#231F20]">
                      {exp.supplier || '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#756F68]">
                      {exp.description || '—'}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-[#231F20]">
                      {exp.amount.toLocaleString('fr-FR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{' '}
                      €
                    </td>
                    <td className="px-4 py-3">
                      {exp.receiptUrl ? (
                        <a
                          href={exp.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#FA7966] hover:underline"
                        >
                          Drive <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-[#BDBDBD]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => deleteExpense(exp.id)}
                        className="rounded p-1 text-[#BDBDBD] hover:text-rose-600"
                        title="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {data.expenses.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-sm text-[#756F68]"
                    >
                      Aucune dépense enregistrée. Cliquez sur « + Dépense » pour commencer.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Month-by-Month URSSAF Table */}
      {subTab === 'monthly' && (
        <div className="overflow-hidden rounded-2xl border border-[#EAE6E0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EAE6E0] bg-[#FAF8F5]/60 text-xs font-medium uppercase tracking-wide text-[#756F68]">
                  <th className="px-4 py-3">Mois</th>
                  <th className="px-4 py-3">Encaissé</th>
                  <th className="px-4 py-3">URSSAF</th>
                  <th className="px-4 py-3">Dépenses</th>
                  <th className="px-4 py-3">Reste net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE6E0]">
                {monthlyRows.map((row) => (
                  <tr key={row.label} className="hover:bg-[#FAF8F5]/60">
                    <td className="px-4 py-2.5 text-sm font-medium text-[#231F20]">
                      {row.label}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-[#231F20]">
                      {row.collected > 0
                        ? `${row.collected.toLocaleString('fr-FR', {
                            minimumFractionDigits: 2,
                          })} €`
                        : '—'}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-[#756F68]">
                      {row.urssaf > 0
                        ? `${row.urssaf.toLocaleString('fr-FR', {
                            minimumFractionDigits: 2,
                          })} €`
                        : '—'}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-[#756F68]">
                      {row.expenses > 0
                        ? `${row.expenses.toLocaleString('fr-FR', {
                            minimumFractionDigits: 2,
                          })} €`
                        : '—'}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-xs font-semibold ${
                        row.net > 0
                          ? 'text-[#1F6B4E]'
                          : row.net < 0
                            ? 'text-rose-600'
                            : 'text-[#BDBDBD]'
                      }`}
                    >
                      {row.net !== 0
                        ? `${row.net.toLocaleString('fr-FR', {
                            minimumFractionDigits: 2,
                          })} €`
                        : '—'}
                    </td>
                  </tr>
                ))}
                <tr className="border-t-2 border-[#EAE6E0] bg-[#FAF8F5] font-semibold">
                  <td className="px-4 py-3 text-sm text-[#231F20]">Total</td>
                  <td className="px-4 py-3 text-xs text-[#231F20]">
                    {totalCollected.toLocaleString('fr-FR', {
                      minimumFractionDigits: 2,
                    })}{' '}
                    €
                  </td>
                  <td className="px-4 py-3 text-xs text-[#9A6B00]">
                    {totalUrssaf.toLocaleString('fr-FR', {
                      minimumFractionDigits: 2,
                    })}{' '}
                    €
                  </td>
                  <td className="px-4 py-3 text-xs text-[#1E5B84]">
                    {totalExpenses.toLocaleString('fr-FR', {
                      minimumFractionDigits: 2,
                    })}{' '}
                    €
                  </td>
                  <td className="px-4 py-3 text-xs text-[#1F6B4E]">
                    {netPocket.toLocaleString('fr-FR', {
                      minimumFractionDigits: 2,
                    })}{' '}
                    €
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
            onClick={() => setShowSettings(false)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-[#EAE6E0] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-semibold text-[#231F20]">
                Réglages Finances
              </h3>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="rounded-lg p-1 text-[#756F68] hover:bg-[#FAF8F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#231F20]">
                  Taux cotisations URSSAF (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  value={urssafInput}
                  onChange={(e) => setUrssafInput(e.target.value)}
                  className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#231F20]">
                  Objectif de CA annuel (€)
                </label>
                <input
                  type="number"
                  step="100"
                  min={0}
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="rounded-xl border border-[#EAE6E0] px-4 py-2 text-sm font-medium text-[#231F20]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#FA7966] px-4 py-2 text-sm font-medium text-white hover:bg-[#E86552]"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Revenue Modal */}
      {showAddRevenue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
            onClick={() => setShowAddRevenue(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#EAE6E0] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-semibold text-[#231F20]">
                Nouveau revenu
              </h3>
              <button
                type="button"
                onClick={() => setShowAddRevenue(false)}
                className="rounded-lg p-1 text-[#756F68] hover:bg-[#FAF8F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddRevenue} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#231F20]">
                    Type
                  </label>
                  <select
                    value={revType}
                    onChange={(e) => setRevType(e.target.value as RevenueType)}
                    className="w-full rounded-xl border border-[#EAE6E0] bg-white px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                  >
                    {REVENUE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#231F20]">
                    Montant (€)
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0.01"
                    value={revAmount}
                    onChange={(e) => setRevAmount(e.target.value)}
                    placeholder="Ex : 450"
                    className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#231F20]">
                    Client / Partenaire
                  </label>
                  <input
                    type="text"
                    value={revClient}
                    onChange={(e) => setRevClient(e.target.value)}
                    placeholder="Nom ou GetYourGuide..."
                    className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#231F20]">
                    N° facture (optionnel)
                  </label>
                  <input
                    type="text"
                    value={revInvoice}
                    onChange={(e) => setRevInvoice(e.target.value)}
                    placeholder="Ex : N° 26-12-1"
                    className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#231F20]">
                    Date encaissement (vide = à recevoir)
                  </label>
                  <input
                    type="date"
                    value={revDate}
                    onChange={(e) => setRevDate(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#231F20]">
                    Dossier lié (optionnel)
                  </label>
                  <select
                    value={revTripId}
                    onChange={(e) => setRevTripId(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE6E0] bg-white px-2.5 py-2 text-xs text-[#231F20] outline-none focus:border-[#FA7966]"
                  >
                    <option value="">Aucun</option>
                    {data.trips.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.destination}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddRevenue(false)}
                  className="rounded-xl border border-[#EAE6E0] px-4 py-2 text-sm font-medium text-[#231F20]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#FA7966] px-4 py-2 text-sm font-medium text-white hover:bg-[#E86552]"
                >
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {showAddExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
            onClick={() => setShowAddExpense(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#EAE6E0] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-semibold text-[#231F20]">
                Nouvelle dépense pro
              </h3>
              <button
                type="button"
                onClick={() => setShowAddExpense(false)}
                className="rounded-lg p-1 text-[#756F68] hover:bg-[#FAF8F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddExpense} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#231F20]">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#231F20]">
                    Montant (€)
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0.01"
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    placeholder="Ex : 96"
                    className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#231F20]">
                  Fournisseur
                </label>
                <input
                  type="text"
                  required
                  value={expSupplier}
                  onChange={(e) => setExpSupplier(e.target.value)}
                  placeholder="Ex : META, Hostinger, Canva..."
                  className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#231F20]">
                  Description
                </label>
                <input
                  type="text"
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  placeholder="Ex : Pub voyage au soleil"
                  className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#231F20]">
                  Lien justificatif Drive (optionnel)
                </label>
                <input
                  type="url"
                  value={expReceipt}
                  onChange={(e) => setExpReceipt(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="w-full rounded-xl border border-[#EAE6E0] px-3 py-2 text-sm text-[#231F20] outline-none focus:border-[#FA7966]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddExpense(false)}
                  className="rounded-xl border border-[#EAE6E0] px-4 py-2 text-sm font-medium text-[#231F20]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#FA7966] px-4 py-2 text-sm font-medium text-white hover:bg-[#E86552]"
                >
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
