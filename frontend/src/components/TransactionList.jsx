import { ArrowDownRight, ArrowUpRight, Trash2 } from 'lucide-react';

export default function TransactionList({ transactions = [], onDelete, showDelete = false }) {
  const formatCurrency = (n) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (transactions.length === 0) {
    return (
      <div className="card p-6">
        <h3 className="text-base font-semibold text-text-primary mb-4">Recent Payments</h3>
        <p className="text-sm text-text-muted text-center py-6">No transactions yet.</p>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h3 className="text-base font-semibold text-text-primary mb-4">Recent Payments</h3>
      <div className="space-y-1">
        {transactions.map((t) => (
          <div
            key={t.id}
            className="flex items-center justify-between py-3 px-2 rounded-xl hover:bg-lavender-light transition-all duration-200 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  t.type === 'income'
                    ? 'bg-green-50 text-income'
                    : 'bg-red-50 text-expense'
                }`}
              >
                {t.type === 'income' ? (
                  <ArrowUpRight className="w-4 h-4" />
                ) : (
                  <ArrowDownRight className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-text-primary truncate">{t.title}</p>
                <p className="text-xs text-text-muted">
                  {formatDate(t.date)} · {t.category}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <span
                className={`text-sm font-bold ${
                  t.type === 'income' ? 'text-income' : 'text-expense'
                }`}
              >
                {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}
              </span>

              {showDelete && onDelete && (
                <button
                  onClick={() => onDelete(t.id)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50 text-text-muted hover:text-expense transition-all duration-200"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
