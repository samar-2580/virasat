// src/layouts/DashboardLayout.jsx
import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Shield } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar'; 

export default function DashboardLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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
      {/* Sidebar - Locked on desktop, drawer on mobile */}
      <Sidebar 
        isMobileMenuOpen={isMobileMenuOpen} 
        setIsMobileMenuOpen={setIsMobileMenuOpen} 
      />
      
      {/* Main Content Pane - Handles vertical scrolling */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden">
        
        {/* Top Header Bar */}
        <header className="h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between lg:justify-end border-b border-gray-200/60 bg-white/70 backdrop-blur-md shrink-0 z-10">
          
          {/* Mobile/Tablet Header Brand & Menu Toggle */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2 text-gray-600 hover:text-gray-900 rounded-xl hover:bg-gray-100/80 transition-colors cursor-pointer"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <div className="flex items-center gap-2">
              <Shield size={22} className="text-[#0a6c5f] shrink-0" />
              <h1 className="font-serif font-bold text-xl text-gray-900 tracking-tight">
                Virasat
              </h1>
            </div>
          </div>

          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-50/60 hover:bg-red-100/80 text-red-600 border border-red-200/60 rounded-xl transition-all font-semibold text-sm cursor-pointer shadow-2xs"
          >
            <LogOut size={16} /> Logout
          </button>
        </header>

        {/* Page Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}