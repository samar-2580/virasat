// src/routes/AppRouter.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Landing from '../pages/Landing';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Customers from '../pages/Customers';
import Orders from '../pages/Orders';
import Inventory from '../pages/Inventory';
import AIMemory from '../pages/AIMemory';
import BusinessHealth from '../pages/BusinessHealth';
import Emergency from '../pages/Emergency';
import Nominee from '../pages/Nominee';
import Settings from '../pages/Settings';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes (No Owner Login Required) */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/emergency-portal" element={<Emergency />} />

        {/* Protected Owner Dashboard Routes */}
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/ai-memory" element={<AIMemory />} />
          <Route path="/business-health" element={<BusinessHealth />} />
          <Route path="/nominee" element={<Nominee />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}