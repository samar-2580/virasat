// src/components/layout/Sidebar.jsx
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  ShoppingCart, 
  Brain, 
  HeartPulse, 
  UserCheck, 
  Settings,
  Shield,
  X
} from 'lucide-react';

export default function Sidebar({ isMobileMenuOpen = false, setIsMobileMenuOpen }) {
  const menuItems = [
    { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/customers', name: 'Customers', icon: Users },
    { path: '/orders', name: 'Orders', icon: ShoppingCart },
    { path: '/inventory', name: 'Inventory', icon: Package },
    { path: '/ai-memory', name: 'AI Memory', icon: Brain },
    { path: '/business-health', name: 'Business Health', icon: HeartPulse },
    { path: '/nominee', name: 'Nominee Vault', icon: UserCheck },
    { path: '/settings', name: 'Settings', icon: Settings },
  ];

  const handleClose = () => {
    if (setIsMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      <div 
        className={`fixed inset-0 bg-gray-900/40 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300 ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={handleClose}
      />

      {/* Sidebar / Off-Canvas Drawer */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200/80 flex flex-col p-4 h-screen font-sans shrink-0 select-none transition-transform duration-300 ease-in-out lg:static lg:z-auto lg:translate-x-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* BRAND HEADER */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-2.5 mb-7 pt-2">
            <div className="flex items-center gap-2.5">
              <Shield size={22} className="text-[#0a6c5f] shrink-0" />
              <h1 className="font-serif font-bold text-2xl text-gray-900 tracking-tight">
                Virasat
              </h1>
            </div>
            <button
              onClick={handleClose}
              className="p-1 text-gray-500 hover:text-gray-800 rounded-lg hover:bg-gray-100 transition-colors lg:hidden cursor-pointer"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>

          {/* NAVIGATION ITEMS */}
          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={handleClose}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 ${
                      isActive
                        ? 'bg-[#0a6c5f]/10 text-[#0a6c5f] font-bold'
                        : 'text-gray-600 font-semibold hover:bg-gray-50 hover:text-gray-900'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon 
                        size={19} 
                        className={`shrink-0 transition-colors ${
                          isActive ? 'text-[#0a6c5f]' : 'text-gray-400 group-hover:text-gray-600'
                        }`} 
                      />
                      <span className="truncate tracking-tight">{item.name}</span>

                      {/* Active Left Indicator Pill */}
                      {isActive && (
                        <div className="absolute left-0 top-2 bottom-2 w-1 bg-[#0a6c5f] rounded-r-full" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}