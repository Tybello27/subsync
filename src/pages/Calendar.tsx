import { useState } from 'react';
import { useStore } from '../store';
import { Card } from '../components/ui';
import { ChevronLeft, ChevronRight, Bell } from 'lucide-react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, parseISO } from 'date-fns';

export const Calendar = () => {
  const { data } = useStore();
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const monthRenewals = data.subscriptions
    .filter(sub => sub.status !== 'Cancelled' && sub.status !== 'Expired')
    .filter(sub => isSameMonth(parseISO(sub.renewalDate), currentDate))
    .sort((a, b) => new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime());

  // Upcoming across next 3 months
  const upcomingRenewals = data.subscriptions
    .filter(sub => sub.status !== 'Cancelled' && sub.status !== 'Expired')
    .filter(sub => {
      const days = (new Date(sub.renewalDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24);
      return days >= 0 && days <= 90;
    })
    .sort((a, b) => new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime())
    .slice(0, 5);

  return (
    <div className="p-5 pt-6 pb-24">
      <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Renewal Calendar</h1>

      <Card className="mb-6 p-4">
        <div className="flex justify-between items-center mb-6 px-2">
          <button onClick={prevMonth} className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"><ChevronLeft size={18} /></button>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{format(currentDate, 'MMMM yyyy')}</h2>
          <button onClick={nextMonth} className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"><ChevronRight size={18} /></button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
            <div key={d} className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide py-2">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-2 text-center">
          {Array.from({ length: startOfMonth(currentDate).getDay() }).map((_, i) => (
            <div key={`empty-${i}`} className="h-10"></div>
          ))}
          {daysInMonth.map((day, i) => {
            const dayRenewals = data.subscriptions.filter(s => 
              s.status !== 'Cancelled' && s.status !== 'Expired' && 
              isSameDay(parseISO(s.renewalDate), day)
            );
            const isToday = isSameDay(day, new Date());
            const hasRenewal = dayRenewals.length > 0;

            return (
              <div key={i} className="flex flex-col items-center justify-center h-10 relative">
                <span className={`w-8 h-8 flex items-center justify-center rounded-full text-sm ${isToday
                    ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-500/30'
                    : 'text-slate-700 dark:text-slate-300'
                  }`}>
                  {format(day, 'd')}
                </span>
                {hasRenewal && (
                  <div className="flex gap-0.5 mt-0.5">
                    {dayRenewals.slice(0, 3).map((_, idx) => (
                      <div key={idx} className="w-1 h-1 rounded-full bg-emerald-500"></div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Month's renewals */}
      <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-wider">
        {monthRenewals.length} {monthRenewals.length === 1 ? 'Renewal' : 'Renewals'} this Month
      </h3>
      <div className="space-y-2 mb-6">
        {monthRenewals.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="text-4xl mb-2"></div>
            <p className="text-sm text-slate-500">No renewals this month!</p>
          </Card>
        ) : (
          monthRenewals.map(sub => (
            <Card key={sub.id} className="flex items-center p-3">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-bold shadow-sm" style={{ backgroundColor: sub.iconColor }}>
                {sub.iconLetter || sub.name.charAt(0)}
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <h4 className="font-semibold text-sm text-slate-900 dark:text-white truncate">{sub.name}</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">${sub.amount.toFixed(2)} · {sub.cycle}</p>
              </div>
              <div className="text-right flex items-center gap-2">
                {sub.reminderDays > 0 && <Bell size={14} className="text-amber-500" />}
                <p className="font-semibold text-sm text-slate-900 dark:text-white">{format(parseISO(sub.renewalDate), 'MMM dd')}</p>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Upcoming */}
      <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-wider">Coming Up</h3>
      <div className="space-y-2">
        {upcomingRenewals.slice(0, 5).map(sub => {
          const daysUntil = Math.ceil((new Date(sub.renewalDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
          return (
            <Card key={`upcoming-${sub.id}`} className="flex items-center p-3 opacity-90">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-sm" style={{ backgroundColor: sub.iconColor }}>
                {sub.iconLetter || sub.name.charAt(0)}
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <h4 className="font-semibold text-sm text-slate-900 dark:text-white truncate">{sub.name}</h4>
                <p className="text-[10px] text-slate-500">{sub.category}</p>
              </div>
              <div className={`text-right px-3 py-1 rounded-full ${daysUntil <= 7 ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                <p className="font-bold text-xs">{daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `${daysUntil}d`}</p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
