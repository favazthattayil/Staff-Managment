import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import Staff from './pages/Staff';
import Attendance from './pages/Attendance';
import Customers from './pages/Customers';
import ProfitLoss from './pages/ProfitLoss';
import Settings from './pages/Settings';
import { theme } from './utils/theme';

function App() {
  useEffect(() => {
    theme.init();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<ProfitLoss />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="staff" element={<Staff />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="customers" element={<Customers />} />
          <Route path="profitloss" element={<ProfitLoss />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;


