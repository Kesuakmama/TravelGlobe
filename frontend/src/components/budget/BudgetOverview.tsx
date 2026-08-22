import React, { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { BudgetBreakdown, Trip } from '../../types';
import { formatCurrency } from '../../lib/utils';
import { Button } from '../ui/Button';
import { AddExpenseModal } from './AddExpenseModal';
import {
  DollarSign,
  AlertTriangle,
  Plus,
  Trash2,
  TrendingUp,
  Receipt,
  PiggyBank,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../ui/Toast';

interface BudgetOverviewProps {
  trip: Trip;
  budgetData: BudgetBreakdown;
  onRefresh: () => void;
}

export const BudgetOverview: React.FC<BudgetOverviewProps> = ({
  trip,
  budgetData,
  onRefresh,
}) => {
  const { success, error } = useToast();
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [newBudget, setNewBudget] = useState(trip.budget);
  const [savingBudget, setSavingBudget] = useState(false);

  const handleSaveBudget = async () => {
    try {
      setSavingBudget(true);
      await api.updateTrip(trip.id, { budget: Number(newBudget) });
      setIsEditingBudget(false);
      success('Trip budget updated!');
      onRefresh();
    } catch (err: any) {
      error(err.message || 'Failed to update budget');
    } finally {
      setSavingBudget(false);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      await api.deleteExpense(id);
      success('Expense deleted');
      onRefresh();
    } catch (err: any) {
      error(err.message || 'Failed to delete expense');
    }
  };

  const isOver = budgetData.isOverBudget;
  const remaining = budgetData.remainingBudget;

  return (
    <div className="space-y-8">
      {/* Alert if Over Budget */}
      {isOver && (
        <div className="flex items-center gap-3 rounded-2xl bg-rose-50 border border-rose-200 p-4 text-rose-800 animate-in fade-in">
          <AlertTriangle className="h-6 w-6 text-rose-600 flex-shrink-0" />
          <div className="flex-1">
            <h4 className="text-sm font-bold">Estimated trip costs exceed your target budget!</h4>
            <p className="text-xs text-rose-700 mt-0.5">
              Current estimated spending of {formatCurrency(budgetData.totalEstimatedCost)} is{' '}
              {formatCurrency(Math.abs(remaining))} over your budget limit of {formatCurrency(budgetData.totalBudget)}.
            </p>
          </div>
        </div>
      )}

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Budget */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Budget
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <PiggyBank className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            {isEditingBudget ? (
              <div className="flex items-center gap-1.5 w-full">
                <input
                  type="number"
                  value={newBudget}
                  onChange={(e) => setNewBudget(Number(e.target.value))}
                  className="w-28 rounded-lg border border-slate-300 px-2 py-1 text-sm font-bold focus:outline-none focus:border-emerald-500"
                />
                <Button size="sm" variant="primary" onClick={handleSaveBudget} loading={savingBudget} className="text-xs py-1 px-2">
                  Save
                </Button>
              </div>
            ) : (
              <>
                <p className="text-2xl font-black text-slate-900">
                  {formatCurrency(budgetData.totalBudget)}
                </p>
                <button
                  onClick={() => setIsEditingBudget(true)}
                  className="text-xs text-emerald-600 hover:underline font-semibold"
                >
                  Edit
                </button>
              </>
            )}
          </div>
        </div>

        {/* Card 2: Estimated Cost */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Est. Total Cost
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Receipt className="h-4 w-4" />
            </div>
          </div>
          <p className={`text-2xl font-black mt-3 ${isOver ? 'text-rose-600' : 'text-slate-900'}`}>
            {formatCurrency(budgetData.totalEstimatedCost)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {budgetData.percentUsed}% of budget allocated
          </p>
        </div>

        {/* Card 3: Remaining Balance */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Remaining Balance
            </span>
            <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${isOver ? 'bg-rose-50 text-rose-600' : 'bg-teal-50 text-teal-600'}`}>
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <p className={`text-2xl font-black mt-3 ${isOver ? 'text-rose-600' : 'text-emerald-700'}`}>
            {formatCurrency(remaining)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {isOver ? 'Over budget' : 'Under budget'}
          </p>
        </div>

        {/* Card 4: Daily Average */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Avg Daily Cost
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-3">
            {formatCurrency(budgetData.averageDailyCost)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Across {budgetData.totalDays} trip {budgetData.totalDays === 1 ? 'day' : 'days'}
          </p>
        </div>
      </div>

      {/* Interactive Charts (Donut + Daily Bar) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Category Distribution (Pie / Donut) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h4 className="text-base font-bold text-slate-900 mb-1">Expenses by Category</h4>
          <p className="text-xs text-slate-500 mb-4">
            Accommodation, Activities, Transportation, Meals & Other.
          </p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={budgetData.categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="amount"
                  nameKey="name"
                >
                  {budgetData.categoryBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) => [formatCurrency(Number(value)), 'Estimated Cost']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Daily Expenses Bar Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h4 className="text-base font-bold text-slate-900 mb-1">Daily Expense Breakdown</h4>
          <p className="text-xs text-slate-500 mb-4">
            Day-by-day expenditure schedule throughout the trip.
          </p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetData.dailyExpenses}>
                <XAxis dataKey="formattedDate" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `$${val}`} />
                <Tooltip
                  formatter={(value: any) => [formatCurrency(Number(value)), 'Daily Cost']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="total" name="Total Daily Cost" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Custom Recorded Expenses List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h4 className="text-base font-bold text-slate-900">Custom Recorded Expenses</h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Add external bookings, flights, insurance, dining, or shopping costs.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setIsAddExpenseOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Custom Expense
          </Button>
        </div>

        <div className="pt-4">
          {budgetData.expenses && budgetData.expenses.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {budgetData.expenses.map((exp) => (
                <div key={exp.id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full">
                        {exp.category}
                      </span>
                      <h5 className="text-sm font-bold text-slate-900">{exp.title}</h5>
                    </div>
                    {exp.notes && <p className="text-xs text-slate-500 mt-0.5">{exp.notes}</p>}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-slate-900">
                      {formatCurrency(exp.amount)}
                    </span>
                    <button
                      onClick={() => handleDeleteExpense(exp.id)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Delete expense"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6 text-center text-xs text-slate-500 italic">
              No custom expenses recorded yet. Click "Add Custom Expense" above to record flights or reservations.
            </div>
          )}
        </div>
      </div>

      {/* Add Expense Modal */}
      <AddExpenseModal
        tripId={trip.id}
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        onSuccess={() => {
          success('Expense added successfully!');
          onRefresh();
        }}
      />
    </div>
  );
};
