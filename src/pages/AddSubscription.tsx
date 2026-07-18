import { useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useStore, Subscription, CATEGORIES } from '../store';

export const AddSubscription = ({ onClose }: { onClose: () => void }) => {
  const { addSubscription } = useStore();
  const [formData, setFormData] = useState({
    name: '',
    category: 'Entertainment',
    amount: '',
    renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    cycle: 'Monthly' as 'Weekly' | 'Monthly' | 'Annual',
    paymentMethod: 'Credit Card',
    notes: '',
    reminderDays: 3
  });

  const COLORS = ['#E50914', '#1DB954', '#00A4EF', '#00C4CC', '#113CCF', '#FF0000', '#FF9900', '#FA243C', '#007AFF', '#10A37F', '#24292F', '#58CC02'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.amount) return;

    const newSub: Subscription = {
      id: Date.now().toString(),
      name: formData.name,
      amount: parseFloat(formData.amount),
      currency: 'USD',
      cycle: formData.cycle,
      category: formData.category,
      renewalDate: new Date(formData.renewalDate).toISOString(),
      paymentMethod: formData.paymentMethod,
      status: 'Active',
      iconColor: COLORS[Math.floor(Math.random() * COLORS.length)],
      iconLetter: formData.name.charAt(0).toUpperCase(),
      notes: formData.notes,
      reminderDays: formData.reminderDays
    };

    addSubscription(newSub);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm">
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] p-6 shadow-2xl overflow-y-auto max-h-[92vh] hide-scrollbar"
      >
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Add Subscription</h2>
            <p className="text-xs text-slate-500">Track a new recurring payment</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1 uppercase tracking-wider">Service Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-white"
              placeholder="e.g. Netflix, Spotify"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1 uppercase tracking-wider">Category</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-white appearance-none"
              >
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1 uppercase tracking-wider">Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-4 text-slate-500">$</span>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.amount}
                  onChange={e => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 pl-8 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-white"
                  placeholder="10.00"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1 uppercase tracking-wider">Renewal Date</label>
            <input
              type="date"
              required
              value={formData.renewalDate}
              onChange={e => setFormData({ ...formData, renewalDate: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1 uppercase tracking-wider">Billing Frequency</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Weekly', 'Monthly', 'Annual'] as const).map(cycle => (
                <button
                  key={cycle}
                  type="button"
                  onClick={() => setFormData({ ...formData, cycle })}
                  className={`py-3 rounded-2xl text-sm font-semibold transition-all ${formData.cycle === cycle
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                    }`}
                >
                  {cycle}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1 uppercase tracking-wider">Payment Method</label>
            <select
              value={formData.paymentMethod}
              onChange={e => setFormData({ ...formData, paymentMethod: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-white appearance-none"
            >
              <option>Credit Card</option>
              <option>Debit Card</option>
              <option>PayPal</option>
              <option>Apple Pay</option>
              <option>Google Pay</option>
              <option>Bank Transfer</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1 uppercase tracking-wider">Reminder</label>
            <div className="flex gap-2">
              {[1, 3, 7].map(days => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setFormData({ ...formData, reminderDays: days })}
                  className={`flex-1 py-3 rounded-2xl text-sm font-semibold transition-all ${formData.reminderDays === days
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                    }`}
                >
                  {days === 7 ? '1 week' : `${days} day${days > 1 ? 's' : ''}`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1 uppercase tracking-wider">Notes (Optional)</label>
            <textarea
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-white resize-none"
              rows={3}
              placeholder="Any additional notes..."
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 mt-4 bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 hover:from-indigo-700 hover:via-blue-700 hover:to-indigo-800 text-white rounded-2xl font-bold text-base shadow-lg shadow-indigo-500/40 transition-all active:scale-[0.98]"
          >
            Add Subscription
          </button>
        </form>
      </motion.div>
    </div>
  );
};
