import {
  Wifi, ShoppingCart, Shirt, Wrench, HelpCircle, UtensilsCrossed, Car, Briefcase,
  Home, CookingPot, DollarSign, Gift, Laptop, TrendingUp, Bus, FileText, Heart,
  Tv, ShoppingBag, Coins, Gamepad2,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import { capitalize } from '../utils/categories';

const categoryIcons = {
  Internet: Wifi, Groceries: ShoppingCart, Laundry: Shirt, Services: Wrench,
  Miscellaneous: HelpCircle, Outings: UtensilsCrossed, Car: Car, Work: Briefcase,
  Rent: Home, Food: CookingPot, Transport: Bus, Bills: FileText, Shopping: ShoppingBag,
  Health: Heart, Entertainment: Gamepad2,
  Salary: DollarSign, Bonus: TrendingUp, Gift: Gift, Freelance: Laptop,
  Investment: TrendingUp, 'Pocket Money': Coins, Other: HelpCircle,
};

const categoryColors = {
  Internet: '#3b82f6', Groceries: '#10b981', Laundry: '#06b6d4',
  Services: '#f59e0b', Miscellaneous: '#ec4899', Outings: '#f97316',
  Car: '#6366f1', Rent: '#f43f5e', Food: '#eab308', Transport: '#0ea5e9',
  Bills: '#ef4444', Shopping: '#a855f7', Health: '#14b8a6',
  Entertainment: '#8b5cf6', Salary: '#22c55e', Bonus: '#84cc16',
  Gift: '#f472b6', Freelance: '#22d3ee', Investment: '#34d399',
  'Pocket Money': '#fbbf24', Other: '#9ca3af',
};

export default function CategoryGrid({ categories = {} }) {
  const entries = Object.entries(categories).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);

  if (entries.length === 0) {
    return (
      <div className="card p-4 sm:p-6">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Expense Overview</h2>
        <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8">No expenses this month yet.</p>
      </div>
    );
  }

  return (
    <div className="card p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Expense Overview</h2>
        <span className="text-xs text-gray-500 dark:text-gray-400">This Month</span>
      </div>

      {/* Stacked bar */}
      <div className="w-full h-2 rounded-full overflow-hidden flex mb-4" aria-hidden="true">
        {entries.map(([cat, amount]) => (
          <div
            key={cat}
            style={{
              width: `${(amount / total) * 100}%`,
              backgroundColor: categoryColors[cat] || '#9ca3af',
            }}
            title={`${capitalize(cat)}: ${formatCurrency(amount)}`}
          />
        ))}
      </div>

      {/* Legend list */}
      <ul className="space-y-2" role="list">
        {entries.map(([cat, amount]) => {
          const Icon = categoryIcons[cat] || HelpCircle;
          const color = categoryColors[cat] || '#9ca3af';
          const pct = total > 0 ? ((amount / total) * 100).toFixed(0) : 0;
          return (
            <li key={cat} className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: color + '22' }}
              >
                <Icon className="w-4 h-4" style={{ color }} aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">{capitalize(cat)}</span>
                  <span className="text-xs font-semibold text-gray-900 dark:text-white ml-2 tabular-nums">{formatCurrency(amount)}</span>
                </div>
                <div className="w-full h-1 bg-gray-100 dark:bg-white/8 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
              </div>
              <span className="text-xs text-gray-400 dark:text-gray-500 w-8 text-right flex-shrink-0">{pct}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
