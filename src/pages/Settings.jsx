import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Database, Moon, Sun, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { theme } from '../utils/theme';
import { storage } from '../utils/storage';
import ConfirmationModal from '../components/Common/ConfirmationModal';

export default function Settings() {
  const [isDark, setIsDark] = useState(theme.get() === 'dark');
  const [showClearModal, setShowClearModal] = useState(false);

  const toggleTheme = () => {
    const newTheme = theme.toggle();
    setIsDark(newTheme === 'dark');
  };

  const handleClearAll = () => {
    storage.clearAll();
    window.location.reload();
  };

  const settingsItems = [
    {
      icon: Moon,
      title: 'Theme',
      description: 'Switch between light and dark mode',
      action: (
        <button
          onClick={toggleTheme}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
          <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      )
    },
    {
      icon: Database,
      title: 'Data Management',
      description: 'Clear all stored data from LocalStorage',
      action: (
        <button
          onClick={() => setShowClearModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-200 dark:hover:bg-red-900/50 transition-all duration-200"
        >
          <Trash2 size={18} />
          <span>Clear All Data</span>
        </button>
      )
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mb-4 sm:mb-6">
        <div className="flex items-center gap-2 sm:gap-3 mb-2">
          <div className="p-2 sm:p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex-shrink-0">
            <SettingsIcon className="text-blue-600 dark:text-blue-400 w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Settings
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Manage your application preferences
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {settingsItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 sm:p-6 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-3 sm:mb-4">
                <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                  <div className="p-1.5 sm:p-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex-shrink-0">
                    <Icon className="text-gray-600 dark:text-gray-400 w-[18px] h-[18px] sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-3 sm:mt-4">
                {item.action}
              </div>
            </motion.div>
          );
        })}
      </div>

      <ConfirmationModal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        onConfirm={handleClearAll}
        title="Clear All Data"
        message="Are you sure you want to delete all data? This action cannot be undone."
        confirmText="Clear All"
        confirmClass="bg-red-600 hover:bg-red-700"
      />
    </motion.div>
  );
}

