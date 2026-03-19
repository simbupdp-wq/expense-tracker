import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useDashboard } from '../hooks/useDashboard';
import { useTransactions } from '../hooks/useTransactions';
import Sidebar from '../components/Sidebar';
import BalanceCard from '../components/BalanceCard';
import ExpenseChart from '../components/ExpenseChart';
import CategoryGrid from '../components/CategoryGrid';
import TransactionList from '../components/TransactionList';
import AddTransactionModal from '../components/AddTransactionModal';
import { Plus, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const { stats, loading: statsLoading, refreshStats } = useDashboard();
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

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  return (
    <div className="flex min-h-screen bg-lavender">
      <Sidebar />

      <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 pl-12 lg:pl-0">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">
              {greeting()}, {displayName}!
            </h1>
            <p className="text-sm text-text-muted mt-1">Here's what's happening with your finances.</p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-accent text-white text-sm font-medium hover:bg-purple-dark transition-all duration-200 shadow-lg shadow-purple-accent/25"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Transaction</span>
          </button>
        </div>

        {statsLoading ? (
          <div className="flex items-center justify-center h-96">
            <Loader2 className="w-8 h-8 text-purple-accent animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left column */}
            <div className="lg:col-span-5 space-y-6">
              <BalanceCard
                balance={stats?.balance ?? 0}
                monthlyIncome={stats?.monthly_income ?? 0}
                monthlyBudget={stats?.monthly_budget ?? 0}
                monthlyExpense={stats?.monthly_expense ?? 0}
              />
              <TransactionList transactions={stats?.recent_transactions ?? []} />
            </div>

            {/* Right column */}
            <div className="lg:col-span-7 space-y-6">
              <ExpenseChart data={stats?.daily_chart ?? []} />
              <CategoryGrid categories={stats?.category_breakdown ?? {}} />
            </div>
          </div>
        )}
      </main>

      <AddTransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAddTransaction}
      />
    </div>
  );
}
