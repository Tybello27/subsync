import { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Card } from '../components/ui';
import { ChevronRight, Moon, Globe, Download, Lock, BellRing, Smartphone, Share2 } from 'lucide-react';

export const Profile = () => {
  const { data, toggleDarkMode } = useStore();
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
      console.log('✅ PWA install prompt captured');
    };
    window.addEventListener('beforeinstallprompt', handler);
    
    if (typeof window !== 'undefined') {
      setIsIOS(/iphone|ipad|ipod/i.test(window.navigator.userAgent));
    }
    
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (installPrompt) {
      try {
        installPrompt.prompt();
        await installPrompt.userChoice;
        setInstallPrompt(null);
      } catch (err) {
        console.error('Install failed:', err);
      }
    } else if (isIOS) {
      setShowIOSModal(true);
    }
  };

  const menuItems = [
    { icon: Globe, label: 'Currency', right: data.currency },
    { icon: BellRing, label: 'Reminder Preferences', right: <ChevronRight size={16} className="text-slate-400" /> },
    { icon: Download, label: 'Data Export', right: <ChevronRight size={16} className="text-slate-400" /> },
    { icon: Lock, label: 'App Lock', right: <ChevronRight size={16} className="text-slate-400" /> },
  ];

  return (
    <div className="p-5 pt-6 pb-24">
      <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Profile</h1>

      {/* User Card */}
      <Card className="mb-5 bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-700 border-none text-white p-5 shadow-xl">
        <div className="flex items-center">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center text-white text-2xl font-bold">
            {data.userName.charAt(0).toUpperCase()}
          </div>
          <div className="ml-4 flex-1">
            <h2 className="text-xl font-bold">{data.userName}</h2>
            <p className="text-xs text-indigo-100">Pro Member</p>
            <div className="flex gap-2 mt-2">
              <span className="text-[10px] px-2 py-0.5 bg-white/20 rounded-full font-semibold">{data.subscriptions.filter(s => s.status === 'Active').length} Active</span>
              <span className="text-[10px] px-2 py-0.5 bg-white/20 rounded-full font-semibold">Premium</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Install App Button - Only shows when beforeinstallprompt available OR on iOS */}
      {(installPrompt || isIOS) && (
        <button
          onClick={handleInstall}
          className="w-full mb-5 bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white p-4 rounded-2xl shadow-lg shadow-emerald-500/30 active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Smartphone size={24} />
            </div>
            <div className="ml-3 flex-1 text-left">
              <h3 className="font-bold text-base">Install SubSync App</h3>
              <p className="text-xs text-emerald-50">{isIOS ? 'Add to Home Screen' : 'Add to Home Screen'}</p>
            </div>
            <Share2 size={20} className="text-white/80" />
          </div>
        </button>
      )}

      {/* Dark Mode Toggle */}
      <Card className="p-2 mb-5">
        <div className="flex items-center justify-between p-3">
          <div className="flex items-center text-slate-700 dark:text-slate-200 font-medium">
            <Moon size={20} className="mr-3 text-slate-400" />
            Dark Mode
          </div>
          <button 
            onClick={toggleDarkMode}
            className={`w-12 h-7 rounded-full p-1 transition-colors ${data.darkMode ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}
          >
            <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${data.darkMode ? 'translate-x-5' : ''}`}></div>
          </button>
        </div>
      </Card>

      {/* Menu Items */}
      <Card className="p-2">
        {menuItems.map((item, i) => (
          <div
            key={i}
            className={`flex items-center justify-between p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors rounded-xl ${i !== menuItems.length - 1 ? 'border-b border-slate-100 dark:border-slate-800/50' : ''}`}
          >
            <div className="flex items-center text-slate-700 dark:text-slate-200 font-medium">
              <item.icon size={20} className="mr-3 text-slate-400" />
              {item.label}
            </div>
            <div className="text-slate-500 text-sm">{item.right}</div>
          </div>
        ))}
      </Card>

      {/* App Version */}
      <div className="text-center mt-6">
        <p className="text-xs text-slate-400">SubSync v1.0.0 · Built with React 19 + Vite</p>
      </div>

      {/* iOS Install Modal */}
      {showIOSModal && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 animate-slide-in" onClick={() => setShowIOSModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
              S
            </div>
            <h3 className="font-bold text-lg mb-3 text-center text-slate-900 dark:text-white">Install on iPhone</h3>
            <ol className="text-sm text-slate-600 dark:text-slate-300 space-y-2 mb-4">
              <li className="flex gap-2"><span className="font-bold text-indigo-600">1.</span> Tap the <strong>Share</strong> button at the bottom</li>
              <li className="flex gap-2"><span className="font-bold text-indigo-600">2.</span> Scroll down and tap <strong>"Add to Home Screen"</strong></li>
              <li className="flex gap-2"><span className="font-bold text-indigo-600">3.</span> Tap <strong>"Add"</strong> to confirm</li>
            </ol>
            <button onClick={() => setShowIOSModal(false)} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold transition-colors">
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
