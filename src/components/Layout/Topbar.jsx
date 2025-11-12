import { useState, useEffect } from 'react';
import { Menu, Moon, Sun, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { theme } from '../../utils/theme';
import { storage } from '../../utils/storage';
import ConfirmationModal from '../Common/ConfirmationModal';
import LoadSampleData from '../Common/LoadSampleData';

export default function Topbar({ onMenuClick }) {
  const [isDark, setIsDark] = useState(theme.get() === 'dark');
  const [showClearModal, setShowClearModal] = useState(false);

  useEffect(() => {
    theme.init();
  }, []);

  const toggleTheme = () => {
    const newTheme = theme.toggle();
    setIsDark(newTheme === 'dark');
  };

  const handleClearAll = () => {
    storage.clearAll();
    window.location.reload();
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
      <div className="flex items-center justify-between px-3 sm:px-4 md:px-6 py-2 sm:py-3">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 flex-shrink-0"
          >
            <Menu size={24} />
          </button>
          <h2 className="text-base sm:text-lg md:text-xl font-semibold text-gray-800 dark:text-white truncate">
            Staff Management
          </h2>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 md:gap-3 flex-shrink-0">
          <LoadSampleData />
          <button
            onClick={() => setShowClearModal(true)}
            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 text-xs sm:text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <Trash2 size={16} className="sm:w-[18px] sm:h-[18px]" />
            <span className="hidden sm:inline">Clear All Data</span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors flex-shrink-0"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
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
    </header>
  );
}

