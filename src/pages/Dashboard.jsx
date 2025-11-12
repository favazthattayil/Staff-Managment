import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Calendar, UserCheck, TrendingUp, ArrowRight } from 'lucide-react';
import { staffStorage, attendanceStorage, customerStorage, transactionStorage } from '../utils/storage';

export default function Dashboard() {
  const [stats, setStats] = useState({
    staff: 0,
    attendance: 0,
    customers: 0,
    profit: 0
  });

  useEffect(() => {
    const staff = staffStorage.getAll();
    const attendance = attendanceStorage.getAll();
    const customers = customerStorage.getAll();
    const transactions = transactionStorage.getAll();

    const sales = transactions
      .filter(t => t.txnType === 'sale')
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    
    const costs = transactions.reduce((sum, t) => sum + (t.cost || 0), 0);
    const profit = sales - costs;

    setStats({
      staff: staff.length,
      attendance: attendance.length,
      customers: customers.length,
      profit: profit
    });
  }, []);

  const statCards = [
    {
      label: 'Total Staff',
      value: stats.staff,
      icon: Users,
      color: 'bg-blue-500',
      link: '/staff'
    },
    {
      label: 'Attendance Records',
      value: stats.attendance,
      icon: Calendar,
      color: 'bg-green-500',
      link: '/attendance'
    },
    {
      label: 'Customers',
      value: stats.customers,
      icon: UserCheck,
      color: 'bg-purple-500',
      link: '/customers'
    },
    {
      label: 'Net Profit',
      value: `₹${stats.profit.toLocaleString()}`,
      icon: TrendingUp,
      color: stats.profit >= 0 ? 'bg-green-500' : 'bg-red-500',
      link: '/profitloss'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6">
        Dashboard
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link to={card.link}>
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 sm:p-6 hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105">
                  <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <div className={`${card.color} p-2 sm:p-3 rounded-lg`}>
                      <Icon className="text-white w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <ArrowRight className="text-gray-400 w-[18px] h-[18px] sm:w-5 sm:h-5" />
                  </div>
                  <h3 className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-1">
                    {card.label}
                  </h3>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                    {card.value}
                  </p>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4">
          Welcome to Staff Management System
        </h2>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-3 sm:mb-4">
          Manage your staff, track attendance, maintain customer records, and monitor profit & loss all in one place.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4">
          <Link
            to="/staff"
            className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Manage Staff
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Add, edit, and manage staff members
            </p>
          </Link>
          <Link
            to="/attendance"
            className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Track Attendance
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Record and monitor staff attendance
            </p>
          </Link>
          <Link
            to="/customers"
            className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Manage Customers
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Maintain customer database
            </p>
          </Link>
          <Link
            to="/profitloss"
            className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Profit & Loss
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Track sales, expenses, and profits
            </p>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}


