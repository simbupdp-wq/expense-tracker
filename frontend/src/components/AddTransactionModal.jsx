import { useState } from 'react';
import { X } from 'lucide-react';

const categories = [
  'Internet',
  'Groceries',
  'Laundry',
  'Services',
  'Miscellaneous',
  'Outings',
  'Car',
  'Work',
  'Other',
];

export default function AddTransactionModal({ isOpen, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: '',
    amount: '',
    category: categories[0],
    type: 'expense',
    date: new Date().toISOString().split('T')[0],
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.amount || Number(form.amount) <= 0) e.amount = 'Amount must be a positive number';
    if (!form.category) e.category = 'Category is required';
    if (!form.date) e.date = 'Date is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const success = await onSubmit({
      ...form,
      amount: parseFloat(form.amount),
    });
    setSubmitting(false);

    if (success) {
      setForm({
        title: '',
        amount: '',
        category: categories[0],
        type: 'expense',
        date: new Date().toISOString().split('T')[0],
      });
      onClose();
    }
  };

  const inputClass = (field) =>
    `w-full px-4 py-2.5 rounded-xl border text-sm transition-all duration-200 outline-none ${
      errors[field]
        ? 'border-expense bg-red-50 focus:ring-2 focus:ring-expense/30'
        : 'border-border bg-lavender-light focus:border-purple-accent focus:ring-2 focus:ring-purple-accent/20'
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-text-primary">Add Transaction</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-lavender text-text-muted transition-colors duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Title</label>
            <input
              type="text"
              className={inputClass('title')}
              placeholder="e.g. Grocery shopping"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            {errors.title && <p className="text-xs text-expense mt-1">{errors.title}</p>}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Amount ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className={inputClass('amount')}
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
            {errors.amount && <p className="text-xs text-expense mt-1">{errors.amount}</p>}
          </div>

          {/* Type */}
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Type</label>
            <div className="flex gap-2">
              {['expense', 'income'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm({ ...form, type: t })}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    form.type === t
                      ? t === 'expense'
                        ? 'bg-expense text-white shadow-md'
                        : 'bg-income text-white shadow-md'
                      : 'bg-lavender-light text-text-secondary hover:bg-lavender'
                  }`}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Category</label>
            <select
              className={inputClass('category')}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.category && <p className="text-xs text-expense mt-1">{errors.category}</p>}
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Date</label>
            <input
              type="date"
              className={inputClass('date')}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            {errors.date && <p className="text-xs text-expense mt-1">{errors.date}</p>}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-purple-accent text-white font-semibold text-sm hover:bg-purple-dark transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-purple-accent/25"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Saving…
              </span>
            ) : (
              'Add Transaction'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
