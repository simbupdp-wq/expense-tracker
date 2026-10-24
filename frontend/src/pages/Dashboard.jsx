import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useDashboard } from '../hooks/useDashboard';
import { useTransactions } from '../hooks/useTransactions';
import Sidebar from '../components/Sidebar';
import ExpenseChart from '../components/ExpenseChart';
import CategoryGrid from '../components/CategoryGrid';
import TransactionList from '../components/TransactionList';
import AddTransactionModal from '../components/AddTransactionModal';
import { formatCurrency } from '../utils/formatCurrency';
import { Plus, TrendingUp, TrendingDown, Wallet, Target, Loader2, AlertTriangle, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

function StatCard({ label, value, sub, subPositive, icon: Icon, iconBg, valueColor }) {
  return (
    <div className="card p-4 sm:p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</p>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className={`text-2xl font-bold ${valueColor || 'text-gray-900 dark:text-white'}`}>{value}</p>
      {sub && (
        <p className={`text-xs font-medium ${subPositive ? 'text-green-600 dark:text-green-400' : 'text-gray-400 dark:text-gray-500'}`}>
          {sub}
        </p>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { displayName } = useAuth();
  const { stats, loading: statsLoading, error: statsError, refreshStats } = useDashboard();
  const { addTransaction } = useTransactions();
  const [modalOpen, setModalOpen] = useState(false);

  const handleAddTransaction = async (txn) => {
    const ok = await addTransaction(txn);
    if (ok) refreshStats();
    return ok;
  };

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const budgetPct = stats?.monthly_budget > 0
    ? Math.min((stats.monthly_expense / stats.monthly_budget) * 100, 100)
    : 0;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 sm:px-6 lg:px-8 pt-5 pb-0 pl-16 lg:pl-8">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              {greeting()}, {displayName}!
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Stay consistent. Small steps make big progress.
            </p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="btn-brand flex items-center gap-2 px-4 py-2.5 text-sm flex-shrink-0"
            aria-label="Add a new transaction"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Add Transaction</span>
          </button>
        </div>

        <div className="px-5 sm:px-6 lg:px-8 py-5 space-y-5">
          {statsLoading ? (
            <div className="flex items-center justify-center h-64" role="status" aria-label="Loading dashboard">
              <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
            </div>
          ) : statsError ? (
            <div className="card p-6 flex flex-col items-center gap-3 text-center" role="alert">
              <AlertTriangle className="w-10 h-10 text-amber-500" />
              <p className="text-base font-semibold text-gray-900 dark:text-white">Could not load dashboard</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{statsError}</p>
              <button onClick={refreshStats} className="btn-brand px-5 py-2 text-sm mt-1">Retry</button>
            </div>
          ) : (
            <>
              {/* 4 Summary cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <StatCard
                  label="Available Balance"
                  value={formatCurrency(stats?.balance ?? 0)}
                  sub={stats?.balance >= 0 ? 'Cumulative all-time' : 'Negative balance'}
                  subPositive={stats?.balance >= 0}
                  icon={Wallet}
                  iconBg="bg-green-100 dark:bg-green-500/15 text-green-600 dark:text-green-400"
                />
                <StatCard
                  label="Monthly Income"
                  value={formatCurrency(stats?.monthly_income ?? 0)}
                  sub="This month"
                  subPositive
                  icon={TrendingUp}
                  iconBg="bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400"
                  valueColor="text-green-600 dark:text-green-400"
                />
                <StatCard
                  label="Monthly Expenses"
                  value={formatCurrency(stats?.monthly_expense ?? 0)}
                  sub="This month"
                  subPositive={false}
                  icon={TrendingDown}
                  iconBg="bg-red-100 dark:bg-red-500/15 text-red-500 dark:text-red-400"
                  valueColor="text-red-500 dark:text-red-400"
                />
                <div className="card p-4 sm:p-5 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Monthly Budget</p>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400">
                      <Target className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(stats?.monthly_budget ?? 0)}</p>
                  {stats?.monthly_budget > 0 ? (
                    <>
                      <div className="w-full h-1.5 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${budgetPct >= 100 ? 'bg-red-500' : 'bg-green-500'}`}
                          style={{ width: `${budgetPct}%` }}
                          role="progressbar"
                          aria-valuenow={budgetPct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`Budget used: ${budgetPct.toFixed(0)}%`}
                        />
                      </div>
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        {budgetPct.toFixed(0)}% used · {formatCurrency(Math.max(0, (stats?.monthly_budget ?? 0) - (stats?.monthly_expense ?? 0)))} remaining
                      </p>
                    </>
                  ) : (
                    <Link to="/wallet" className="text-xs text-green-600 dark:text-green-400 font-medium hover:underline">Set budget →</Link>
                  )}
                </div>
              </div>

              {/* Main 2-column layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left — Expense Overview + Recent Transactions */}
                <div className="lg:col-span-5 space-y-5">
                  <CategoryGrid categories={stats?.category_breakdown ?? {}} />
                  <div className="card p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Recent Transactions</h2>
                      <Link to="/transactions" className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 font-medium hover:underline">
                        View All <ChevronRight className="w-3 h-3" aria-hidden="true" />
                      </Link>
                    </div>
                    <TransactionList transactions={stats?.recent_transactions ?? []} />
                  </div>
                </div>

                {/* Right — Spending Trend chart */}
                <div className="lg:col-span-7 space-y-5">
                  <ExpenseChart data={stats?.daily_chart ?? []} monthlyExpenses={stats?.monthly_expenses ?? []} />
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <AddTransactionModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleAddTransaction} />
    </div>
  );
}
