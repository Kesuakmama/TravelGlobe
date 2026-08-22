import React, { useState } from 'react';
import { Dialog } from '../ui/Dialog';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { api } from '../../services/api';

interface AddExpenseModalProps {
  tripId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  tripId,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'Transportation' | 'Accommodation' | 'Activities' | 'Meals' | 'Other'>('Transportation');
  const [amount, setAmount] = useState<number>(0);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount) {
      setError('Please provide title and amount');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await api.addExpense(tripId, {
        title,
        category,
        amount: Number(amount),
        date: new Date(date).toISOString(),
        notes: notes || null,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to add expense');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Add Custom Expense"
      description="Record flights, meals, reservations, or miscellaneous items."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl">{error}</p>}

        <Input
          label="Expense Title"
          placeholder="e.g. Flight Tickets, Seafood Dinner, Subway Pass"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="Transportation">🚆 Transportation</option>
              <option value="Accommodation">🏨 Accommodation</option>
              <option value="Activities">🎟️ Activities</option>
              <option value="Meals">🍽️ Meals & Dining</option>
              <option value="Other">💼 Other Expenses</option>
            </select>
          </div>

          <Input
            label="Amount ($)"
            type="number"
            min="1"
            step="1"
            placeholder="100"
            value={amount || ''}
            onChange={(e) => setAmount(Number(e.target.value))}
            required
          />
        </div>

        <Input
          label="Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <Input
          label="Notes (Optional)"
          placeholder="e.g. Booking ref #AB123"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button variant="outline" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" loading={submitting}>
            Save Expense
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
