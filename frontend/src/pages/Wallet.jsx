import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import BudgetProgress from '../components/BudgetProgress';
import { useDashboard } from '../hooks/useDashboard';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Loader2, Save } from 'lucide-react';

export default function Wallet() {
  const { stats, loading, refreshStats } = useDashboard();
  const [budget, setBudget] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (stats) {
      setBudget(String(stats.monthly_budget || ''));
    }
  }, [stats]);

  const handleSave = async (e) => {
    e.preventDefault();
    const val = parseFloat(budget);
    if (isNaN(val) || val < 0) {
      toast.error('Please enter a valid budget amount');
      return;
    }

    setSaving(true);
    try {
      await api.put('/profile/budget', { monthly_budget: val });
      toast.success('Budget updated!');
      refreshStats();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-lavender">
      <Sidebar />

      <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
        <h1 className="text-2xl font-bold text-text-primary mb-6 pl-12 lg:pl-0">Wallet</h1>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 text-purple-accent animate-spin" />
          </div>
        ) : (
          <div className="max-w-lg space-y-6">
            <BudgetProgress
              budget={stats?.monthly_budget ?? 0}
              spent={stats?.monthly_expense ?? 0}
            />

            <div className="card p-6">
              <h3 className="text-base font-semibold text-text-primary mb-4">Set Monthly Budget</h3>
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Budget Amount ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-lavender-light text-sm focus:border-purple-accent focus:ring-2 focus:ring-purple-accent/20 outline-none transition-all duration-200"
                    placeholder="e.g. 2000"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-purple-accent text-white font-semibold text-sm hover:bg-purple-dark transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-purple-accent/25"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving…
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Budget
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="card p-5 text-center">
                <p className="text-[10px] text-text-muted uppercase tracking-wider mb-1">Monthly Income</p>
                <p className="text-xl font-bold text-income">
                  ${(stats?.monthly_income ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="card p-5 text-center">
                <p className="text-[10px] text-text-muted uppercase tracking-wider mb-1">Monthly Expenses</p>
                <p className="text-xl font-bold text-expense">
                  ${(stats?.monthly_expense ?? 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
