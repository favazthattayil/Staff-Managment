import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users,
  Calendar,
  UserCheck,
  TrendingUp,
  Settings
} from 'lucide-react';

const menuItems = [
  { path: '/', label: 'Dashboard (Profit & Loss)', icon: TrendingUp },
  { path: '/staff', label: 'Staff', icon: Users },
  { path: '/attendance', label: 'Attendance', icon: Calendar },
  { path: '/customers', label: 'Customers', icon: UserCheck },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, toggle }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={toggle}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        // animate={{
        //   x: isOpen ? 0 : -280,
        // }}
        className="fixed left-0 top-0 h-full w-64 bg-white dark:bg-gray-800 shadow-lg z-50 lg:z-auto lg:static lg:translate-x-0 lg:shadow-none border-r border-gray-200 dark:border-gray-700"
      >
        <div className="flex flex-col h-full p-3 sm:p-4">
          <div className="mb-4 sm:mb-8">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white truncate">
              Staff Manager
            </h1>
          </div>

          <nav className="flex-1">
            <ul className="space-y-1 sm:space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      onClick={() => {
                        if (window.innerWidth < 1024) toggle();
                      }}
                      className={({ isActive }) =>
                        `flex items-center gap-2 sm:gap-3 px-2 sm:px-3 md:px-4 py-2 sm:py-2.5 md:py-3 rounded-lg transition-colors text-sm sm:text-base ${
                          isActive
                            ? 'bg-blue-600 text-white dark:bg-blue-500'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`
                      }
                    >
                      <Icon size={18} className="sm:w-5 sm:h-5 flex-shrink-0" />
                      <span className="font-medium truncate">{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </motion.aside>
    </>
  );
}

