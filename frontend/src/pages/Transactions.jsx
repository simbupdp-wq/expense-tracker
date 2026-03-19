import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import TransactionList from '../components/TransactionList';
import AddTransactionModal from '../components/AddTransactionModal';
import { useTransactions } from '../hooks/useTransactions';
import { Plus, Filter, Loader2 } from 'lucide-react';

export default function Transactions() {
  const { transactions, loading, fetchTransactions, addTransaction, deleteTransaction } = useTransactions();
  const [modalOpen, setModalOpen] = useState(false);
  const [filterType, setFilterType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleFilter = () => {
    fetchTransactions({ type: filterType || undefined, startDate: startDate || undefined, endDate: endDate || undefined });
  };

  const clearFilters = () => {
    setFilterType('');
    setStartDate('');
    setEndDate('');
    fetchTransactions();
  };

  const handleAdd = async (txn) => {
    const ok = await addTransaction(txn);
    if (ok) fetchTransactions({ type: filterType || undefined, startDate: startDate || undefined, endDate: endDate || undefined });
    return ok;
  };

  return (
    <div className="flex min-h-screen bg-lavender">
      <Sidebar />

      <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pl-12 lg:pl-0">
          <h1 className="text-2xl font-bold text-text-primary">Transactions</h1>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-accent text-white text-sm font-medium hover:bg-purple-dark transition-all duration-200 shadow-lg shadow-purple-accent/25"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Transaction</span>
          </button>
        </div>

        {/* Filters */}
        <div className="card p-4 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-purple-accent" />
            <span className="text-sm font-semibold text-text-primary">Filters</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 rounded-xl border border-border bg-lavender-light text-sm focus:border-purple-accent focus:ring-2 focus:ring-purple-accent/20 outline-none transition-all duration-200"
            >
              <option value="">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-4 py-2 rounded-xl border border-border bg-lavender-light text-sm focus:border-purple-accent focus:ring-2 focus:ring-purple-accent/20 outline-none transition-all duration-200"
              placeholder="Start date"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-4 py-2 rounded-xl border border-border bg-lavender-light text-sm focus:border-purple-accent focus:ring-2 focus:ring-purple-accent/20 outline-none transition-all duration-200"
              placeholder="End date"
            />
            <button
              onClick={handleFilter}
              className="px-5 py-2 rounded-xl bg-purple-accent text-white text-sm font-medium hover:bg-purple-dark transition-all duration-200"
            >
              Apply
            </button>
            <button
              onClick={clearFilters}
              className="px-5 py-2 rounded-xl bg-lavender text-text-secondary text-sm font-medium hover:bg-lavender-light transition-all duration-200"
            >
              Clear
            </button>
          </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 text-purple-accent animate-spin" />
          </div>
        ) : (
          <TransactionList
            transactions={transactions}
            onDelete={deleteTransaction}
            showDelete
          />
        )}
      </main>

      <AddTransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAdd}
      />
    </div>
  );
}
