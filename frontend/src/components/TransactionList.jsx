import { ArrowDownRight, ArrowUpRight, Trash2, Pencil } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import { capitalize } from '../utils/categories';

export default function TransactionList({ transactions = [], onDelete, onEdit, showDelete = false, showEdit = false }) {
  const formatDate = (dateStr) => {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch { return dateStr; }
  };

  if (transactions.length === 0) {
    return (
      <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8">No transactions yet.</p>
    );
  }

  return (
    <ul className="space-y-0.5" role="list" aria-label="Transaction list">
      {transactions.map((t) => (
        <li
          key={t.id}
          className="flex items-center justify-between py-3 px-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-150 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                t.type === 'income'
                  ? 'bg-green-100 dark:bg-green-500/15 text-green-600 dark:text-green-400'
                  : 'bg-red-100 dark:bg-red-500/15 text-red-500 dark:text-red-400'
              }`}
              aria-hidden="true"
            >
              {t.type === 'income'
                ? <ArrowUpRight className="w-4 h-4" />
                : <ArrowDownRight className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {capitalize(t.category || t.title || 'Transaction')}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formatDate(t.date)} &middot; {capitalize(t.type)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            <span
              className={`text-sm font-bold tabular-nums ${
                t.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'
              }`}
            >
              {t.type === 'income' ? '+' : '−'}{formatCurrency(t.amount)}
            </span>

            {showEdit && onEdit && (
              <button
                onClick={() => onEdit(t)}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/10 text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-all duration-200 ml-1"
                aria-label={`Edit ${capitalize(t.category || t.title)}`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            {showDelete && onDelete && (
              <button
                onClick={() => onDelete(t.id)}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-all duration-200"
                aria-label={`Delete ${capitalize(t.category || t.title)}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
