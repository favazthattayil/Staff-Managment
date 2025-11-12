/**
 * Sample data for testing
 */

export const generateSampleData = () => {
  // Sample Staff
  const staffList = [
    {
      id: '1',
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '+1234567890',
      role: 'Manager',
      salaryType: 'monthly',
      salaryAmount: 5000,
      status: 'active'
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      phone: '+1234567891',
      role: 'Developer',
      salaryType: 'monthly',
      salaryAmount: 4000,
      status: 'active'
    },
    {
      id: '3',
      name: 'Bob Johnson',
      email: 'bob.johnson@example.com',
      phone: '+1234567892',
      role: 'Designer',
      salaryType: 'hourly',
      salaryAmount: 25,
      status: 'active'
    }
  ];

  // Sample Customers
  const customerList = [
    {
      id: '1',
      name: 'Alice Brown',
      company: 'Tech Corp',
      phone: '+1987654321',
      email: 'alice@techcorp.com'
    },
    {
      id: '2',
      name: 'Charlie Wilson',
      company: 'Design Studio',
      phone: '+1987654322',
      email: 'charlie@designstudio.com'
    },
    {
      id: '3',
      name: 'Diana Martinez',
      company: 'Marketing Plus',
      phone: '+1987654323',
      email: 'diana@marketingplus.com'
    }
  ];

  // Sample Attendance
  const attendanceList = [];
  const today = new Date();
  staffList.forEach(staff => {
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      attendanceList.push({
        id: `att_${staff.id}_${i}`,
        staffId: staff.id,
        date: date.toISOString().split('T')[0],
        status: Math.random() > 0.2 ? 'Present' : 'Absent',
        note: i === 0 ? 'On time' : ''
      });
    }
  });

  // Sample Transactions
  const transactionList = [];
  customerList.forEach(customer => {
    for (let i = 0; i < 10; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const isSale = Math.random() > 0.3;
      const amount = Math.floor(Math.random() * 5000) + 500;
      const cost = isSale ? Math.floor(amount * 0.6) : amount;
      
      transactionList.push({
        id: `txn_${customer.id}_${i}`,
        customerId: customer.id,
        txnType: isSale ? 'sale' : 'expense',
        amount,
        cost,
        date: date.toISOString().split('T')[0],
        description: isSale 
          ? `Product sale ${i + 1}` 
          : `Expense item ${i + 1}`
      });
    }
  });

  // Save to localStorage (merge with existing data)
  if (typeof Storage !== 'undefined') {
    const existingStaff = JSON.parse(localStorage.getItem('staffList') || '[]');
    const existingCustomers = JSON.parse(localStorage.getItem('customerList') || '[]');
    const existingAttendance = JSON.parse(localStorage.getItem('attendanceList') || '[]');
    const existingTransactions = JSON.parse(localStorage.getItem('transactionList') || '[]');

    // Merge - avoid duplicates by checking IDs
    const mergedStaff = [...existingStaff];
    staffList.forEach(newStaff => {
      if (!mergedStaff.find(s => s.id === newStaff.id)) {
        mergedStaff.push(newStaff);
      }
    });

    const mergedCustomers = [...existingCustomers];
    customerList.forEach(newCustomer => {
      if (!mergedCustomers.find(c => c.id === newCustomer.id)) {
        mergedCustomers.push(newCustomer);
      }
    });

    const mergedAttendance = [...existingAttendance, ...attendanceList];
    const mergedTransactions = [...existingTransactions, ...transactionList];

    localStorage.setItem('staffList', JSON.stringify(mergedStaff));
    localStorage.setItem('customerList', JSON.stringify(mergedCustomers));
    localStorage.setItem('attendanceList', JSON.stringify(mergedAttendance));
    localStorage.setItem('transactionList', JSON.stringify(mergedTransactions));
  }

  return { staffList, customerList, attendanceList, transactionList };
};

