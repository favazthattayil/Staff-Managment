import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock } from 'lucide-react';
import { attendanceStorage, staffStorage } from '../../utils/storage';
import { format, subDays, startOfDay } from 'date-fns';

export default function QuickUpdateModal({ isOpen, onClose, onUpdate }) {
  const [staff, setStaff] = useState([]);
  const [updates, setUpdates] = useState({});
  const [selectedDates, setSelectedDates] = useState([]);

  useEffect(() => {
    if (isOpen) {
      const staffData = staffStorage.getAll();
      setStaff(staffData);
      
      // Initialize dates (today + last 3 days)
      const dates = [];
      for (let i = 0; i < 4; i++) {
        dates.push(format(i === 0 ? new Date() : subDays(new Date(), i), 'yyyy-MM-dd'));
      }
      setSelectedDates(dates);
      setUpdates({});
    }
  }, [isOpen]);

  const handleStatusChange = (staffId, date, status) => {
    setUpdates(prev => ({
      ...prev,
      [`${staffId}_${date}`]: {
        ...prev[`${staffId}_${date}`],
        status,
        leaveReason: status !== 'Leave' ? '' : (prev[`${staffId}_${date}`]?.leaveReason || ''),
        otHours: status !== 'OT' ? '' : (prev[`${staffId}_${date}`]?.otHours || ''),
        otCharge: status !== 'OT' ? '' : (prev[`${staffId}_${date}`]?.otCharge || '')
      }
    }));
  };

  const handleOtHoursChange = (staffId, date, hours) => {
    const staffMember = staff.find(s => s.id === staffId);
    let hourlyRate = 100; // Default
    
    if (staffMember) {
      if (staffMember.salaryType === 'hourly') {
        hourlyRate = staffMember.salaryAmount;
      } else {
        hourlyRate = staffMember.salaryAmount / (22 * 8); // Monthly to hourly
      }
    }
    
    const charge = hours ? (parseFloat(hours) * hourlyRate).toFixed(2) : '';
    
    setUpdates(prev => ({
      ...prev,
      [`${staffId}_${date}`]: {
        ...prev[`${staffId}_${date}`],
        otHours: hours,
        otCharge: charge
      }
    }));
  };

  const handleSave = () => {
    const allAttendance = attendanceStorage.getAll();
    
    Object.keys(updates).forEach(key => {
      const [staffId, date] = key.split('_');
      const update = updates[key];
      
      if (!update.status) return;
      
      // Check if attendance already exists
      const existing = allAttendance.find(a => a.staffId === staffId && a.date === date);
      
      const attendanceData = {
        staffId,
        date,
        status: update.status,
        note: update.note || '',
        leaveReason: update.status === 'Leave' ? (update.leaveReason || '') : null,
        otHours: update.otHours ? parseFloat(update.otHours) : null,
        otCharge: update.otCharge ? parseFloat(update.otCharge) : null
      };
      
      if (existing) {
        attendanceStorage.update(existing.id, attendanceData);
      } else {
        attendanceStorage.save({
          ...attendanceData,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
        });
      }
    });
    
    if (onUpdate) onUpdate();
    onClose();
  };

  const getHourlyRate = (staffId) => {
    const staffMember = staff.find(s => s.id === staffId);
    if (!staffMember) return 100;
    if (staffMember.salaryType === 'hourly') {
      return staffMember.salaryAmount;
    }
    return staffMember.salaryAmount / (22 * 8);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto mx-2 sm:mx-4"
        >
          <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 z-10">
            <div className="flex-1 min-w-0">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Calendar className="text-blue-600 flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6" />
                <span className="truncate">Quick Attendance Update</span>
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                Update attendance for today and last 3 days
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X size={24} className="text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          <div className="p-3 sm:p-4 md:p-6">
            <div className="overflow-x-auto -mx-3 sm:mx-0">
              <div className="inline-block min-w-full align-middle">
                <table className="w-full min-w-[600px]">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 sticky left-0 bg-white dark:bg-gray-800 z-10">
                        Staff
                      </th>
                      {selectedDates.map(date => (
                        <th key={date} className="text-center py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 min-w-[150px] sm:min-w-[200px]">
                          <div className="flex flex-col items-center">
                            <span>{format(new Date(date), 'MMM d')}</span>
                            {date === format(new Date(), 'yyyy-MM-dd') && (
                              <span className="text-[10px] sm:text-xs text-blue-600">(Today)</span>
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {staff.map((staffMember, idx) => (
                      <motion.tr
                        key={staffMember.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                      >
                        <td className="py-3 sm:py-4 px-2 sm:px-4 sticky left-0 bg-white dark:bg-gray-800 z-10">
                          <div>
                            <p className="font-medium text-sm sm:text-base text-gray-900 dark:text-white truncate max-w-[120px] sm:max-w-none">{staffMember.name}</p>
                            <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 truncate max-w-[120px] sm:max-w-none">{staffMember.role}</p>
                          </div>
                        </td>
                      {selectedDates.map(date => {
                        const key = `${staffMember.id}_${date}`;
                        const update = updates[key] || {};
                        return (
                          <td key={date} className="py-3 sm:py-4 px-2 sm:px-4">
                            <div className="space-y-1 sm:space-y-2">
                              <div className="flex gap-0.5 sm:gap-1 flex-wrap">
                                {['Present', 'Leave', 'Absent', 'OT'].map(status => (
                                  <button
                                    key={status}
                                    onClick={() => handleStatusChange(staffMember.id, date, status)}
                                    className={`px-1.5 sm:px-2 py-0.5 sm:py-1 text-[10px] sm:text-xs rounded-lg transition-all duration-200 ${
                                      update.status === status
                                        ? status === 'Present'
                                          ? 'bg-green-500 text-white shadow-md scale-105'
                                          : status === 'Leave'
                                          ? 'bg-yellow-500 text-white shadow-md scale-105'
                                          : status === 'Absent'
                                          ? 'bg-red-500 text-white shadow-md scale-105'
                                          : 'bg-blue-500 text-white shadow-md scale-105'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }`}
                                  >
                                    {status}
                                  </button>
                                ))}
                              </div>
                              
                              {update.status === 'Leave' && (
                                  <motion.input
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  type="text"
                                  placeholder="Leave reason..."
                                  value={update.leaveReason || ''}
                                  onChange={(e) => setUpdates(prev => ({
                                    ...prev,
                                    [key]: { ...prev[key], leaveReason: e.target.value }
                                  }))}
                                  className="w-full px-1.5 sm:px-2 py-1 text-[10px] sm:text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                              )}
                              
                              {update.status === 'OT' && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  className="space-y-1"
                                >
                                  <div className="flex items-center gap-1">
                                    <Clock size={12} className="text-blue-600" />
                                    <input
                                      type="number"
                                      step="0.5"
                                      min="0"
                                      placeholder="OT hours"
                                      value={update.otHours || ''}
                                      onChange={(e) => handleOtHoursChange(staffMember.id, date, e.target.value)}
                                      className="flex-1 px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                    />
                                  </div>
                                  {update.otHours && (
                                    <div className="text-xs">
                                      <p className="text-gray-600 dark:text-gray-400">
                                        Rate: ₹{getHourlyRate(staffMember.id).toFixed(2)}/hr
                                      </p>
                                      <input
                                        type="number"
                                        step="0.01"
                                        placeholder="OT Charge"
                                        value={update.otCharge || ''}
                                        onChange={(e) => setUpdates(prev => ({
                                          ...prev,
                                          [key]: { ...prev[key], otCharge: e.target.value }
                                        }))}
                                        className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white mt-1"
                                      />
                                      {update.otCharge && (
                                        <p className="text-blue-600 dark:text-blue-400 font-medium mt-1">
                                          Total: ₹{parseFloat(update.otCharge || 0).toLocaleString()}
                                        </p>
                                      )}
                                    </div>
                                  )}
                                </motion.div>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          </div>

          <div className="sticky bottom-0 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-4 sm:p-6 flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 text-sm sm:text-base order-2 sm:order-1 w-full sm:w-auto"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 text-sm sm:text-base order-1 sm:order-2 w-full sm:w-auto"
            >
              Save All Updates
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

