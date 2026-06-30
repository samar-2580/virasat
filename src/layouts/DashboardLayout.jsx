// src/layouts/DashboardLayout.jsx
import { Outlet, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar'; 

export default function DashboardLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Navigate back to the landing page
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-[#F5F7FA]">
      {/* Sidebar remains fixed on the left */}
      <Sidebar />
      
      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header container */}
        <header className="h-20 px-8 flex items-center justify-end border-b border-gray-100 bg-white/50 backdrop-blur-sm">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-white text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-all font-medium text-sm shadow-sm hover:shadow-md"
          >
            <LogOut size={16} /> Logout
          </button>
        </header>

        {/* Dynamic content area */}
        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}