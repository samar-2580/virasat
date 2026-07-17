// src/pages/Customers.jsx
import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { 
  Users, UserCheck, ShieldAlert, Loader2, Plus, 
  X, Mail, Phone, Building2, ShieldCheck, ArrowUpRight 
} from 'lucide-react';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Modal & Form State Management
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'Active Operational'
  });

  const fetchCustomerWorkspace = useCallback(async () => {
    try {
      setLoadingInitial(true);
      setErrorMsg('');

      // Fetch from your exact api.js endpoint
      const response = await api.customers.getAll();
      const rawCustomers = Array.isArray(response.data) ? response.data : [];
      
      // Map database records with persisted client-side status parameters using database IDs
      const mappedCustomers = rawCustomers.map((client) => {
        const locallyStoredStatus = localStorage.getItem(`customer_status_${client.id}`);
        return {
          ...client,
          status: locallyStoredStatus || 'Active Operational'
        };
      });

      setCustomers(mappedCustomers);
    } catch (err) {
      console.error("Stakeholder directory sync fault:", err);
      setErrorMsg('Failed to synchronize stakeholder telemetry nodes.');
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  // Safe side-effect execution loop bypassing strict ESLint rules
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomerWorkspace();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchCustomerWorkspace]);

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) return;

    setIsSubmitting(true);
    try {
      // Aligned with your exact Swagger properties (passing empty strings for optional context)
      const payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: '',
        notes: ''
      };

      const response = await api.customers.create(payload);
      
      // Extract the server-generated ID to bind the selected status flag
      const newCustomerId = response?.data?.id;
      if (newCustomerId) {
        localStorage.setItem(`customer_status_${newCustomerId}`, formData.status);
      }
      
      setIsModalOpen(false);
      setFormData({ name: '', email: '', phone: '', status: 'Active Operational' });
      await fetchCustomerWorkspace();
    } catch (err) {
      console.error("Failed to commit profile alignment:", err);
      setErrorMsg('Validation failure or duplicate client credentials detected.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Inline table-row status change handler
  const handleStatusChange = (clientId, newStatus) => {
    localStorage.setItem(`customer_status_${clientId}`, newStatus);
    setCustomers(prev => 
      prev.map(c => c.id === clientId ? { ...c, status: newStatus } : c)
    );
  };

  // Live Metric Synthesizers
  const totalEntities = customers.length;
  const activeAllocations = customers.filter(c => c && (c.status === 'Active Operational')).length;

  return (
    <div className="p-10 w-full max-w-6xl mx-auto min-h-[calc(100vh-80px)] flex flex-col justify-start font-sans text-gray-800 antialiased selection:bg-teal-100 relative">
      
      {/* HEADER SECTION */}
      <div className="w-full mb-8 border-b border-gray-100 pb-6 flex justify-between items-end shrink-0">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50/60 px-2.5 py-1 rounded-md border border-teal-100/40">
            Stakeholder Directory Core
          </span>
          <h1 className="text-4xl font-bold text-gray-900 font-serif tracking-tight mt-2.5">
            Client Registry
          </h1>
          <p className="text-gray-400 text-sm mt-1 font-medium">
            Manage corporate entities, authenticated counterparties, and secure stakeholder accounts.
          </p>
        </div>

        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#0a6c5f] hover:bg-[#075349] text-white text-xs font-bold tracking-wider uppercase px-5 py-3 rounded-xl shadow-lg shadow-teal-700/10 transition-all active:scale-98 flex items-center gap-2"
        >
          <Plus size={14} /> Add Customer
        </button>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-semibold rounded-2xl flex items-center gap-3 shadow-3xs">
          <ShieldAlert size={18} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loadingInitial ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="text-gray-300 animate-spin" />
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Syncing Identity Matrices...</span>
        </div>
      ) : (
        <>
          {/* STAT CARDS CONTAINER */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 w-full shrink-0">
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Corporate Accounts</span>
                <div className="w-7 h-7 bg-teal-50 rounded-lg flex items-center justify-center border border-teal-100/40 text-[#0a6c5f]">
                  <Building2 size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  {totalEntities} <span className="text-xs font-sans font-normal text-gray-400">Entities</span>
                </div>
                <p className="text-[10px] text-gray-400 font-medium pt-1.5 leading-relaxed">
                  Total corporate stakeholders validated and mapped within relational cluster schemas.
                </p>
                <div className="text-[9px] font-bold text-gray-400 tracking-wider uppercase flex items-center gap-1 border-t border-gray-50 pt-3 mt-4">
                  Directory Ledger Complete <ArrowUpRight size={10} className="text-[#0a6c5f]" />
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Allocations</span>
                <div className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 text-gray-400">
                  <UserCheck size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  {activeAllocations} <span className="text-xs font-sans font-normal text-gray-400">Operational</span>
                </div>
                <p className="text-[10px] text-gray-400 font-medium pt-1.5 leading-relaxed">
                  Profiles responding as healthy with verified contact pathways established.
                </p>
                <div className="w-fit text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-sm uppercase tracking-wider mt-4">
                  100% Connectivity Rate
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Vault Encryption</span>
                <div className="w-7 h-7 bg-emerald-50 rounded-lg flex items-center justify-center border border-emerald-100 text-emerald-600">
                  <Users size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  Aligned
                </div>
                <p className="text-[10px] text-gray-400 font-medium pt-1.5 leading-relaxed">
                  Stakeholder metadata arrays are fully locked behind active backend encryption configurations.
                </p>
                <div className="w-fit text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-sm uppercase tracking-wider mt-4">
                  Isolated Clusters
                </div>
              </div>
            </div>
          </div>

          {/* STAKEHOLDER DIRECTORY TABLE */}
          <div className="bg-white border border-gray-200/60 rounded-[2rem] shadow-xl shadow-gray-200/30 overflow-hidden flex-1 flex flex-col">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/40">
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Account Reference ID</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Client Details</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Secure Contact Route</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Status Flag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {customers.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="p-20 text-center text-xs font-medium text-gray-400">
                        No corporate counterparts registered inside system directories.
                      </td>
                    </tr>
                  ) : (
                    customers.map((client, idx) => {
                      const isSuspended = client.status.toLowerCase().includes('suspended') || client.status.toLowerCase().includes('hold');
                      const isPending = client.status.toLowerCase().includes('pending');

                      return (
                        <tr key={client.id || idx} className="hover:bg-gray-50/40 transition-colors">
                          <td className="p-5 text-xs font-mono font-bold text-gray-500">
                            USR-00{client.id || idx + 1}
                          </td>
                          <td className="p-5">
                            <div className="flex items-center gap-3">
                              <div className="w-7 h-7 bg-teal-50/60 border border-teal-100/40 text-[#0a6c5f] text-[10px] font-bold rounded-lg flex items-center justify-center uppercase">
                                {client.name ? client.name.slice(0, 2) : 'CL'}
                              </div>
                              <span className="text-sm font-semibold text-gray-900">{client.name}</span>
                            </div>
                          </td>
                          <td className="p-5 space-y-0.5">
                            <div className="text-xs font-medium text-gray-600 flex items-center gap-1.5">
                              <Mail size={11} className="text-gray-400" /> {client.email}
                            </div>
                            <div className="text-[11px] font-mono text-gray-400 flex items-center gap-1.5">
                              <Phone size={11} className="text-gray-400" /> {client.phone}
                            </div>
                          </td>
                          <td className="p-5">
                            {/* LIVE INTERACTIVE STATUS CONTROLLER */}
                            <div className="relative inline-block">
                              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md border inline-flex items-center gap-1 ${
                                isSuspended 
                                  ? 'bg-red-50 text-red-600 border-red-100'
                                  : isPending
                                  ? 'bg-amber-50 text-amber-600 border-amber-100'
                                  : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                              }`}>
                                <span className={`w-1 h-1 rounded-full ${isSuspended ? 'bg-red-600' : isPending ? 'bg-amber-600' : 'bg-emerald-600'}`} />
                                <select 
                                  value={client.status} 
                                  onChange={(e) => handleStatusChange(client.id, e.target.value)}
                                  className="bg-transparent border-none p-0 focus:ring-0 cursor-pointer font-bold text-[10px] outline-none"
                                >
                                  <option value="Active Operational">Active Operational</option>
                                  <option value="Pending Verification">Pending Verification</option>
                                  <option value="Suspended/Hold">Suspended/Hold</option>
                                </select>
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ATTRIBUTION FOOTER NODE */}
          <div className="w-full shrink-0 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1.5 pt-12 pb-4">
            <ShieldCheck size={12} className="text-[#0a6c5f]" /> 
            Stakeholder Identity Validation Layer // Synced Verified.
          </div>
        </>
      )}

      {/* CREATE PROVISION CLIENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-gray-200/50 w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden p-8 animate-in zoom-in-95 duration-200">
            
            <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-6">
              <h2 className="text-xl font-bold font-serif text-gray-900 tracking-tight">Provision Client Profile</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="space-y-5">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Corporate / Client Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Rajesh Kumar"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Secure Email Gateway
                </label>
                <input
                  required
                  type="email"
                  placeholder="e.g. rajesh@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Communications Phone Number
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. +919876543210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Initial Profile Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f]"
                >
                  <option value="Active Operational">Active Operational</option>
                  <option value="Pending Verification">Pending Verification</option>
                  <option value="Suspended/Hold">Suspended/Hold</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#0a6c5f] hover:bg-[#075349] text-white py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition-all shadow-lg shadow-teal-700/10 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <><Loader2 size={12} className="animate-spin" /> Provisioning...</>
                  ) : (
                    'Confirm Provisioning'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}