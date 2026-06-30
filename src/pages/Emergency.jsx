// src/pages/Emergency.jsx
import { useState } from 'react';
import { ShieldAlert, AlertTriangle, Lock, UserCheck, Loader2 } from 'lucide-react';
import { activateEmergencyMode } from '../services/emergencyService';

export default function Emergency() {
  const [isActivating, setIsActivating] = useState(false);
  const [activated, setActivated] = useState(false);

  const handleActivate = async () => {
    setIsActivating(true);
    await activateEmergencyMode();
    setIsActivating(false);
    setActivated(true);
  };

  if (activated) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] p-6 text-center">
        {/* Updated success icon block */}
        <div className="relative w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <ShieldAlert size={40} className="text-green-600" />
          <div className="absolute -bottom-1 -right-1 bg-white p-1 rounded-full border border-green-200">
            <UserCheck size={20} className="text-green-700" />
          </div>
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900">Emergency Mode Active</h1>
        <p className="text-gray-500 mt-2 max-w-md">Nominee access has been granted. Operations dashboard is now redirected for the nominee.</p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 bg-gray-50 min-h-[calc(100vh-4rem)] font-['Inter']">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-[32px] p-8 md:p-12 shadow-xl border border-red-100 text-center">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8">
            <ShieldAlert size={40} className="text-[#DC2626]" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Activate Emergency Mode?</h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            This action will grant <strong>Priya Sharma</strong> (Nominee) full access to your business operations. This step is irreversible without manual re-authentication.
          </p>

          <div className="bg-gray-50 rounded-2xl p-6 mb-8 text-left border border-gray-100">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Lock size={16} /> Activation Protocol:
            </h3>
            <ul className="space-y-3">
              {[
                "Verifying owner unavailability...",
                "Transferring command to registered nominee...",
                "Securing sensitive account settings...",
                "Notifying stakeholders automatically."
              ].map((step, i) => (
                <li key={i} className="text-sm text-gray-600 flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center border text-xs font-bold text-gray-400">
                    {i + 1}
                  </div>
                  {step}
                </li>
              ))}
            </ul>
          </div>

          <button 
            onClick={handleActivate}
            disabled={isActivating}
            className="w-full flex items-center justify-center gap-3 bg-[#DC2626] hover:bg-red-700 text-white font-bold py-4 rounded-2xl transition-all shadow-lg hover:shadow-red-200"
          >
            {isActivating ? (
              <><Loader2 size={20} className="animate-spin" /> Verifying Credentials...</>
            ) : (
              <><AlertTriangle size={20} /> Confirm Activation</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}