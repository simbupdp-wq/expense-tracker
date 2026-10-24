import { CreditCard } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

export default function BalanceCard({ balance = 0, monthlyIncome = 0, monthlyBudget = 0, monthlyExpense = 0 }) {
  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="card p-5 sm:p-6">
        <p className="text-[10px] sm:text-xs text-gray-400 font-medium mb-1 uppercase tracking-wider">Available balance</p>
        <p className="text-2xl sm:text-3xl font-bold text-white mb-4">{formatCurrency(balance)}</p>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500 tracking-widest">•••• •••• •••• 3922</span>
          <div className="flex -space-x-2">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-red-400/60" />
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-400/60" />
          </div>
        </div>
      </div>

      <div className="card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CreditCard className="w-5 h-5 text-purple-light" />
          <span className="text-sm text-gray-300 font-medium">Monthly Income</span>
        </div>
        <span className="text-sm font-bold text-emerald-400">{formatCurrency(monthlyIncome)}</span>
      </div>

      <div className="card p-4">
        <div className="flex justify-between mb-2">
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Monthly budget</p>
            <p className="text-lg font-bold text-purple-light">{formatCurrency(monthlyBudget)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Spent</p>
            <p className={`text-lg font-bold ${monthlyExpense > monthlyBudget && monthlyBudget > 0 ? 'text-red-400' : 'text-white'}`}>
              {formatCurrency(monthlyExpense)}
            </p>
          </div>
        </div>
        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-500 ${
            monthlyBudget > 0 && monthlyExpense > monthlyBudget ? 'bg-red-400' : 'bg-gradient-to-r from-purple-accent to-purple-light'
          }`} style={{ width: monthlyBudget > 0 ? `${Math.min((monthlyExpense / monthlyBudget) * 100, 100)}%` : '0%' }} />
        </div>
      </div>
    </div>
  );
}
