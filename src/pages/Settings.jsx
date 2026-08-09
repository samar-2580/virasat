// src/pages/Settings.jsx
import { useState } from 'react';
import { User, Bell, Palette, Shield, Save } from 'lucide-react';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', name: 'Profile', icon: <User size={18} /> },
    { id: 'notifications', name: 'Notifications', icon: <Bell size={18} /> },
    { id: 'theme', name: 'Appearance', icon: <Palette size={18} /> },
    { id: 'security', name: 'Security', icon: <Shield size={18} /> },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-[#F5F7FA] min-h-[calc(100vh-4rem)] font-sans">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-gray-900 tracking-tight mb-8">Settings</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <div className="w-full lg:w-64 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === tab.id 
                  ? 'bg-white text-[#0F766E] shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.icon}
              {tab.name}
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="flex-1 bg-white rounded-[20px] p-4 sm:p-6 lg:p-8 shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 mb-6 capitalize">{activeTab} Settings</h2>
          
          <div className="space-y-6 max-w-xl">
            {activeTab === 'profile' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Business Name</label>
                  <input type="text" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200" placeholder="Gupta Traders" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Owner Email</label>
                  <input type="email" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200" placeholder="owner@guptatraders.in" />
                </div>
              </>
            )}
            
            {activeTab !== 'profile' && (
              <div className="py-12 text-center text-gray-400">
                <p>Configuration for {activeTab} will be available in the next version.</p>
              </div>
            )}

            <button className="flex items-center gap-2 bg-[#0F766E] text-white px-6 py-3 rounded-xl font-medium hover:bg-[#0d635c] transition-colors">
              <Save size={18} />
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}