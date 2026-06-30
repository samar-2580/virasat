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
  ShieldAlert // Added back for Emergency Mode
} from 'lucide-react';

export default function Sidebar() {
  const menuItems = [
    { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/customers', name: 'Customers', icon: Users },
    { path: '/orders', name: 'Orders', icon: ShoppingCart },
    { path: '/inventory', name: 'Inventory', icon: Package },
    { path: '/ai-memory', name: 'AI Memory', icon: Brain },
    { path: '/business-health', name: 'Business Health', icon: HeartPulse },
    { path: '/nominee', name: 'Nominee', icon: UserCheck },
    { path: '/emergency', name: 'Emergency Mode', icon: ShieldAlert }, // Added back
    { path: '/settings', name: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-100 flex flex-col p-6">
      <div className="flex items-center gap-2 text-[#0F766E] font-bold text-xl mb-10 px-2">
        Virasat
      </div>
      
      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? 'bg-[#0F766E]/10 text-[#0F766E] font-medium' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`
            }
          >
            <item.icon size={20} />
            {item.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}