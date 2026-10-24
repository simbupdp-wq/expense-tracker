import { formatCurrency } from '../utils/formatCurrency';

export default function BudgetProgress({ budget = 0, spent = 0 }) {
  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const isOver = spent > budget && budget > 0;

  return (
    <div className="card p-5 sm:p-6">
      <h3 className="text-sm sm:text-base font-semibold text-white mb-4">Budget Overview</h3>
      <div className="flex justify-between items-end mb-3">
        <div>
          <p className="text-[10px] text-gray-400 uppercase tracking-wider">Spent</p>
          <p className={`text-xl sm:text-2xl font-bold ${isOver ? 'text-red-400' : 'text-white'}`}>{formatCurrency(spent)}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-gray-400 uppercase tracking-wider">Budget</p>
          <p className="text-xl sm:text-2xl font-bold text-purple-light">{formatCurrency(budget)}</p>
        </div>
      </div>
      <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden mb-2">
        <div className={`h-full rounded-full transition-all duration-700 ease-out ${isOver ? 'bg-red-400' : 'bg-gradient-to-r from-purple-accent to-purple-light'}`}
          style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-between">
        <span className="text-xs text-gray-400">{pct.toFixed(0)}% used</span>
        <span className={`text-xs font-medium ${isOver ? 'text-red-400' : 'text-emerald-400'}`}>
          {isOver ? `Over by ${formatCurrency(spent - budget)}` : `${formatCurrency(budget - spent)} remaining`}
        </span>
      </div>
    </div>
  );
}
