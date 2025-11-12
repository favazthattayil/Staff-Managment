import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit, Trash2, Download, Filter, Zap } from 'lucide-react';
import { differenceInDays, isAfter, startOfDay } from 'date-fns';
import { attendanceStorage, staffStorage } from '../utils/storage';
import { exportToCSV } from '../utils/export';
import ConfirmationModal from '../components/Common/ConfirmationModal';
import Pagination from '../components/Common/Pagination';
import QuickUpdateModal from '../components/Attendance/QuickUpdateModal';
import FilterModal from '../components/Common/FilterModal';

export default function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [staff, setStaff] = useState([]);
  const [filteredAttendance, setFilteredAttendance] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [showQuickUpdate, setShowQuickUpdate] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState({});
  const [formData, setFormData] = useState({
    staffId: '',
    date: new Date().toISOString().split('T')[0],
    status: 'Present',
    note: '',
    leaveReason: '',
    otHours: '',
    otCharge: ''
  });

  const itemsPerPage = 10;

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterAttendance();
  }, [searchTerm, dateFrom, dateTo, attendance, appliedFilters]);

  const loadData = () => {
    const attendanceData = attendanceStorage.getAll();
    const staffData = staffStorage.getAll();
    setAttendance(attendanceData);
    setStaff(staffData);
    setFilteredAttendance(attendanceData);
  };

  const filterAttendance = () => {
    let filtered = [...attendance];

    // Date range filter
    if (dateFrom) {
      filtered = filtered.filter(a => a.date >= dateFrom);
    }
    if (dateTo) {
      filtered = filtered.filter(a => a.date <= dateTo);
    }

    // Applied filters from modal
    if (appliedFilters.staffName) {
      const term = appliedFilters.staffName.toLowerCase();
      filtered = filtered.filter(a => {
        const staffMember = staff.find(s => s.id === a.staffId);
        return staffMember?.name.toLowerCase().includes(term);
      });
    }
    if (appliedFilters.status) {
      filtered = filtered.filter(a => a.status === appliedFilters.status);
    }
    if (appliedFilters.date) {
      filtered = filtered.filter(a => a.date === appliedFilters.date);
    }

    // Search filter (fallback)
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(a => {
        const staffMember = staff.find(s => s.id === a.staffId);
        return (
          staffMember?.name.toLowerCase().includes(term) ||
          a.status.toLowerCase().includes(term) ||
          a.note.toLowerCase().includes(term)
        );
      });
    }

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    setFilteredAttendance(filtered);
    setCurrentPage(1);
  };

  const handleApplyFilters = (filters) => {
    setAppliedFilters(filters);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate Leave reason
    if (formData.status === 'Leave' && !formData.leaveReason.trim()) {
      alert('Please provide a reason for leave.');
      return;
    }

    // Validate date for new entries
    if (!editingAttendance && !canEditDate(formData.date)) {
      alert('You can only add attendance for today and the last 3 days.');
      return;
    }

    // Validate date for edits
    if (editingAttendance && !canEditDate(formData.date)) {
      alert('You can only edit attendance for today and the last 3 days.');
      return;
    }

    const submissionData = {
      ...formData,
      otHours: formData.otHours ? parseFloat(formData.otHours) : null,
      otCharge: formData.otCharge ? parseFloat(formData.otCharge) : null,
      leaveReason: formData.status === 'Leave' ? formData.leaveReason : null
    };

    if (editingAttendance) {
      attendanceStorage.update(editingAttendance.id, submissionData);
    } else {
      const newAttendance = {
        ...submissionData,
        id: Date.now().toString()
      };
      attendanceStorage.save(newAttendance);
    }
    loadData();
    setIsModalOpen(false);
    resetForm();
  };

  // Check if date is editable (today or last 3 days)
  const canEditDate = (date) => {
    const today = startOfDay(new Date());
    const targetDate = startOfDay(new Date(date));
    const daysDiff = differenceInDays(today, targetDate);
    return daysDiff >= 0 && daysDiff <= 3;
  };

  const handleEdit = (attendanceEntry) => {
    // Check if editable
    if (!canEditDate(attendanceEntry.date)) {
      alert('You can only edit attendance for today and the last 3 days.');
      return;
    }

    setEditingAttendance(attendanceEntry);
    setFormData({
      staffId: attendanceEntry.staffId,
      date: attendanceEntry.date,
      status: attendanceEntry.status,
      note: attendanceEntry.note || '',
      leaveReason: attendanceEntry.leaveReason || '',
      otHours: attendanceEntry.otHours || '',
      otCharge: attendanceEntry.otCharge || ''
    });
    setIsModalOpen(true);
  };

  // Calculate hourly rate from staff data
  const getHourlyRate = (staffId) => {
    const staffMember = staff.find(s => s.id === staffId);
    if (!staffMember) return 100; // Default ₹100/hour
    
    if (staffMember.salaryType === 'hourly') {
      return staffMember.salaryAmount;
    } else {
      // For monthly salary, assume 8 hours/day, 22 working days/month
      return (staffMember.salaryAmount / (22 * 8));
    }
  };

  // Handle OT hours change - auto-calculate OT charge
  const handleOtHoursChange = (value) => {
    const hours = parseFloat(value) || 0;
    setFormData(prev => ({
      ...prev,
      otHours: value,
      otCharge: hours > 0 ? (hours * getHourlyRate(prev.staffId)).toFixed(2) : ''
    }));
  };

  // Handle staff selection - reset OT if staff changes
  const handleStaffChange = (staffId) => {
    setFormData(prev => ({
      ...prev,
      staffId,
      otHours: '',
      otCharge: ''
    }));
  };

  const handleDelete = (id) => {
    attendanceStorage.delete(id);
    loadData();
    setDeleteId(null);
  };

  const resetForm = () => {
    setFormData({
      staffId: '',
      date: new Date().toISOString().split('T')[0],
      status: 'Present',
      note: '',
      leaveReason: '',
      otHours: '',
      otCharge: ''
    });
    setEditingAttendance(null);
  };

  const handleExport = () => {
    const exportData = filteredAttendance.map(a => {
      const staffMember = staff.find(s => s.id === a.staffId);
      return {
        'Staff Name': staffMember?.name || 'N/A',
        'Date': a.date,
        'Status': a.status,
        'Leave Reason': a.leaveReason || '',
        'OT Hours': a.otHours || '',
        'OT Charge': a.otCharge ? `₹${a.otCharge}` : '',
        'Note': a.note || ''
      };
    });
    exportToCSV(exportData, 'attendance_list');
  };

  const clearFilters = () => {
    setDateFrom('');
    setDateTo('');
    setSearchTerm('');
  };

  const totalPages = Math.ceil(filteredAttendance.length / itemsPerPage);
  const paginatedAttendance = filteredAttendance.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-3 sm:gap-4">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
          Attendance Management
        </h1>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <button
            onClick={() => setShowQuickUpdate(true)}
            className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 text-xs sm:text-sm flex-1 sm:flex-initial"
          >
            <Zap size={16} className="sm:w-[18px] sm:h-[18px]" />
            <span>Quick Update</span>
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-gray-600 text-white rounded-xl hover:bg-gray-700 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 text-xs sm:text-sm flex-1 sm:flex-initial"
          >
            <Download size={16} className="sm:w-[18px] sm:h-[18px]" />
            <span className="hidden xs:inline">Export CSV</span>
            <span className="xs:hidden">Export</span>
          </button>
          <button
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 text-xs sm:text-sm flex-1 sm:flex-initial"
          >
            <Plus size={16} className="sm:w-[18px] sm:h-[18px]" />
            <span>Add Attendance</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-3 sm:p-4 md:p-6 mb-4 sm:mb-6 space-y-3 sm:space-y-4">
        <div className="flex flex-col gap-3 sm:gap-4">
          <button
            onClick={() => setShowFilterModal(true)}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 shadow-md hover:shadow-lg w-full sm:w-auto text-sm sm:text-base"
          >
            <Search size={16} className="sm:w-[18px] sm:h-[18px]" />
            <span>Filter</span>
            {Object.values(appliedFilters).some(v => v) && (
              <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full ml-auto sm:ml-0">
                Active
              </span>
            )}
          </button>
        
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-end">
            <div className="flex-1">
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                From Date
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                To Date
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={clearFilters}
              className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-colors text-sm sm:text-base"
            >
              <Filter size={16} className="sm:w-[18px] sm:h-[18px]" />
              <span>Clear Filters</span>
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto -mx-3 sm:mx-0">
          <div className="inline-block min-w-full align-middle">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Staff Name
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider hidden sm:table-cell">
                    Date
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider hidden md:table-cell">
                    Note
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              <AnimatePresence>
                {paginatedAttendance.length === 0 ? (
                  <tr>
                    <td                     colSpan="5" className="px-3 sm:px-6 py-6 sm:py-8 text-center text-gray-500 dark:text-gray-400 text-sm sm:text-base">
                      No attendance records found
                    </td>
                  </tr>
                ) : (
                  paginatedAttendance.map((entry) => {
                    const staffMember = staff.find(s => s.id === entry.staffId);
                    return (
                      <motion.tr
                        key={entry.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-sm font-medium text-gray-900 dark:text-white">
                          <div className="flex flex-col">
                            <span>{staffMember?.name || 'N/A'}</span>
                            <span className="text-xs text-gray-500 dark:text-gray-400 sm:hidden">
                              {new Date(entry.date).toLocaleDateString()}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-sm text-gray-500 dark:text-gray-400 hidden sm:table-cell">
                          {new Date(entry.date).toLocaleDateString()}
                        </td>
                        <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            entry.status === 'Present'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : entry.status === 'Leave'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                              : entry.status === 'OT'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          }`}>
                            {entry.status}
                            {entry.otHours && ` (${entry.otHours}h)`}
                          </span>
                        </td>
                        <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-sm text-gray-500 dark:text-gray-400 hidden md:table-cell">
                          <span className="truncate block max-w-[200px]">{entry.note || (entry.leaveReason ? `Leave: ${entry.leaveReason}` : '-')}</span>
                        </td>
                        <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-right text-sm font-medium">
                          <div className="flex justify-end gap-1 sm:gap-2">
                            <button
                              onClick={() => handleEdit(entry)}
                              disabled={!canEditDate(entry.date)}
                              className={`text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 ${
                                !canEditDate(entry.date) ? 'opacity-50 cursor-not-allowed' : ''
                              }`}
                              title={!canEditDate(entry.date) ? 'Can only edit today and last 3 days' : 'Edit'}
                            >
                              <Edit size={18} />
                            </button>
                            <button
                              onClick={() => setDeleteId(entry.id)}
                              className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
</div>
      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => {
              setIsModalOpen(false);
              resetForm();
            }}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
            >
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                {editingAttendance ? 'Edit Attendance' : 'Add Attendance Record'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Staff Member *
                  </label>
                  <select
                    required
                    value={formData.staffId}
                    onChange={(e) => handleStaffChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select staff member</option>
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Status *
                  </label>
                  <select
                    required
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value, leaveReason: e.target.value !== 'Leave' ? '' : formData.leaveReason })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                    <option value="Leave">Leave</option>
                    <option value="OT">Overtime</option>
                  </select>
                </div>
                
                {formData.status === 'Leave' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Leave Reason *
                    </label>
                    <textarea
                      required
                      value={formData.leaveReason}
                      onChange={(e) => setFormData({ ...formData, leaveReason: e.target.value })}
                      rows="3"
                      placeholder="Please provide reason for leave..."
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </motion.div>
                )}

                {(formData.status === 'Present' || formData.status === 'OT') && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3"
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Overtime Hours
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={formData.otHours}
                        onChange={(e) => handleOtHoursChange(e.target.value)}
                        placeholder="Enter OT hours"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                      />
                      {formData.staffId && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          Hourly Rate: ₹{getHourlyRate(formData.staffId).toFixed(2)}/hr
                        </p>
                      )}
                    </div>
                    {formData.otHours && parseFloat(formData.otHours) > 0 && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          OT Charge (₹)
                          <span className="text-xs text-gray-500 ml-2">Auto-calculated (can override)</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.otCharge}
                          onChange={(e) => setFormData({ ...formData, otCharge: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    )}
                  </motion.div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Note
                  </label>
                  <textarea
                    value={formData.note}
                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex gap-3 justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      resetForm();
                    }}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    {editingAttendance ? 'Update' : 'Add'} Attendance
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmationModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={() => handleDelete(deleteId)}
        title="Delete Attendance Record"
        message="Are you sure you want to delete this attendance record? This action cannot be undone."
        confirmText="Delete"
        confirmClass="bg-red-600 hover:bg-red-700"
      />

      <QuickUpdateModal
        isOpen={showQuickUpdate}
        onClose={() => setShowQuickUpdate(false)}
        onUpdate={() => {
          loadData();
          setShowQuickUpdate(false);
        }}
      />

      <FilterModal
        isOpen={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        type="attendance"
        filters={appliedFilters}
        onApplyFilters={handleApplyFilters}
      />
    </motion.div>
  );
}


