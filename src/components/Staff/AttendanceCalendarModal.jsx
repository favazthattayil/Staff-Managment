import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, CheckCircle, XCircle, Clock, Calendar } from 'lucide-react';
import { attendanceStorage } from '../../utils/storage';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, getDay } from 'date-fns';

export default function AttendanceCalendarModal({ isOpen, onClose, staffMember }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState([]);

  useEffect(() => {
    if (isOpen && staffMember) {
      loadAttendance();
    }
  }, [isOpen, staffMember, currentDate]);

  const loadAttendance = () => {
    const allAttendance = attendanceStorage.getAll();
    const staffAttendance = allAttendance.filter(a => a.staffId === staffMember.id);
    setAttendanceData(staffAttendance);
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  // Get first day of week for the month (0 = Sunday, 1 = Monday, etc.)
  const firstDayOfWeek = getDay(monthStart);
  
  // Create calendar grid (6 weeks x 7 days)
  const calendarDays = [];
  
  // Add empty cells for days before month starts
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarDays.push(null);
  }
  
  // Add days of the month
  daysInMonth.forEach(day => {
    calendarDays.push(day);
  });

  const getAttendanceForDate = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return attendanceData.find(a => a.date === dateStr);
  };

  const getStatusIcon = (attendance) => {
    if (!attendance) return null;
    
    switch (attendance.status) {
      case 'Present':
        return <CheckCircle className="text-green-500" size={16} />;
      case 'Absent':
        return <XCircle className="text-red-500" size={16} />;
      case 'Leave':
        return <Calendar className="text-yellow-500" size={16} />;
      case 'OT':
        return <Clock className="text-blue-500" size={16} />;
      default:
        return null;
    }
  };

  const getStatusColor = (attendance) => {
    if (!attendance) return 'bg-gray-100 dark:bg-gray-700';
    
    switch (attendance.status) {
      case 'Present':
        return 'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700';
      case 'Absent':
        return 'bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700';
      case 'Leave':
        return 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-300 dark:border-yellow-700';
      case 'OT':
        return 'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700';
      default:
        return 'bg-gray-100 dark:bg-gray-700';
    }
  };

  const navigateMonth = (direction) => {
    setCurrentDate(direction === 'next' 
      ? addMonths(currentDate, 1) 
      : subMonths(currentDate, 1)
    );
  };

  if (!isOpen || !staffMember) return null;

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
          className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto mx-2 sm:mx-4"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex-1 min-w-0">
              <h2 className="text-lg sm:text-xl md:text-2xl font-semibold text-gray-900 dark:text-white truncate">
                Attendance Calendar - {staffMember.name}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                {staffMember.role}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          {/* Calendar */}
          <div className="p-3 sm:p-4 md:p-6">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600 dark:text-gray-400" />
              </button>
              <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
                {format(currentDate, 'MMMM yyyy')}
              </h3>
              <button
                onClick={() => navigateMonth('next')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600 dark:text-gray-400" />
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {/* Day Headers */}
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div
                  key={day}
                  className="text-center text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400 py-1 sm:py-2"
                >
                  {day}
                </div>
              ))}

              {/* Calendar Days */}
              {calendarDays.map((day, index) => {
                if (day === null) {
                  return <div key={`empty-${index}`} className="h-16 sm:h-20" />;
                }

                const attendance = getAttendanceForDate(day);
                const isToday = isSameDay(day, new Date());
                
                return (
                  <motion.div
                    key={day.toISOString()}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`h-16 sm:h-20 p-1 sm:p-2 border rounded-lg flex flex-col items-center justify-center relative ${
                      getStatusColor(attendance)
                    } ${isToday ? 'ring-2 ring-blue-500' : ''}`}
                  >
                    <span className={`text-xs sm:text-sm font-medium ${
                      isToday 
                        ? 'text-blue-600 dark:text-blue-400' 
                        : 'text-gray-700 dark:text-gray-300'
                    }`}>
                      {format(day, 'd')}
                    </span>
                    {attendance && (
                      <div className="mt-0.5 sm:mt-1 flex flex-col items-center gap-0.5 sm:gap-1">
                        {getStatusIcon(attendance)}
                        <span className="text-[10px] sm:text-xs text-gray-600 dark:text-gray-400 truncate w-full text-center">
                          {attendance.status}
                        </span>
                        {attendance.otHours && (
                          <span className="text-[10px] sm:text-xs text-blue-600 dark:text-blue-400 font-medium block truncate w-full text-center">
                            OT: {attendance.otHours}h
                          </span>
                        )}
                        {attendance.leaveReason && (
                          <span className="text-[10px] sm:text-xs text-yellow-600 dark:text-yellow-400 block truncate w-full text-center" title={attendance.leaveReason}>
                            Leave
                          </span>
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-4 sm:mt-6 flex flex-wrap gap-2 sm:gap-4 justify-center">
              <div className="flex items-center gap-2">
                <CheckCircle className="text-green-500" size={16} />
                <span className="text-sm text-gray-600 dark:text-gray-400">Present</span>
              </div>
              <div className="flex items-center gap-2">
                <XCircle className="text-red-500" size={16} />
                <span className="text-sm text-gray-600 dark:text-gray-400">Absent</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="text-yellow-500" size={16} />
                <span className="text-sm text-gray-600 dark:text-gray-400">Leave</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="text-blue-500" size={16} />
                <span className="text-sm text-gray-600 dark:text-gray-400">Overtime</span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

