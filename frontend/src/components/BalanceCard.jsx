import { CreditCard } from 'lucide-react';

export default function BalanceCard({ balance = 0, monthlyIncome = 0, monthlyBudget = 0, monthlyExpense = 0 }) {
  const formatCurrency = (n) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  return (
    <div className="space-y-4">
      {/* Balance Card */}
      <div className="card p-6">
        <p className="text-xs text-text-muted font-medium mb-1 uppercase tracking-wider">Available balance</p>
        <p className="text-3xl font-bold text-text-primary mb-4">{formatCurrency(balance)}</p>

        <div className="flex items-center justify-between">
          <span className="text-sm text-text-muted tracking-widest">•••• •••• •••• 3922</span>
          <div className="flex -space-x-2">
            <div className="w-8 h-8 rounded-full bg-red-400 opacity-80" />
            <div className="w-8 h-8 rounded-full bg-amber-400 opacity-80" />
          </div>
        </div>
      </div>

      {/* Monthly Income */}
      <div className="card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CreditCard className="w-5 h-5 text-purple-accent" />
          <span className="text-sm text-text-secondary font-medium">Monthly Income</span>
        </div>
        <span className="text-sm font-bold text-income">{formatCurrency(monthlyIncome)}</span>
      </div>

      {/* Budget vs Spent */}
      <div className="card p-4">
        <div className="flex justify-between mb-2">
          <div>
            <p className="text-[10px] text-text-muted uppercase tracking-wider">Monthly budget limit</p>
            <p className="text-lg font-bold text-purple-accent">{formatCurrency(monthlyBudget)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-text-muted uppercase tracking-wider">Spent</p>
            <p className={`text-lg font-bold ${monthlyExpense > monthlyBudget ? 'text-expense' : 'text-text-primary'}`}>
              {formatCurrency(monthlyExpense)}
            </p>
          </div>
        </div>
        <div className="w-full h-2 bg-lavender rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              monthlyBudget > 0 && monthlyExpense > monthlyBudget
                ? 'bg-expense'
                : 'bg-purple-accent'
            }`}
            style={{ width: monthlyBudget > 0 ? `${Math.min((monthlyExpense / monthlyBudget) * 100, 100)}%` : '0%' }}
          />
        </div>
      </div>
    </div>
  );
}
