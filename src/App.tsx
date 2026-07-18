import React, { useState } from 'react';
import { StoreProvider } from './store';
import { Home, List, Calendar as CalendarIcon, PieChart, User, Plus } from 'lucide-react';
import { Dashboard } from './pages/Dashboard';
import { Subscriptions } from './pages/Subscriptions';
import { Calendar } from './pages/Calendar';
import { Insights } from './pages/Insights';
import { Profile } from './pages/Profile';
import { AddSubscription } from './pages/AddSubscription';
import { AnimatePresence, motion } from 'framer-motion';

// Custom hook to handle PWA installation
const useInstallPWA = () => {
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  React.useEffect(() => {
    // Check if already installed
    const isStandalone = window.matchMedia?.('(display-mode: standalone)').matches;
    const isInStandaloneMode = (window.navigator as any).standalone === true;
    if (isStandalone || isInStandaloneMode) {
      setIsInstalled(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
      console.log('✅ beforeinstallprompt captured!');
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) {
      console.log('❌ No install prompt available');
      return;
    }
    try {
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      console.log(`Install outcome: ${outcome}`);
      if (outcome === 'accepted') {
        setInstallPrompt(null);
        setIsInstalled(true);
      }
    } catch (err) {
      console.error('Install failed:', err);
    }
  };

  return { installPrompt, isInstalled, handleInstall };
};

const IOSInstallBanner = () => {
  const [show, setShow] = useState(false);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    const isStandalone = (window.navigator as any).standalone === true;
    const dismissed = localStorage.getItem('subsync.ios.dismissed');

    if (isIOS && !isStandalone && !dismissed) {
      setShow(true);
    }
  }, []);

  if (!show) return null;

  return (
    <div className="fixed top-4 left-4 right-4 z-40 animate-slide-in">
      <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 text-white p-4 rounded-2xl shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center flex-1">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mr-3">
              <span className="text-lg font-bold">📱</span>
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm">Add to Home Screen</p>
              <p className="text-xs text-indigo-100">Tap Share ↑ then "Add to Home Screen"</p>
            </div>
          </div>
          <button
            onClick={() => {
              localStorage.setItem('subsync.ios.dismissed', '1');
              setShow(false);
            }}
            className="p-2 hover:bg-white/20 rounded-full"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
};

const Navigation = ({ currentTab, setTab, onAdd }: any) => {
  const tabs = [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'subscriptions', icon: List, label: 'Subs' },
    { id: 'add', icon: Plus, label: 'Add', special: true },
    { id: 'calendar', icon: CalendarIcon, label: 'Calendar' },
    { id: 'insights', icon: PieChart, label: 'Insights' },
  ];

  const handleTab = (id: string) => {
    if (id === 'add') {
      onAdd();
    } else {
      setTab(id);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 z-40">
      <div className="max-w-md mx-auto flex justify-between items-center">
        {tabs.map((tab) => {
          if (tab.special) {
            return (
              <button
                key="add"
                onClick={() => handleTab('add')}
                className="w-14 h-14 -mt-6 rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/40 flex items-center justify-center transition-all active:scale-95 border-4 border-white dark:border-slate-900"
              >
                <Plus size={26} strokeWidth={3} />
              </button>
            );
          }
          return (
            <button
              key={tab.id}
              onClick={() => handleTab(tab.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 transition-colors ${
                currentTab === tab.id 
                  ? 'text-indigo-600 dark:text-indigo-400' 
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              <tab.icon size={22} strokeWidth={currentTab === tab.id ? 2.5 : 2} />
              <span className="text-[9px] font-semibold">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const MainApp = () => {
  const [currentTab, setTab] = useState('dashboard');
  const [showAdd, setShowAdd] = useState(false);
  const { installPrompt, isInstalled, handleInstall } = useInstallPWA();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 font-sans pb-24 overflow-x-hidden">
      <IOSInstallBanner />
      
      {/* PWA Install Banner - Only shows when beforeinstallprompt fires */}
      {installPrompt && !isInstalled && (
        <div className="fixed top-4 left-4 right-4 z-50 animate-slide-in">
          <div className="bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white p-4 rounded-2xl shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center flex-1">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mr-3 pulse-glow">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                </div>
                <div className="flex-1">
                  <p className="font-bold text-sm">Install SubSync App</p>
                  <p className="text-xs text-emerald-50">Get the full native experience</p>
                </div>
              </div>
              <button
                onClick={handleInstall}
                className="bg-white text-emerald-700 px-4 py-2 rounded-full font-bold text-sm hover:bg-emerald-50 transition-colors active:scale-95"
              >
                Install
              </button>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={currentTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="max-w-md mx-auto min-h-screen relative"
        >
          {currentTab === 'dashboard' && <Dashboard />}
          {currentTab === 'subscriptions' && <Subscriptions />}
          {currentTab === 'calendar' && <Calendar />}
          {currentTab === 'insights' && <Insights />}
          {currentTab === 'profile' && <Profile />}
        </motion.div>
      </AnimatePresence>

      <Navigation currentTab={currentTab} setTab={setTab} onAdd={() => setShowAdd(true)} />

      <AnimatePresence>
        {showAdd && <AddSubscription onClose={() => setShowAdd(false)} />}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <MainApp />
    </StoreProvider>
  );
}
