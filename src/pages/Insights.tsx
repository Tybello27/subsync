import { useStore } from '../store';
import { Card } from '../components/ui';
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { TrendingUp } from 'lucide-react';

export const Insights = () => {
  const { data } = useStore();

  const active = data.subscriptions.filter(s => s.status === 'Active' || s.status === 'Renewing Soon');

  const toMonthly = (s: { amount: number; cycle: string }) => {
    if (s.cycle === 'Annual') return s.amount / 12;
    if (s.cycle === 'Weekly') return s.amount * 4.33;
    return s.amount;
  };

  const totalMonthly = active.reduce((sum, s) => sum + toMonthly(s), 0);
  const totalYearly = totalMonthly * 12;

  const mockBarData = [
    { name: 'Jan', total: 145 }, { name: 'Feb', total: 162 }, { name: 'Mar', total: 178 },
    { name: 'Apr', total: 190 }, { name: 'May', total: 185 }, { name: 'Jun', total: totalMonthly }
  ];

  const mockGrowthData = [
    { name: 'Jan', count: 6 }, { name: 'Feb', count: 7 }, { name: 'Mar', count: 8 },
    { name: 'Apr', count: 10 }, { name: 'May', count: 13 }, { name: 'Jun', count: active.length }
  ];

  const categoryTotals = active.reduce((acc, sub) => {
    acc[sub.category] = (acc[sub.category] || 0) + toMonthly(sub);
    return acc;
  }, {} as Record<string, number>);

  const pieColors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#f97316'];
  const pieData = Object.entries(categoryTotals)
    .sort(([, a], [, b]) => b - a)
    .map(([key, value], idx) => ({ name: key, value, color: pieColors[idx % pieColors.length] }));

  const mostExpensive = [...active]
    .sort((a, b) => toMonthly(b) - toMonthly(a))
    .slice(0, 4);

  const billingCycles: Record<string, number> = {};
  active.forEach(s => { billingCycles[s.cycle] = (billingCycles[s.cycle] || 0) + 1; });
  const cycleData = Object.entries(billingCycles).map(([key, value]) => ({
    name: key, value,
    color: key === 'Monthly' ? '#6366f1' : key === 'Annual' ? '#10b981' : '#f59e0b'
  }));

  return (
    <div className="p-5 pt-6 pb-24">
      <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Spending Insights</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <Card className="bg-gradient-to-br from-indigo-500 to-blue-600 border-none text-white p-4">
          <p className="text-[10px] uppercase font-semibold text-indigo-100 mb-1">Monthly</p>
          <p className="text-2xl font-bold">${totalMonthly.toFixed(2)}</p>
          <p className="text-[10px] text-indigo-200 mt-1">≈ ${totalMonthly * 12 > 1000 ? `${(totalMonthly * 12 / 1000).toFixed(1)}k` : totalMonthly * 12}/yr</p>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 border-none text-white p-4">
          <p className="text-[10px] uppercase font-semibold text-emerald-100 mb-1">Yearly</p>
          <p className="text-2xl font-bold">${totalYearly.toFixed(2)}</p>
          <p className="text-[10px] text-emerald-200 mt-1 flex items-center gap-1"><TrendingUp size={10} /> +8% vs last year</p>
        </Card>
      </div>

      {/* Monthly Spending Trend */}
      <Card className="mb-5">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-4">Monthly Spending Trend</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mockBarData}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                cursor={{ fill: 'transparent' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 20px -5px rgb(0 0 0 / 0.1)', background: 'white' }}
                labelStyle={{ color: '#334155', fontWeight: 600 }}
              />
              <Bar dataKey="total" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#4f46e5" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Subscription Growth */}
      <Card className="mb-5">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-4">Subscription Growth</h3>
        <div className="h-36">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockGrowthData}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 20px -5px rgb(0 0 0 / 0.1)' }} />
              <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 4, strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Category Breakdown */}
      <Card className="mb-5">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-4">Category Breakdown</h3>
        <div className="flex items-center">
          <div className="w-2/5 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value" stroke="none">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="w-3/5 space-y-2">
            {pieData.slice(0, 5).map(entry => (
              <div key={entry.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></div>
                  <span className="text-slate-700 dark:text-slate-300 font-medium truncate">{entry.name}</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">${entry.value.toFixed(0)}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Billing Cycle Distribution */}
      <Card className="mb-5">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-4">Billing Cycle Distribution</h3>
        <div className="flex gap-3">
          {cycleData.map(cycle => (
            <div key={cycle.name} className="flex-1 text-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800">
              <div className="w-10 h-10 mx-auto rounded-xl flex items-center justify-center mb-2" style={{ backgroundColor: cycle.color + '20' }}>
                <span className="text-lg font-bold" style={{ color: cycle.color }}>{cycle.value}</span>
              </div>
              <p className="text-[10px] font-semibold text-slate-500 uppercase">{cycle.name}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Most Expensive */}
      <Card>
        <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-4">Most Expensive</h3>
        <div className="space-y-3">
          {mostExpensive.map((sub, i) => (
            <div key={sub.id} className="flex items-center">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold shadow-sm" style={{ backgroundColor: sub.iconColor }}>
                {sub.iconLetter || sub.name.charAt(0)}
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">{sub.name}</p>
                <p className="text-[10px] text-slate-500">{sub.cycle}</p>
              </div>
              <p className="font-bold text-sm text-slate-900 dark:text-white">${sub.amount.toFixed(2)}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
