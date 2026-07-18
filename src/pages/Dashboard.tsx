import { useStore } from '../store';
import { Card } from '../components/ui';
import { Bell, ChevronRight, Sparkles, Calendar, PieChart, Heart, Tag } from 'lucide-react';
import { differenceInDays } from 'date-fns';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';
import { motion } from 'framer-motion';

export const Dashboard = () => {
  const { data } = useStore();
  const { subscriptions } = data;

  const active = subscriptions.filter(s => s.status === 'Active' || s.status === 'Renewing Soon');
  
  const toMonthly = (s: { amount: number; cycle: string }) => {
    if (s.cycle === 'Annual') return s.amount / 12;
    if (s.cycle === 'Weekly') return s.amount * 4.33;
    return s.amount;
  };

  const totalMonthly = active.reduce((sum, s) => sum + toMonthly(s), 0);
  const totalYearly = totalMonthly * 12;

  const sortedSubs = [...subscriptions]
    .filter(s => s.status !== 'Cancelled' && s.status !== 'Expired')
    .sort((a, b) => new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime());
  const nextRenewal = sortedSubs[0];
  const daysToRenewal = nextRenewal ? differenceInDays(new Date(nextRenewal.renewalDate), new Date()) : 0;

  const renewalsThisWeek = subscriptions.filter(s => {
    const days = differenceInDays(new Date(s.renewalDate), new Date());
    return days >= 0 && days <= 7 && s.status !== 'Cancelled' && s.status !== 'Expired';
  });

  const categoryTotals: Record<string, number> = {};
  active.forEach(s => {
    categoryTotals[s.category] = (categoryTotals[s.category] || 0) + toMonthly(s);
  });

  const dummyChartData = [
    { val: 180 }, { val: 165 }, { val: 190 }, { val: 175 }, { val: 200 }, { val: 210 }, { val: totalMonthly }
  ];

  const quickActions = [
    { icon: '✨', label: 'Add New', color: 'from-indigo-500 to-indigo-600' },
    { icon: '📅', label: 'Calendar', color: 'from-blue-500 to-blue-600' },
    { icon: '📊', label: 'Analytics', color: 'from-emerald-500 to-emerald-600' },
    { icon: '🔔', label: 'Reminders', color: 'from-amber-500 to-amber-600' },
  ];

  const statusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400';
      case 'Renewing Soon': return 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400';
      case 'Paused': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400';
      case 'Cancelled': return 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400';
      case 'Expired': return 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-400';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="p-5 pt-6 pb-24">
      {/* Header */}
      <header className="flex justify-between items-center mb-6">
        <div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">Welcome back, {data.userName} 👋</p>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">SubSync Dashboard</h1>
        </div>
        <button className="w-11 h-11 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-sm">
          <Bell size={20} />
        </button>
      </header>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-2 mb-6">
        {quickActions.map((action, i) => (
          <motion.button
            key={i}
            whileTap={{ scale: 0.95 }}
            className={`aspect-square rounded-2xl bg-gradient-to-br ${action.color} text-white flex flex-col items-center justify-center shadow-lg`}
            style={{ boxShadow: `0 10px 20px -5px rgba(0,0,0,0.2)` }}
          >
            <span className="text-xl mb-1">{action.icon}</span>
            <span className="text-[10px] font-semibold">{action.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Main Spending Card */}
      <Card className="mb-6 bg-gradient-to-br from-indigo-500 via-indigo-600 to-blue-600 border-none shadow-xl text-white overflow-hidden relative p-6">
        <div className="relative z-10">
          <p className="text-indigo-100 text-xs font-semibold uppercase tracking-wider mb-1">Total Monthly Spending</p>
          <h2 className="text-4xl font-bold mb-1 tracking-tight">${totalMonthly.toFixed(2)}</h2>
          <p className="text-indigo-200 text-xs mb-3">≈ ${totalYearly.toFixed(2)} / year</p>
          <div className="flex items-center gap-2 text-xs">
            <Sparkles size={14} />
            <span className="font-medium">You're saving 12% vs last month</span>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-24 opacity-40">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dummyChartData}>
              <defs>
                <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ffffff" stopOpacity={0.6}/>
                  <stop offset="95%" stopColor="#ffffff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <YAxis domain={['dataMin - 20', 'dataMax + 20']} hide />
              <Area type="monotone" dataKey="val" stroke="#ffffff" strokeWidth={2.5} fillOpacity={1} fill="url(#colorVal)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <Card className="text-center p-4">
          <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold mb-1">Active</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{active.length}</p>
        </Card>
        <Card className="text-center p-4">
          <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold mb-1">This Week</p>
          <p className="text-2xl font-bold text-amber-500">{renewalsThisWeek.length}</p>
        </Card>
        <Card className="text-center p-4">
          <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold mb-1">Favorites</p>
          <p className="text-2xl font-bold text-rose-500">{subscriptions.filter(s => s.isFavorite).length}</p>
        </Card>
      </div>

      {/* Next Renewal */}
      {nextRenewal && (
        <Card className="mb-6 flex items-center p-4 border border-amber-100 dark:border-amber-500/20 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-500/10 dark:to-orange-500/10">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-md" style={{ backgroundColor: nextRenewal.iconColor }}>
            {nextRenewal.iconLetter || nextRenewal.name.charAt(0)}
          </div>
          <div className="ml-4 flex-1">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400">Next Renewal</p>
            <h3 className="font-bold text-slate-900 dark:text-white">{nextRenewal.name}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">${nextRenewal.amount.toFixed(2)} · {nextRenewal.cycle}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-amber-500">{daysToRenewal === 0 ? 'Today' : daysToRenewal === 1 ? '1d' : `${daysToRenewal}d`}</p>
            <p className="text-[10px] text-slate-500">away</p>
          </div>
        </Card>
      )}

      {/* Category Breakdown */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Category Breakdown</h3>
          <button className="text-xs text-indigo-500 font-semibold flex items-center gap-1">View all <ChevronRight size={12} /></button>
        </div>
        <Card className="p-4">
          {Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4)
            .map(([cat, amount]) => {
              const percentage = (amount / totalMonthly) * 100;
              const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];
              const color = colors[Object.keys(categoryTotals).indexOf(cat) % colors.length];
              return (
                <div key={cat} className="mb-3 last:mb-0">
                  <div className="flex justify-between items-center mb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }}></div>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{cat}</span>
                    </div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">${amount.toFixed(2)}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${percentage}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
        </Card>
      </div>

      {/* Favorites */}
      {subscriptions.filter(s => s.isFavorite).length > 0 && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Heart size={16} className="text-rose-500 fill-rose-500" /> Favorites
            </h3>
          </div>
          <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
            {subscriptions.filter(s => s.isFavorite).map(sub => (
              <Card key={sub.id} className="flex-shrink-0 w-32 p-3 text-center">
                <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-white text-lg font-bold shadow-md" style={{ backgroundColor: sub.iconColor }}>
                  {sub.iconLetter || sub.name.charAt(0)}
                </div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white mt-2 truncate">{sub.name}</p>
                <p className="text-xs text-slate-500">${sub.amount.toFixed(2)}/{sub.cycle === 'Monthly' ? 'mo' : sub.cycle === 'Annual' ? 'yr' : 'wk'}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Activity</h3>
          <button className="text-xs text-indigo-500 font-semibold flex items-center gap-1">See all <ChevronRight size={12} /></button>
        </div>

        {sortedSubs.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="text-4xl mb-2">🎉</div>
            <p className="text-sm text-slate-500">No activity yet. Add your first subscription!</p>
          </Card>
        ) : (
          <div className="space-y-2">
            {sortedSubs.slice(0, 5).map(sub => (
              <motion.div
                key={sub.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card className="flex items-center p-3">
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-bold shadow-sm" style={{ backgroundColor: sub.iconColor }}>
                    {sub.iconLetter || sub.name.charAt(0)}
                  </div>
                  <div className="ml-3 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-white truncate">{sub.name}</h4>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${statusColor(sub.status)}`}>{sub.status}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{sub.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm text-slate-900 dark:text-white">${sub.amount.toFixed(2)}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">{new Date(sub.renewalDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
