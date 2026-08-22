import React, { useState } from 'react';
import { useTripContext } from '../../context/TripContext';
import { getBudgetSummary, addExpenseToTrip, deleteExpenseFromTrip } from '../../services/db';
import { ExpenseCategory } from '../../types';
import {
  Wallet,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Plus,
  Trash2,
  PieChart,
  BarChart,
  Calendar,
  Clock,
  CheckCircle2,
} from 'lucide-react';

export const BudgetDashboardView: React.FC = () => {
  const { selectedTrip, refreshTrips, showToast, setActiveTab } = useTripContext();

  // New Expense Logger Modal State
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('Meals');
  const [expAmount, setExpAmount] = useState(65);
  const [expDescription, setExpDescription] = useState('Dinner at Parisian Bistro');
  const [expDate, setExpDate] = useState('2026-09-11');

  if (!selectedTrip) {
    return (
      <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800 space-y-4">
        <Wallet className="w-12 h-12 text-slate-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-200">No Trip Selected for Budgeting</h3>
        <p className="text-xs text-slate-400">Choose a trip from My Trips to view its financial analytics.</p>
        <button
          onClick={() => setActiveTab('my-trips')}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
        >
          View My Trips
        </button>
      </div>
    );
  }

  const summary = getBudgetSummary(selectedTrip);

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expAmount || !expDescription) return;

    addExpenseToTrip(selectedTrip.id, {
      category: expCategory,
      amount: Number(expAmount),
      date: expDate,
      description: expDescription,
    });

    refreshTrips();
    setIsAddingExpense(false);
    setExpDescription('');
    showToast('New expense item recorded', 'success');
  };

  const handleDeleteExpense = (expId: string) => {
    deleteExpenseFromTrip(selectedTrip.id, expId);
    refreshTrips();
    showToast('Expense item deleted', 'info');
  };

  const categoryColors: Record<ExpenseCategory, string> = {
    Transportation: 'bg-sky-500',
    Accommodation: 'bg-brand-500',
    Activities: 'bg-emerald-500',
    Meals: 'bg-amber-500',
    Other: 'bg-purple-500',
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-6 rounded-3xl border border-slate-800">
        <div>
          <span className="text-[11px] font-bold text-brand-400 uppercase tracking-wider">
            Financial Analytics & Expense Tracker
          </span>
          <h1 className="text-2xl font-extrabold text-white">
            Budget Dashboard — {selectedTrip.name}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Target Budget: ${selectedTrip.budget.toLocaleString()} • Dates: {selectedTrip.startDate} to {selectedTrip.endDate}
          </p>
        </div>

        <button
          onClick={() => setIsAddingExpense(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-brand-600 to-sky-500 hover:from-brand-500 hover:to-sky-400 text-white font-bold text-xs shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" /> Record New Expense
        </button>
      </div>

      {/* Over Budget Warning Callout (Requirement 13) */}
      {summary.isOverBudget && (
        <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500/50 flex items-center gap-3 text-rose-200 text-xs font-semibold animate-pulse">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <span className="font-bold block">Over-Budget Warning Alert!</span>
            Total planned budget of ${summary.totalPlannedBudget.toLocaleString()} has been exceeded by ${Math.abs(summary.remainingBudget).toLocaleString()}. Consider adjusting activity expenses.
          </div>
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-3xl bg-slate-800/60 border border-slate-700/60 space-y-2">
          <span className="text-xs text-slate-400 font-semibold block">Total Estimated Cost</span>
          <p className="text-3xl font-extrabold text-white">
            ${summary.totalSpent.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400">Of ${summary.totalPlannedBudget.toLocaleString()} Budget</p>
        </div>

        <div className="p-6 rounded-3xl bg-slate-800/60 border border-slate-700/60 space-y-2">
          <span className="text-xs text-slate-400 font-semibold block">Remaining Balance</span>
          <p className={`text-3xl font-extrabold ${summary.remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            ${summary.remainingBudget.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400">{summary.remainingBudget >= 0 ? 'Surplus remaining' : 'Deficit'}</p>
        </div>

        <div className="p-6 rounded-3xl bg-slate-800/60 border border-slate-700/60 space-y-2">
          <span className="text-xs text-slate-400 font-semibold block">Average Cost / Day</span>
          <p className="text-3xl font-extrabold text-sky-300">
            ${summary.avgDailyCost}/day
          </p>
          <p className="text-[11px] text-slate-400">Calculated over trip duration</p>
        </div>

        <div className="p-6 rounded-3xl bg-slate-800/60 border border-slate-700/60 space-y-2">
          <span className="text-xs text-slate-400 font-semibold block">Highest Cost Day</span>
          <p className="text-3xl font-extrabold text-amber-400">
            ${summary.highestCostDay.amount}
          </p>
          <p className="text-[11px] text-slate-400">{summary.highestCostDay.date}</p>
        </div>
      </div>

      {/* Expense Categories Visual Breakdown Chart */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <PieChart className="w-5 h-5 text-brand-400" /> Category Breakdown
        </h3>

        {/* Custom Progress Bar Segment Chart */}
        <div className="space-y-3">
          <div className="w-full bg-slate-800 h-6 rounded-2xl overflow-hidden flex">
            {Object.entries(summary.categoryBreakdown).map(([cat, amt]) => {
              if (amt <= 0) return null;
              const pct = summary.totalSpent > 0 ? (amt / summary.totalSpent) * 100 : 0;
              return (
                <div
                  key={cat}
                  style={{ width: `${pct}%` }}
                  className={`h-full ${categoryColors[cat as ExpenseCategory]} transition-all`}
                  title={`${cat}: $${amt} (${pct.toFixed(1)}%)`}
                />
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
            {Object.entries(summary.categoryBreakdown).map(([cat, amt]) => {
              const pct = summary.totalSpent > 0 ? Math.round((amt / summary.totalSpent) * 100) : 0;
              return (
                <div key={cat} className="p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                    <span className={`w-3 h-3 rounded-full ${categoryColors[cat as ExpenseCategory]}`} />
                    <span>{cat}</span>
                  </div>
                  <p className="text-base font-extrabold text-white">${amt.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-500 font-bold">{pct}% of total</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Expense Log Table */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-100">Itemized Expense Log</h3>
          <span className="text-xs text-slate-400">
            {selectedTrip.expenses.length} Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-700">
              <tr>
                <th className="p-3.5 rounded-l-xl">Description</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Amount</th>
                <th className="p-3.5 rounded-r-xl text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-medium">
              {selectedTrip.expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3.5 font-bold text-slate-100">{exp.description}</td>
                  <td className="p-3.5">
                    <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold text-white ${categoryColors[exp.category]}`}>
                      {exp.category}
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-400">{exp.date}</td>
                  <td className="p-3.5 font-extrabold text-emerald-400">${exp.amount}</td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => handleDeleteExpense(exp.id)}
                      className="p-1 text-slate-400 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Expense Modal */}
      {isAddingExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-slate-900 border border-slate-700/80 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-slide-up">
            <h3 className="text-lg font-bold text-white">Record New Expense</h3>

            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs"
                >
                  <option value="Transportation">Transportation</option>
                  <option value="Accommodation">Accommodation</option>
                  <option value="Activities">Activities</option>
                  <option value="Meals">Meals</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dinner at Bistro"
                  value={expDescription}
                  onChange={(e) => setExpDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Amount ($)</label>
                  <input
                    type="number"
                    required
                    value={expAmount}
                    onChange={(e) => setExpAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingExpense(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-600 text-white font-bold text-xs shadow-md"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
