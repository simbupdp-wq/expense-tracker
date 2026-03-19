import {
  Wifi,
  ShoppingCart,
  Shirt,
  Wrench,
  HelpCircle,
  UtensilsCrossed,
  Car,
  Briefcase,
} from 'lucide-react';

const categoryIcons = {
  Internet: Wifi,
  Groceries: ShoppingCart,
  Laundry: Shirt,
  Services: Wrench,
  Miscellaneous: HelpCircle,
  Outings: UtensilsCrossed,
  Car: Car,
  Work: Briefcase,
};

const categoryColors = {
  Internet: 'from-blue-400 to-blue-500',
  Groceries: 'from-emerald-400 to-emerald-500',
  Laundry: 'from-cyan-400 to-cyan-500',
  Services: 'from-amber-400 to-amber-500',
  Miscellaneous: 'from-pink-400 to-pink-500',
  Outings: 'from-orange-400 to-orange-500',
  Car: 'from-indigo-400 to-indigo-500',
  Work: 'from-purple-400 to-purple-500',
};

export default function CategoryGrid({ categories = {} }) {
  const formatCurrency = (n) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  const entries = Object.entries(categories);

  if (entries.length === 0) {
    return (
      <div className="card p-6">
        <h3 className="text-base font-semibold text-text-primary mb-4">Monthly Expenses</h3>
        <p className="text-sm text-text-muted text-center py-6">No expenses this month yet.</p>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h3 className="text-base font-semibold text-text-primary mb-4">Monthly Expenses</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {entries.map(([cat, amount]) => {
          const Icon = categoryIcons[cat] || HelpCircle;
          const gradient = categoryColors[cat] || 'from-gray-400 to-gray-500';

          return (
            <div
              key={cat}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-lavender-light hover:bg-lavender transition-all duration-200 cursor-default"
            >
              <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center`}>
                <Icon className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs text-text-secondary font-medium">{cat}</span>
              <span className="text-sm font-bold text-text-primary">{formatCurrency(amount)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
