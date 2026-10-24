import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { useDashboard } from '../hooks/useDashboard';
import { formatCurrency } from '../utils/formatCurrency';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Wallet as WalletIcon, TrendingUp, TrendingDown, Target, Loader2, AlertTriangle, Pencil, Check, X } from 'lucide-react';

export default function Wallet() {
  const { stats, loading, error, refreshStats } = useDashboard();
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');
  const [saving, setSaving] = useState(false);

  const openEdit = () => {
    setBudgetInput(String(stats?.monthly_budget || ''));
    setEditingBudget(true);
  };

  const saveBudget = async () => {
    const val = parseFloat(budgetInput);
    if (isNaN(val) || val < 0) { toast.error('Enter a valid budget amount'); return; }
    setSaving(true);
    try {
      await api.put('/profile/budget', { monthly_budget: val });
      toast.success('Budget updated');
      refreshStats();
      setEditingBudget(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const budgetPct = stats?.monthly_budget > 0
    ? Math.min((stats.monthly_expense / stats.monthly_budget) * 100, 100)
    : 0;
  const remaining = Math.max(0, (stats?.monthly_budget || 0) - (stats?.monthly_expense || 0));

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="px-5 sm:px-6 lg:px-8 pt-5 pb-0 pl-16 lg:pl-8">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Wallet</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Your financial snapshot</p>
        </div>

        <div className="px-5 sm:px-6 lg:px-8 py-5 space-y-5">
          {loading ? (
            <div className="flex items-center justify-center h-64" role="status" aria-label="Loading wallet">
              <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
            </div>
          ) : error ? (
            <div className="card p-6 flex flex-col items-center gap-3 text-center" role="alert">
              <AlertTriangle className="w-10 h-10 text-amber-500" />
              <p className="text-base font-semibold text-gray-900 dark:text-white">Could not load wallet</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{error}</p>
              <button onClick={refreshStats} className="btn-brand px-5 py-2 text-sm mt-1">Retry</button>
            </div>
          ) : (
            <>
              {/* Available Balance hero card */}
              <div className="card p-6 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-500/15 flex items-center justify-center text-green-600 dark:text-green-400">
                    <WalletIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Available Balance</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-0.5">{formatCurrency(stats?.balance ?? 0)}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  Cumulative total across all time — income minus expenses. Carries forward month to month.
                </p>
              </div>

              {/* Monthly snapshot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="card p-5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-500/15 flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">This Month — Income</p>
                    <p className="text-xl font-bold text-green-600 dark:text-green-400">{formatCurrency(stats?.monthly_income ?? 0)}</p>
                  </div>
                </div>
                <div className="card p-5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-500/15 flex items-center justify-center text-red-500 dark:text-red-400">
                    <TrendingDown className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">This Month — Expenses</p>
                    <p className="text-xl font-bold text-red-500 dark:text-red-400">{formatCurrency(stats?.monthly_expense ?? 0)}</p>
                  </div>
                </div>
              </div>

              {/* Budget */}
              <div className="card p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-500/15 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <Target className="w-4 h-4" />
                    </div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Monthly Budget</p>
                  </div>
                  {!editingBudget ? (
                    <button
                      onClick={openEdit}
                      className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400 font-medium hover:underline"
                      aria-label="Edit monthly budget"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      {stats?.monthly_budget ? 'Edit' : 'Set Budget'}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={budgetInput}
                        onChange={(e) => setBudgetInput(e.target.value)}
                        className="field w-32 text-sm py-1.5"
                        placeholder="Amount"
                        autoFocus
                        aria-label="Monthly budget amount"
                      />
                      <button
                        onClick={saveBudget}
                        disabled={saving}
                        className="btn-brand p-2 disabled:opacity-50"
                        aria-label="Save budget"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingBudget(false)}
                        className="btn-ghost p-2"
                        aria-label="Cancel budget edit"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {stats?.monthly_budget > 0 ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">Spent</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(stats.monthly_expense)}</span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${budgetPct >= 100 ? 'bg-red-500' : budgetPct >= 80 ? 'bg-amber-500' : 'bg-green-500'}`}
                        style={{ width: `${budgetPct}%` }}
                        role="progressbar"
                        aria-valuenow={budgetPct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Budget used: ${budgetPct.toFixed(0)}%`}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-medium ${budgetPct >= 100 ? 'text-red-500' : 'text-gray-400 dark:text-gray-500'}`}>
                        {budgetPct.toFixed(0)}% used
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">
                        {formatCurrency(remaining)} remaining of {formatCurrency(stats.monthly_budget)}
                      </span>
                    </div>
                    {budgetPct >= 100 && (
                      <p className="text-xs text-red-500 dark:text-red-400 font-medium mt-1">
                        ⚠ You have exceeded your monthly budget.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 dark:text-gray-500 py-2">No budget set. Click "Set Budget" above to track your spending against a target.</p>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
