import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import TransactionList from '../components/TransactionList';
import AddTransactionModal from '../components/AddTransactionModal';
import GlassSelect from '../components/GlassSelect';
import { useTransactions } from '../hooks/useTransactions';
import { Plus, Search, Loader2, SlidersHorizontal } from 'lucide-react';

const TYPE_OPTIONS = ['All', 'Income', 'Expense'];

export default function Transactions() {
  const { transactions, loading, fetchTransactions, addTransaction, editTransaction, deleteTransaction } = useTransactions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const filters = {};
    if (filterType !== 'All') filters.type = filterType.toLowerCase();
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    fetchTransactions(filters);
  }, [filterType, startDate, endDate, fetchTransactions]);

  const filtered = transactions.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (t.title || '').toLowerCase().includes(q) ||
      (t.category || '').toLowerCase().includes(q)
    );
  });

  const handleAdd = async (txn) => {
    const ok = await addTransaction(txn);
    if (ok) setModalOpen(false);
    return ok;
  };

  const handleEdit = async (txn, id) => {
    const ok = await editTransaction(id, txn);
    if (ok) { setEditData(null); setModalOpen(false); }
    return ok;
  };

  const openEdit = (t) => { setEditData(t); setModalOpen(true); };
  const openAdd  = () => { setEditData(null); setModalOpen(true); };

  const clearFilters = () => { setFilterType('All'); setStartDate(''); setEndDate(''); setSearch(''); };
  const hasFilters = filterType !== 'All' || startDate || endDate || search;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 sm:px-6 lg:px-8 pt-5 pb-0 pl-16 lg:pl-8">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Transactions</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
              {hasFilters ? ' matching filters' : ' total'}
            </p>
          </div>
          <button onClick={openAdd} className="btn-brand flex items-center gap-2 px-4 py-2.5 text-sm flex-shrink-0" aria-label="Add transaction">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Add Transaction</span>
          </button>
        </div>

        <div className="px-5 sm:px-6 lg:px-8 py-5 space-y-4">
          {/* Search + Filters */}
          <div className="card p-4 space-y-3">
            {/* Search row */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" aria-hidden="true" />
              <input
                type="search"
                placeholder="Search by title or category…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="field pl-9"
                aria-label="Search transactions"
              />
            </div>

            {/* Filter row */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" /> Filters
              </div>
              <div className="w-36">
                <GlassSelect
                  options={TYPE_OPTIONS}
                  value={filterType}
                  onChange={setFilterType}
                  placeholder="Type"
                />
              </div>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="field w-36 text-xs"
                aria-label="Filter from date"
                title="From date"
              />
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="field w-36 text-xs"
                aria-label="Filter to date"
                title="To date"
              />
              {hasFilters && (
                <button onClick={clearFilters} className="text-xs text-green-600 dark:text-green-400 font-medium hover:underline">
                  Clear all
                </button>
              )}
            </div>
          </div>

          {/* Transaction list */}
          <div className="card p-4 sm:p-5">
            {loading ? (
              <div className="flex items-center justify-center h-40" role="status" aria-label="Loading transactions">
                <Loader2 className="w-7 h-7 text-green-500 animate-spin" />
              </div>
            ) : (
              <TransactionList
                transactions={filtered}
                onDelete={deleteTransaction}
                onEdit={openEdit}
                showDelete
                showEdit
              />
            )}
          </div>
        </div>
      </main>

      <AddTransactionModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditData(null); }}
        onSubmit={editData ? handleEdit : handleAdd}
        editData={editData}
      />
    </div>
  );
}
