import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../utils/formatCurrency';

const rangeLabels = { week: 'This Week', month: 'This Month' };
const rangeOrder = ['week', 'month'];
const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="px-3 py-2 rounded-xl card shadow-lg">
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{label}</p>
        <p className="text-sm font-bold text-green-600 dark:text-green-400">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

function buildWeekData(dailyChart) {
  const map = {};
  WEEK_DAYS.forEach((d) => (map[d] = 0));
  if (Array.isArray(dailyChart)) {
    dailyChart.forEach((item) => { if (item.day in map) map[item.day] = item.amount || 0; });
  }
  return WEEK_DAYS.map((d) => ({ day: d, amount: Math.round(map[d] * 100) / 100 }));
}

function buildMonthData(monthlyExpenses) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const numWeeks = Math.ceil(totalDays / 7);
  const weekTotals = new Array(numWeeks).fill(0);
  if (Array.isArray(monthlyExpenses)) {
    monthlyExpenses.forEach((t) => {
      const d = new Date(t.date + 'T00:00:00');
      if (d.getMonth() === month && d.getFullYear() === year) {
        const weekIdx = Math.min(Math.floor((d.getDate() - 1) / 7), numWeeks - 1);
        weekTotals[weekIdx] += t.amount || 0;
      }
    });
  }
  return weekTotals.map((amount, i) => ({ day: `Wk ${i + 1}`, amount: Math.round(amount * 100) / 100 }));
}

export default function ExpenseChart({ data = [], monthlyExpenses = [] }) {
  const [range, setRange] = useState('week');
  const chartData = useMemo(
    () => range === 'month' ? buildMonthData(monthlyExpenses) : buildWeekData(data),
    [range, data, monthlyExpenses]
  );

  return (
    <div className="card p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4 sm:mb-5">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Spending Trend</h2>
        <div className="flex items-center bg-gray-100 dark:bg-white/8 rounded-xl p-1 gap-1">
          {rangeOrder.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all duration-200 ${
                range === r
                  ? 'bg-white dark:bg-white/15 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
              aria-pressed={range === r}
            >
              {rangeLabels[r]}
            </button>
          ))}
        </div>
      </div>
      <div className="h-44 sm:h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} barSize={range === 'month' ? 28 : 20}>
            <defs>
              <linearGradient id="greenBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity={1} />
                <stop offset="100%" stopColor="#16a34a" stopOpacity={0.8} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 11 }} />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#9ca3af', fontSize: 11 }}
              tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
            <Bar dataKey="amount" fill="url(#greenBar)" radius={[5, 5, 0, 0]} isAnimationActive animationDuration={500} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
