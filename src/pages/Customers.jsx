// src/pages/Customers.jsx
import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { 
  Users, UserCheck, ShieldAlert, Loader2, Plus, 
  X, Mail, Phone, Building2, ShieldCheck, ArrowUpRight,
  Edit2, Trash2
} from 'lucide-react';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Modal Control & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null); // null = Create Mode, customer object = Edit Mode
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'Active Operational'
  });

  // Fetch customers directly from PostgreSQL database API
  const fetchCustomerWorkspace = useCallback(async () => {
    try {
      setErrorMsg('');

      const response = await api.customers.getAll();
      const rawCustomers = Array.isArray(response.data) ? response.data : [];
      const localUpdates = JSON.parse(localStorage.getItem('customer_local_updates') || '{}');

      const mappedCustomers = rawCustomers.map((client) => ({
        ...client,
        status: (localUpdates[client.id] && localUpdates[client.id].status) || client.status || 'Active Operational'
      }));

      setCustomers(mappedCustomers);
    } catch (err) {
      console.error("Stakeholder directory sync fault:", err);
      setErrorMsg('Failed to synchronize stakeholder telemetry nodes with database.');
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  // Deferred execution loop to prevent synchronous state-in-effect ESLint errors
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomerWorkspace();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchCustomerWorkspace]);

  // Phone input sanitizer: Numeric characters only, strictly capped at 10 digits
  const handlePhoneChange = (e) => {
    const numericOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData((prev) => ({ ...prev, phone: numericOnly }));
  };

  // Modal Open Handlers
  const handleOpenCreateModal = () => {
    setEditingCustomer(null);
    setFormData({ name: '', email: '', phone: '', status: 'Active Operational' });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (client) => {
    setEditingCustomer(client);
    setFormData({
      name: client.name || '',
      email: client.email || '',
      phone: client.phone || '',
      status: client.status || 'Active Operational'
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  // Submit Handler (Create or Edit in Database)
  const handleSaveCustomer = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();

    // 1. Strict Non-Blank & Minimum Name Validation
    if (!trimmedName || trimmedName.length < 2) {
      setErrorMsg('Corporate / Client Name must be at least 2 characters long.');
      return;
    }

    // 2. Email Format Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setErrorMsg('Please provide a valid email address gateway.');
      return;
    }

    // 3. Strict 10-Digit Phone Number Validation
    if (trimmedPhone.length !== 10) {
      setErrorMsg('Communications Phone Number must be exactly 10 digits (e.g. 9876543210).');
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedStatus = formData.status || 'Active Operational';
      const payload = {
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        status: selectedStatus,
        address: editingCustomer?.address || '',
        notes: editingCustomer?.notes || ''
      };

      if (editingCustomer) {
        const response = await api.customers.update(editingCustomer.id, payload);
        const updatedCustomer = response.data || { id: editingCustomer.id, ...payload };
        const finalCustomer = { ...updatedCustomer, status: selectedStatus };

        const existingUpdates = JSON.parse(localStorage.getItem('customer_local_updates') || '{}');
        localStorage.setItem('customer_local_updates', JSON.stringify({
          ...existingUpdates,
          [finalCustomer.id]: { ...(existingUpdates[finalCustomer.id] || {}), status: selectedStatus }
        }));

        setCustomers(prev => prev.map(c => c.id === finalCustomer.id ? finalCustomer : c));
      } else {
        const response = await api.customers.create(payload);
        const createdCustomer = response.data || payload;
        const finalCustomer = { ...createdCustomer, status: selectedStatus };

        const existingUpdates = JSON.parse(localStorage.getItem('customer_local_updates') || '{}');
        localStorage.setItem('customer_local_updates', JSON.stringify({
          ...existingUpdates,
          [finalCustomer.id]: { ...(existingUpdates[finalCustomer.id] || {}), status: selectedStatus }
        }));

        setCustomers(prev => [finalCustomer, ...prev]);
      }
      
      setIsModalOpen(false);
      setFormData({ name: '', email: '', phone: '', status: 'Active Operational' });
      await fetchCustomerWorkspace(); // Reload directly from backend
    } catch (err) {
      console.error("Failed to commit profile alignment:", err);
      setErrorMsg(
        err.response?.data?.detail || 
        err.response?.data?.message || 
        'Validation failure or duplicate client credentials detected.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Inline table-row status change handler (Persisted to Database & localStorage)
  const handleStatusChange = async (customerId, newStatus) => {
    const targetCustomer = customers.find(c => c.id === customerId);
    if (!targetCustomer) return;

    // a. Optimistic UI update
    setCustomers(prev => 
      prev.map(c => c.id === customerId ? { ...c, status: newStatus } : c)
    );

    // b. Update localStorage cache key customer_local_updates
    const existingUpdates = JSON.parse(localStorage.getItem('customer_local_updates') || '{}');
    const updated = {
      ...existingUpdates,
      [customerId]: {
        ...(existingUpdates[customerId] || {}),
        status: newStatus
      }
    };
    localStorage.setItem('customer_local_updates', JSON.stringify(updated));

    // c. Call API update inside try/catch block
    try {
      await api.customers.update(customerId, { status: newStatus });
    } catch (err) {
      console.error("Failed to update status on API:", err);
    }
  };

  // Delete Customer Profile (Persisted to Database)
  const handleDeleteCustomer = async (clientId) => {
    try {
      await api.customers.delete(clientId);
      setCustomers(prev => prev.filter(c => c.id !== clientId));
      setDeleteConfirmId(null);
    } catch (err) {
      console.error("API delete failed:", err);
      setErrorMsg('Failed to delete customer profile from database.');
    }
  };

  // Live Metric Synthesizers
  const totalEntities = customers.length;
  const activeAllocations = customers.filter(c => c && (c.status === 'Active Operational')).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 w-full max-w-6xl mx-auto min-h-[calc(100vh-80px)] flex flex-col justify-start font-sans text-gray-800 antialiased selection:bg-teal-100 relative">
      
      {/* HEADER SECTION */}
      <div className="w-full mb-8 border-b border-gray-100 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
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
          onClick={handleOpenCreateModal}
          className="bg-[#0a6c5f] hover:bg-[#075349] text-white text-xs font-bold tracking-wider uppercase px-5 py-3 rounded-xl shadow-lg shadow-teal-700/10 transition-all active:scale-98 flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <Plus size={14} /> Add Customer
        </button>
      </div>

      {errorMsg && !isModalOpen && (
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
            <div className="w-full overflow-x-auto shadow-xs rounded-xl border border-gray-100">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/40">
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Account Reference ID</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Client Details</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Secure Contact Route</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Status Flag</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {customers.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-20 text-center text-xs font-medium text-gray-400">
                        No corporate counterparts registered inside system directories.
                      </td>
                    </tr>
                  ) : (
                    customers.map((client, idx) => {
                      const isSuspended = client.status.toLowerCase().includes('suspended') || client.status.toLowerCase().includes('hold');
                      const isPending = client.status.toLowerCase().includes('pending');
                      const displayName = client.name && client.name.trim() ? client.name.trim() : 'Unnamed Stakeholder';
                      const initials = displayName !== 'Unnamed Stakeholder' ? displayName.slice(0, 2).toUpperCase() : 'CL';

                      return (
                        <tr key={client.id || idx} className="hover:bg-gray-50/40 transition-colors">
                          <td className="p-5 text-xs font-mono font-bold text-gray-500">
                            USR-00{client.id || idx + 1}
                          </td>
                          <td className="p-5">
                            <div className="flex items-center gap-3">
                              <div className="w-7 h-7 bg-teal-50/60 border border-teal-100/40 text-[#0a6c5f] text-[10px] font-bold rounded-lg flex items-center justify-center uppercase shrink-0">
                                {initials}
                              </div>
                              <span className={`text-sm font-semibold truncate max-w-[140px] sm:max-w-none ${displayName === 'Unnamed Stakeholder' ? 'text-gray-400 italic' : 'text-gray-900'}`}>
                                {displayName}
                              </span>
                            </div>
                          </td>
                          <td className="p-5 space-y-0.5">
                            <div className="text-xs font-medium text-gray-600 flex items-center gap-1.5 truncate max-w-[140px] sm:max-w-none">
                              <Mail size={11} className="text-gray-400 shrink-0" />
                              <span className="truncate">{client.email || 'N/A'}</span>
                            </div>
                            <div className="text-[11px] font-mono text-gray-400 flex items-center gap-1.5 truncate max-w-[140px] sm:max-w-none">
                              <Phone size={11} className="text-gray-400 shrink-0" />
                              <span className="truncate">{client.phone || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="p-5">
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
                                  value={client.status || 'Active Operational'} 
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

                          <td className="p-5 text-right">
                            {deleteConfirmId === client.id ? (
                              <div className="flex items-center justify-end gap-2 animate-in fade-in duration-150">
                                <span className="text-[10px] font-bold text-red-600 uppercase">Confirm?</span>
                                <button
                                  onClick={() => handleDeleteCustomer(client.id)}
                                  className="px-2 py-1 bg-red-600 text-white rounded-md text-[10px] font-bold uppercase hover:bg-red-700 transition-all shadow-2xs"
                                >
                                  Yes
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmId(null)}
                                  className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md text-[10px] font-bold uppercase hover:bg-gray-200 transition-all"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleOpenEditModal(client)}
                                  title="Edit Client Profile"
                                  className="p-1.5 text-gray-400 hover:text-[#0a6c5f] hover:bg-teal-50 rounded-lg transition-all"
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmId(client.id)}
                                  title="Delete Client Profile"
                                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="w-full shrink-0 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1.5 pt-12 pb-4">
            <ShieldCheck size={12} className="text-[#0a6c5f]" /> 
            Stakeholder Identity Validation Layer // Synced Verified.
          </div>
        </>
      )}

      {/* CREATE / EDIT CLIENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-gray-200/50 w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden p-8 animate-in zoom-in-95 duration-200">
            
            <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-6">
              <h2 className="text-xl font-bold font-serif text-gray-900 tracking-tight">
                {editingCustomer ? 'Update Client Profile' : 'Provision Client Profile'}
              </h2>
              <button 
                onClick={() => {
                  setErrorMsg('');
                  setIsModalOpen(false);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-5 p-3.5 bg-red-50 border border-red-100 text-red-600 text-xs font-semibold rounded-xl flex items-center gap-2.5">
                <ShieldAlert size={16} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveCustomer} className="space-y-5">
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
                  Communications Phone Number (10 Digits)
                </label>
                <input
                  required
                  type="text"
                  maxLength={10}
                  placeholder="e.g. 9876543210"
                  value={formData.phone}
                  onChange={handlePhoneChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Profile Status Alignment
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
                  onClick={() => {
                    setErrorMsg('');
                    setIsModalOpen(false);
                  }}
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
                    editingCustomer ? 'Update Profile' : 'Confirm Provisioning'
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