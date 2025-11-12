/**
 * LocalStorage utility functions for CRUD operations
 * Abstraction layer ready for future API integration
 */

// Generic storage operations
export const storage = {
  get: (key, defaultValue = []) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error reading from localStorage key "${key}":`, error);
      return defaultValue;
    }
  },

  save: (key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`Error saving to localStorage key "${key}":`, error);
      return false;
    }
  },

  clear: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error clearing localStorage key "${key}":`, error);
      return false;
    }
  },

  clearAll: () => {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing all localStorage:', error);
      return false;
    }
  }
};

// Staff operations
export const staffStorage = {
  getAll: () => storage.get('staffList', []),
  save: (staff) => {
    const list = staffStorage.getAll();
    list.push(staff);
    return storage.save('staffList', list);
  },
  update: (id, updatedStaff) => {
    const list = staffStorage.getAll();
    const index = list.findIndex(s => s.id === id);
    if (index !== -1) {
      list[index] = { ...updatedStaff, id };
      return storage.save('staffList', list);
    }
    return false;
  },
  delete: (id) => {
    const list = staffStorage.getAll();
    const filtered = list.filter(s => s.id !== id);
    return storage.save('staffList', filtered);
  }
};

// Attendance operations
export const attendanceStorage = {
  getAll: () => storage.get('attendanceList', []),
  save: (attendance) => {
    const list = attendanceStorage.getAll();
    list.push(attendance);
    return storage.save('attendanceList', list);
  },
  update: (id, updatedAttendance) => {
    const list = attendanceStorage.getAll();
    const index = list.findIndex(a => a.id === id);
    if (index !== -1) {
      list[index] = { ...updatedAttendance, id };
      return storage.save('attendanceList', list);
    }
    return false;
  },
  delete: (id) => {
    const list = attendanceStorage.getAll();
    const filtered = list.filter(a => a.id !== id);
    return storage.save('attendanceList', filtered);
  }
};

// Customer operations
export const customerStorage = {
  getAll: () => storage.get('customerList', []),
  save: (customer) => {
    const list = customerStorage.getAll();
    list.push(customer);
    return storage.save('customerList', list);
  },
  update: (id, updatedCustomer) => {
    const list = customerStorage.getAll();
    const index = list.findIndex(c => c.id === id);
    if (index !== -1) {
      list[index] = { ...updatedCustomer, id };
      return storage.save('customerList', list);
    }
    return false;
  },
  delete: (id) => {
    const list = customerStorage.getAll();
    const filtered = list.filter(c => c.id !== id);
    return storage.save('customerList', filtered);
  }
};

// Transaction operations
export const transactionStorage = {
  getAll: () => storage.get('transactionList', []),
  save: (transaction) => {
    const list = transactionStorage.getAll();
    list.push(transaction);
    return storage.save('transactionList', list);
  },
  update: (id, updatedTransaction) => {
    const list = transactionStorage.getAll();
    const index = list.findIndex(t => t.id === id);
    if (index !== -1) {
      list[index] = { ...updatedTransaction, id };
      return storage.save('transactionList', list);
    }
    return false;
  },
  delete: (id) => {
    const list = transactionStorage.getAll();
    const filtered = list.filter(t => t.id !== id);
    return storage.save('transactionList', filtered);
  }
};


