export default function BudgetProgress({ budget = 0, spent = 0 }) {
  const formatCurrency = (n) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const isOver = spent > budget && budget > 0;

  return (
    <div className="card p-6">
      <h3 className="text-base font-semibold text-text-primary mb-4">Budget Overview</h3>

      <div className="flex justify-between items-end mb-3">
        <div>
          <p className="text-[10px] text-text-muted uppercase tracking-wider">Spent</p>
          <p className={`text-2xl font-bold ${isOver ? 'text-expense' : 'text-text-primary'}`}>
            {formatCurrency(spent)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-text-muted uppercase tracking-wider">Budget</p>
          <p className="text-2xl font-bold text-purple-accent">{formatCurrency(budget)}</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-3 bg-lavender rounded-full overflow-hidden mb-2">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            isOver ? 'bg-expense' : 'bg-gradient-to-r from-purple-accent to-purple-light'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex justify-between">
        <span className="text-xs text-text-muted">{pct.toFixed(0)}% used</span>
        <span className={`text-xs font-medium ${isOver ? 'text-expense' : 'text-income'}`}>
          {isOver
            ? `Over by ${formatCurrency(spent - budget)}`
            : `${formatCurrency(budget - spent)} remaining`}
        </span>
      </div>
    </div>
  );
}
