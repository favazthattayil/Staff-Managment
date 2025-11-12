# Staff Management System

A complete front-end web application built with React and Tailwind CSS for managing staff, attendance, customers, and profit/loss tracking. All data is stored locally using LocalStorage.

## Features

### 📋 Modules

1. **Staff Module**
   - Add, edit, delete, and list staff records
   - Fields: id, name, email, phone, role, salaryType, salaryAmount, status
   - Search and pagination support

2. **Attendance Module**
   - Add, edit, delete attendance entries
   - Fields: id, staffId, date, status (Present/Absent), note
   - Date-range filter (from–to)
   - Search and pagination support

3. **Customer Module**
   - Add, edit, delete customers
   - Fields: id, name, company, phone, email
   - Search and pagination support

4. **Profit & Loss Module**
   - Add transactions for each customer
   - Fields: id, customerId, txnType (sale, expense), amount, cost, date, description
   - Calculate and display profit = totalSales – totalCost
   - Date-wise charts using Chart.js with filter (from–to)
   - Line chart for daily profit trend
   - Bar chart for sales vs. cost

### 🎨 UI Features

- **Dashboard Layout**: Sidebar and topbar navigation
- **React Router**: Separate pages for each module
- **TailwindCSS**: Modern, responsive styling
- **Dark/Light Theme**: Toggle with LocalStorage persistence
- **Framer Motion**: Smooth transitions and animations
- **CSV Export**: Export table data to CSV
- **Responsive Design**: Mobile and desktop support
- **Confirmation Modals**: Before deletion actions
- **Sample Data**: Button to load test data

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Project Structure

```
staff-management/
├── src/
│   ├── components/
│   │   ├── Common/
│   │   │   ├── ConfirmationModal.jsx
│   │   │   ├── Pagination.jsx
│   │   │   └── LoadSampleData.jsx
│   │   └── Layout/
│   │       ├── Sidebar.jsx
│   │       ├── Topbar.jsx
│   │       └── Layout.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Staff.jsx
│   │   ├── Attendance.jsx
│   │   ├── Customers.jsx
│   │   └── ProfitLoss.jsx
│   ├── utils/
│   │   ├── storage.js       # LocalStorage CRUD utilities
│   │   ├── theme.js         # Theme management
│   │   ├── export.js        # CSV export utility
│   │   └── sampleData.js    # Sample data generator
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## Usage

### Initial Setup

1. The app starts with empty LocalStorage
2. Click "Load Sample Data" in the topbar to populate with test data
3. Navigate between modules using the sidebar

### Staff Management

- Click "Add Staff" to create a new staff member
- Use the search bar to filter staff
- Click edit/delete icons to modify records
- Export data to CSV for external use

### Attendance Tracking

- Add attendance records with staff selection
- Filter by date range using "From Date" and "To Date"
- Search by staff name, status, or note
- Export attendance reports

### Customer Management

- Add customers with company information
- Search by name, company, email, or phone
- Manage customer database with full CRUD operations

### Profit & Loss

- Add transactions (sales or expenses) for customers
- View daily profit trends in line chart
- Compare sales vs. costs in bar chart
- Filter by date range to analyze specific periods
- View calculated profit/loss for each transaction

## Data Storage

All data is stored in browser LocalStorage with the following keys:
- `staffList`: Staff records
- `attendanceList`: Attendance records
- `customerList`: Customer records
- `transactionList`: Transaction records
- `theme`: Current theme preference (light/dark)

## Clearing Data

Click "Clear All Data" in the topbar to remove all stored data. A confirmation modal will appear before deletion.

## Future Enhancements

The codebase is structured to easily integrate with a backend API:
- Storage utilities in `utils/storage.js` can be replaced with API calls
- All CRUD operations are abstracted and ready for API integration
- Component structure supports async data fetching

## Technologies Used

- **React 18**: UI framework
- **React Router**: Navigation
- **Tailwind CSS**: Styling
- **Framer Motion**: Animations
- **Chart.js**: Data visualization
- **Vite**: Build tool
- **Lucide React**: Icons

## License

MIT


