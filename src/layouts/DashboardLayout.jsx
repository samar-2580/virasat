// src/layouts/DashboardLayout.jsx
import { Outlet, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar'; 

export default function DashboardLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear authentication state
    localStorage.removeItem('virasat_token');
    localStorage.removeItem('user');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authUser');
    
    // Redirect to login page
    navigate('/login');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#FAFBFD] font-sans antialiased">
      {/* Sidebar - Locked on the left */}
      <Sidebar />
      
      {/* Main Content Pane - Handles vertical scrolling */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden">
        
        {/* Top Header Bar */}
        <header className="h-20 px-8 flex items-center justify-end border-b border-gray-200/60 bg-white/70 backdrop-blur-md shrink-0 z-10">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-50/60 hover:bg-red-100/80 text-red-600 border border-red-200/60 rounded-xl transition-all font-semibold text-sm cursor-pointer shadow-2xs"
          >
            <LogOut size={16} /> Logout
          </button>
        </header>

        {/* Page Content Viewport */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}