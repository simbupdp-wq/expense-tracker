import { useState, useEffect } from 'react';
import { X, DollarSign, Calendar, Tag, FileText, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import GlassSelect from './GlassSelect';

const INCOME_CATS = ['Salary', 'Bonus', 'Gift', 'Freelance', 'Investment', 'Pocket Money', 'Other'];
const EXPENSE_CATS = [
  'Groceries', 'Rent', 'Food', 'Transport', 'Bills', 'Shopping', 'Health',
  'Entertainment', 'Internet', 'Laundry', 'Car', 'Outings', 'Services', 'Miscellaneous', 'Other',
];

const defaultForm = { type: 'expense', category: '', amount: '', date: '', title: '' };

export default function AddTransactionModal({ isOpen, onClose, onSubmit, editData = null }) {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const isEdit = !!editData;

  useEffect(() => {
    if (isOpen) {
      if (editData) {
        setForm({
          type: editData.type || 'expense',
          category: editData.category || '',
          amount: String(editData.amount || ''),
          date: editData.date || '',
          title: editData.title || '',
        });
      } else {
        setForm({ ...defaultForm, date: new Date().toISOString().split('T')[0] });
      }
    }
  }, [isOpen, editData]);

  if (!isOpen) return null;

  const categories = form.type === 'income' ? INCOME_CATS : EXPENSE_CATS;

  const set = (key, val) => {
    setForm((prev) => {
      const next = { ...prev, [key]: val };
      if (key === 'type') next.category = '';
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!form.category || !form.amount || isNaN(amount) || amount <= 0 || !form.date) return;
    setLoading(true);
    const ok = await onSubmit({
      type: form.type,
      category: form.category,
      amount,
      date: form.date,
      title: form.title || form.category,
    }, editData?.id);
    setLoading(false);
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="card w-full max-w-sm p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 id="modal-title" className="text-base font-bold text-gray-900 dark:text-white">
            {isEdit ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Type toggle */}
        <div className="flex items-center gap-2 mb-4 p-1 bg-gray-100 dark:bg-white/8 rounded-xl">
          {['expense', 'income'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => set('type', t)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                form.type === t
                  ? t === 'expense'
                    ? 'bg-red-500 text-white shadow-sm'
                    : 'bg-green-500 text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
              aria-pressed={form.type === t}
            >
              {t === 'expense' ? <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" /> : <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />}
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          {/* Category */}
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              <Tag className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />Category
            </label>
            <GlassSelect
              options={categories}
              value={form.category}
              onChange={(v) => set('category', v)}
              placeholder="Select category"
            />
          </div>

          {/* Amount */}
          <div>
            <label htmlFor="txn-amount" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              <DollarSign className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />Amount (₹)
            </label>
            <input
              id="txn-amount"
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={(e) => set('amount', e.target.value)}
              placeholder="0.00"
              required
              className="field"
            />
          </div>

          {/* Description (optional title) */}
          <div>
            <label htmlFor="txn-title" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              <FileText className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />Description (optional)
            </label>
            <input
              id="txn-title"
              type="text"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="E.g. Monthly rent, Lunch..."
              className="field"
            />
          </div>

          {/* Date */}
          <div>
            <label htmlFor="txn-date" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              <Calendar className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />Date
            </label>
            <input
              id="txn-date"
              type="date"
              value={form.date}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => set('date', e.target.value)}
              required
              className="field"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !form.category || !form.amount || !form.date}
            className="btn-brand w-full py-2.5 mt-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Transaction'}
          </button>
        </form>
      </div>
    </div>
  );
}
