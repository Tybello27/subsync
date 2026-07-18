import { useState } from 'react';
import { useStore } from '../store';
import { Card } from '../components/ui';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Heart, MoreVertical, Edit2, Trash2, Pause, Play } from 'lucide-react';

export const Subscriptions = () => {
  const { data, deleteSubscription, toggleFavorite, updateSubscription } = useStore();
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const tabs = ['All', 'Active', 'Renewing Soon', 'Paused', 'Cancelled', 'Expired'];

  const filtered = data.subscriptions.filter(s => {
    const matchesTab = activeTab === 'All' || s.status === activeTab;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery ||
      s.name.toLowerCase().includes(searchLower) ||
      s.category.toLowerCase().includes(searchLower) ||
      s.cycle.toLowerCase().includes(searchLower) ||
      (s.notes && s.notes.toLowerCase().includes(searchLower));
    return matchesTab && matchesSearch;
  });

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

  const handleToggleStatus = (sub: any) => {
    if (sub.status === 'Active' || sub.status === 'Renewing Soon') {
      updateSubscription(sub.id, { status: 'Paused' });
    } else if (sub.status === 'Paused') {
      updateSubscription(sub.id, { status: 'Active' });
    }
  };

  const cycleLabel = (cycle: string) => cycle === 'Monthly' ? 'mo' : cycle === 'Annual' ? 'yr' : 'wk';

  return (
    <div className="p-5 pt-6 pb-24">
      <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-4">My Subscriptions</h1>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Search subscriptions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 pl-11 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-white shadow-sm"
        />
      </div>

      {/* Status Tabs */}
      <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-6 pb-1">
        {tabs.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveTab(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${activeTab === cat
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results Count */}
      <div className="flex justify-between items-center mb-3">
        <p className="text-xs text-slate-500 font-medium">{filtered.length} subscription{filtered.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="text-5xl mb-3">🔍</div>
          <p className="font-semibold text-slate-700 dark:text-slate-200">No subscriptions found</p>
          <p className="text-xs text-slate-500 mt-1">Try a different search or filter</p>
        </Card>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((sub, i) => (
              <motion.div
                key={sub.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-md" style={{ backgroundColor: sub.iconColor }}>
                        {sub.iconLetter || sub.name.charAt(0)}
                      </div>
                      {sub.isFavorite && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full flex items-center justify-center shadow">
                          <Heart size={10} className="text-white fill-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900 dark:text-white truncate">{sub.name}</h3>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{sub.category} · {sub.cycle}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${statusColor(sub.status)}`}>{sub.status}</span>
                        <span className="text-[10px] text-slate-400">
                          Renews {new Date(sub.renewalDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900 dark:text-white">${sub.amount.toFixed(2)}</p>
                      <p className="text-xs text-slate-500">/{cycleLabel(sub.cycle)}</p>
                    </div>
                  </div>

                  {expandedId === sub.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/50 grid grid-cols-4 gap-2"
                    >
                      <button onClick={() => toggleFavorite(sub.id)} className="flex flex-col items-center py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300">
                        <Heart size={16} className={sub.isFavorite ? 'fill-rose-500 text-rose-500' : ''} />
                        <span className="text-[10px] mt-1">{sub.isFavorite ? 'Unfavorite' : 'Favorite'}</span>
                      </button>
                      <button onClick={() => handleToggleStatus(sub)} className="flex flex-col items-center py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300">
                        {sub.status === 'Paused' ? <Play size={16} /> : <Pause size={16} />}
                        <span className="text-[10px] mt-1">{sub.status === 'Paused' ? 'Resume' : 'Pause'}</span>
                      </button>
                      <button className="flex flex-col items-center py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        <Edit2 size={16} />
                        <span className="text-[10px] mt-1">Edit</span>
                      </button>
                      <button onClick={() => deleteSubscription(sub.id)} className="flex flex-col items-center py-2 rounded-xl bg-rose-50 dark:bg-rose-500/20 text-xs font-medium text-rose-600 dark:text-rose-400">
                        <Trash2 size={16} />
                        <span className="text-[10px] mt-1">Delete</span>
                      </button>
                    </motion.div>
                  )}

                  <button
                    onClick={() => setExpandedId(expandedId === sub.id ? null : sub.id)}
                    className="w-full mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-center"
                  >
                    {expandedId === sub.id ? 'Collapse' : 'Actions'}
                  </button>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
