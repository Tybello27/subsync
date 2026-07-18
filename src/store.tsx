import { useState, useEffect, createContext, useContext } from 'react';

export type Subscription = {
  id: string;
  name: string;
  amount: number;
  currency: string;
  cycle: 'Weekly' | 'Monthly' | 'Annual';
  category: string;
  renewalDate: string;
  paymentMethod: string;
  status: 'Active' | 'Renewing Soon' | 'Paused' | 'Cancelled' | 'Expired';
  iconColor: string;
  iconLetter?: string;
  notes?: string;
  reminderDays: number;
  isFavorite?: boolean;
  logo?: string;
};

export type AppData = {
  subscriptions: Subscription[];
  darkMode: boolean;
  currency: string;
  userName: string;
};

const CATEGORIES = [
  'Entertainment', 'Productivity', 'Cloud Storage', 'Education', 
  'Finance', 'Lifestyle', 'Design', 'Utilities'
];

const getRelativeDate = (daysOffset: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString();
};

const DEFAULT_DATA: AppData = {
  userName: 'Ola',
  subscriptions: [
    {
      id: '1', name: 'Netflix', amount: 15.49, currency: 'USD', cycle: 'Monthly',
      category: 'Entertainment', renewalDate: getRelativeDate(3), paymentMethod: 'Visa •••• 4242',
      status: 'Renewing Soon', iconColor: '#E50914', iconLetter: 'N', reminderDays: 1, isFavorite: true,
    },
    {
      id: '2', name: 'Spotify', amount: 9.99, currency: 'USD', cycle: 'Monthly',
      category: 'Entertainment', renewalDate: getRelativeDate(12), paymentMethod: 'Visa •••• 4242',
      status: 'Active', iconColor: '#1DB954', iconLetter: 'S', reminderDays: 3, isFavorite: true,
    },
    {
      id: '3', name: 'YouTube Premium', amount: 11.99, currency: 'USD', cycle: 'Monthly',
      category: 'Entertainment', renewalDate: getRelativeDate(19), paymentMethod: 'PayPal',
      status: 'Active', iconColor: '#FF0000', iconLetter: 'Y', reminderDays: 3,
    },
    {
      id: '4', name: 'ChatGPT Plus', amount: 20.00, currency: 'USD', cycle: 'Monthly',
      category: 'Productivity', renewalDate: getRelativeDate(5), paymentMethod: 'Mastercard •••• 8821',
      status: 'Active', iconColor: '#10A37F', iconLetter: 'G', reminderDays: 1, isFavorite: true,
    },
    {
      id: '5', name: 'Microsoft 365', amount: 69.99, currency: 'USD', cycle: 'Annual',
      category: 'Productivity', renewalDate: getRelativeDate(45), paymentMethod: 'Visa •••• 4242',
      status: 'Active', iconColor: '#00A4EF', iconLetter: 'M', reminderDays: 7,
    },
    {
      id: '6', name: 'Canva Pro', amount: 12.99, currency: 'USD', cycle: 'Monthly',
      category: 'Design', renewalDate: getRelativeDate(22), paymentMethod: 'Visa •••• 4242',
      status: 'Active', iconColor: '#00C4CC', iconLetter: 'C', reminderDays: 3,
    },
    {
      id: '7', name: 'Disney+', amount: 7.99, currency: 'USD', cycle: 'Monthly',
      category: 'Entertainment', renewalDate: getRelativeDate(1), paymentMethod: 'Visa •••• 4242',
      status: 'Renewing Soon', iconColor: '#113CCF', iconLetter: 'D', reminderDays: 1,
    },
    {
      id: '8', name: 'Adobe Creative Cloud', amount: 54.99, currency: 'USD', cycle: 'Monthly',
      category: 'Design', renewalDate: getRelativeDate(14), paymentMethod: 'Mastercard •••• 8821',
      status: 'Active', iconColor: '#FF0000', iconLetter: 'A', reminderDays: 7, isFavorite: true,
    },
    {
      id: '9', name: 'Amazon Prime', amount: 14.99, currency: 'USD', cycle: 'Monthly',
      category: 'Lifestyle', renewalDate: getRelativeDate(28), paymentMethod: 'Visa •••• 4242',
      status: 'Active', iconColor: '#FF9900', iconLetter: 'a', reminderDays: 7,
    },
    {
      id: '10', name: 'Apple Music', amount: 9.99, currency: 'USD', cycle: 'Monthly',
      category: 'Entertainment', renewalDate: getRelativeDate(9), paymentMethod: 'Apple Pay',
      status: 'Active', iconColor: '#FA243C', iconLetter: '♪', reminderDays: 3,
    },
    {
      id: '11', name: 'iCloud+', amount: 2.99, currency: 'USD', cycle: 'Monthly',
      category: 'Cloud Storage', renewalDate: getRelativeDate(16), paymentMethod: 'Apple Pay',
      status: 'Active', iconColor: '#007AFF', iconLetter: '☁', reminderDays: 7,
    },
    {
      id: '12', name: 'Notion AI', amount: 10.00, currency: 'USD', cycle: 'Monthly',
      category: 'Productivity', renewalDate: getRelativeDate(30), paymentMethod: 'Visa •••• 4242',
      status: 'Active', iconColor: '#000000', iconLetter: 'N', reminderDays: 7,
    },
    {
      id: '13', name: 'GitHub Pro', amount: 4.00, currency: 'USD', cycle: 'Monthly',
      category: 'Productivity', renewalDate: getRelativeDate(60), paymentMethod: 'Visa •••• 4242',
      status: 'Paused', iconColor: '#24292F', iconLetter: 'G', reminderDays: 7,
    },
    {
      id: '14', name: 'Gym Pass', amount: 29.99, currency: 'USD', cycle: 'Monthly',
      category: 'Lifestyle', renewalDate: getRelativeDate(-5), paymentMethod: 'Visa •••• 4242',
      status: 'Expired', iconColor: '#6B7280', iconLetter: '', reminderDays: 1,
    },
    {
      id: '15', name: 'Duolingo Super', amount: 6.99, currency: 'USD', cycle: 'Monthly',
      category: 'Education', renewalDate: getRelativeDate(21), paymentMethod: 'PayPal',
      status: 'Cancelled', iconColor: '#58CC02', iconLetter: 'D', reminderDays: 3,
    }
  ],
  darkMode: false,
  currency: 'USD',
};

export { CATEGORIES };

const STORAGE_KEY = 'subsync.data.v1';

export const useStoreImpl = () => {
  const [data, setData] = useState<AppData>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return DEFAULT_DATA;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    if (data.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [data]);

  const addSubscription = (sub: Subscription) => {
    setData(prev => ({ ...prev, subscriptions: [...prev.subscriptions, sub] }));
  };

  const updateSubscription = (id: string, updates: Partial<Subscription>) => {
    setData(prev => ({
      ...prev,
      subscriptions: prev.subscriptions.map(s => s.id === id ? { ...s, ...updates } : s)
    }));
  };

  const deleteSubscription = (id: string) => {
    setData(prev => ({
      ...prev,
      subscriptions: prev.subscriptions.filter(s => s.id !== id)
    }));
  };

  const toggleFavorite = (id: string) => {
    setData(prev => ({
      ...prev,
      subscriptions: prev.subscriptions.map(s => s.id === id ? { ...s, isFavorite: !s.isFavorite } : s)
    }));
  };

  const toggleDarkMode = () => setData(prev => ({ ...prev, darkMode: !prev.darkMode }));

  return {
    data,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    toggleFavorite,
    toggleDarkMode,
  };
};

type StoreContextType = ReturnType<typeof useStoreImpl>;
const StoreContext = createContext<StoreContextType | null>(null);

export const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  const store = useStoreImpl();
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
};
