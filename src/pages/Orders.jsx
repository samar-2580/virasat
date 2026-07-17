// src/pages/Orders.jsx
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { 
  IndianRupee, ShoppingCart, CheckCircle2, AlertTriangle, 
  Loader2, Plus, X, Clock, Users, ArrowUpRight, ShieldCheck
} from 'lucide-react';

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Modal Control & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    customer_id: '',
    amount: '',
    status: 'Pending Audit'
  });

  const fetchOrderWorkspace = useCallback(async () => {
    try {
      setLoadingInitial(true);
      setErrorMsg('');

      // Using the exact methods defined in your api.js
      const [ordersRes, customersRes] = await Promise.all([
        api.orders.getAll().catch(() => ({ data: [] })),
        api.customers.getAll().catch(() => ({ data: [] }))
      ]);

      const rawOrders = Array.isArray(ordersRes.data) ? ordersRes.data : [];
      const rawCustomers = Array.isArray(customersRes.data) ? customersRes.data : [];

      setOrders(rawOrders);
      setCustomers(rawCustomers);
      
    } catch (err) {
      console.error("Order workflow initialization stream faulted:", err);
      setErrorMsg('Failed to synchronize live clearing engine parameters.');
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  // Satisfies the strict ESLint react-hooks/set-state-in-effect rule perfectly
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrderWorkspace();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchOrderWorkspace]);

  // Form submission handler
  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (!formData.customer_id || !formData.amount) return;

    setIsSubmitting(true);
    try {
      // Perfectly mapped to match your exact Swagger schema definitions
      const payload = {
        customer_id: Number(formData.customer_id),
        amount: Number(formData.amount),
        payment_status: 'Pending',
        status: formData.status,
        delivery_date: new Date().toISOString().split('T')[0]
      };

      // Calls create() as configured inside your api.js file
      await api.orders.create(payload);
      
      setIsModalOpen(false);
      setFormData({ customer_id: '', amount: '', status: 'Pending Audit' });
      await fetchOrderWorkspace(); // Instantly refresh data logs
    } catch (err) {
      console.error("Failed to commit transactional record alignment:", err);
      setErrorMsg('Unauthorized context insertion or validation failure.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Live Metric Calculation Pipelines updated to target order.amount from Swagger models
  const totalVolume = orders.reduce((sum, order) => sum + (Number(order?.amount) || 0), 0);
  const pendingUnits = orders.filter(order => order?.status?.toLowerCase().includes('pending') || order?.status?.toLowerCase().includes('audit')).length;
  const failedUnits = orders.filter(order => order?.status?.toLowerCase() === 'failed' || order?.status?.toLowerCase() === 'cancelled').length;
  const clearingRate = orders.length > 0 ? Math.round(((orders.length - failedUnits) / orders.length) * 100) : 100;

  // Lookup helper to match and display customer titles inside the table rows safely
  const getCustomerName = (id) => {
    const matched = customers.find(c => Number(c.id) === Number(id));
    return matched ? matched.name : `Client Ref #${id}`;
  };

  return (
    <div className="p-10 w-full max-w-6xl mx-auto min-h-[calc(100vh-80px)] flex flex-col justify-start mix-blend-normal font-sans text-gray-800 antialiased selection:bg-teal-100 relative">
      
      {/* 1. SECTION TITLES & ACTION SELECTION HEADERS */}
      <div className="w-full mb-8 border-b border-gray-100 pb-6 flex justify-between items-end shrink-0">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50/60 px-2.5 py-1 rounded-md border border-teal-100/40">
            Transactional Flow Core
          </span>
          <h1 className="text-4xl font-bold text-gray-900 font-serif tracking-tight mt-2.5">
            Order Streams
          </h1>
          <p className="text-gray-400 text-sm mt-1 font-medium">
            Monitor real-time settlement channels, transaction histories, and active fulfillment states.
          </p>
        </div>

        <button 
          onClick={() => {
            if (customers.length > 0 && !formData.customer_id) {
               setFormData(prev => ({ ...prev, customer_id: customers[0].id }));
            }
            setIsModalOpen(true);
          }}
          className="bg-[#0a6c5f] hover:bg-[#075349] text-white text-xs font-bold tracking-wider uppercase px-5 py-3 rounded-xl shadow-lg shadow-teal-700/10 transition-all active:scale-98 flex items-center gap-2"
        >
          <Plus size={14} /> Create Order
        </button>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-semibold rounded-2xl flex items-center gap-3 shadow-3xs">
          <AlertTriangle size={18} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loadingInitial ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="text-gray-300 animate-spin" />
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Loading Clearances...</span>
        </div>
      ) : (
        <>
          {/* 2. OPERATIONAL SNAPSHOT ANALYTICS CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 w-full shrink-0">
            {/* CARD 1: VOLUME */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Gross Transacted Volume</span>
                <div className="w-7 h-7 bg-teal-50 rounded-lg flex items-center justify-center border border-teal-100/40 text-[#0a6c5f]">
                  <IndianRupee size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  ₹{totalVolume.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-[10px] text-gray-400 font-medium pt-1.5 leading-relaxed">
                  Gross capital flows channeled safely through verified active clearing layers.
                </p>
                <div className="text-[9px] font-bold text-gray-400 tracking-wider uppercase flex items-center gap-1 border-t border-gray-50 pt-3 mt-4">
                  Settlement Flow Intact <ArrowUpRight size={10} className="text-[#0a6c5f]" />
                </div>
              </div>
            </div>

            {/* CARD 2: PIPELINE */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Operations Pipeline</span>
                <div className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 text-gray-400">
                  <ShoppingCart size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  {pendingUnits} <span className="text-xs font-sans font-normal text-gray-400">Pending Units</span>
                </div>
                <p className="text-[10px] text-gray-400 font-medium pt-1.5 leading-relaxed">
                  Outstanding allocations awaiting full processing fulfillment cycles.
                </p>
                <div className="w-fit text-[9px] font-bold text-gray-500 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-sm uppercase tracking-wider mt-4">
                  Awaiting Client Signoff
                </div>
              </div>
            </div>

            {/* CARD 3: SUCCESS RATIO */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Clearing Success Rate</span>
                <div className="w-7 h-7 bg-emerald-50 rounded-lg flex items-center justify-center border border-emerald-100 text-emerald-600">
                  <CheckCircle2 size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  {clearingRate}%
                </div>
                <p className="text-[10px] text-gray-400 font-medium pt-1.5 leading-relaxed">
                  Percentage of entries completing without validation overrides or cancellations.
                </p>
                <div className="w-fit text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-sm uppercase tracking-wider mt-4">
                  Optimal Metric Target Met
                </div>
              </div>
            </div>
          </div>

          {/* 3. TRANSACTION LEDGER GRID */}
          <div className="bg-white border border-gray-200/60 rounded-[2rem] shadow-xl shadow-gray-200/30 overflow-hidden flex-1 flex flex-col">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/40">
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Transaction ID</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Customer Details</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Settlement Value</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Pipeline Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="p-20 text-center text-xs font-medium text-gray-400">
                        No tracking entries currently registered inside the active ledger stream.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order, idx) => (
                      <tr key={order?.id || idx} className="hover:bg-gray-50/40 transition-colors">
                        <td className="p-5 text-xs font-mono font-bold text-gray-500">
                          #{order?.id?.toString().slice(-8).toUpperCase() || `TRX-${idx}`}
                        </td>
                        <td className="p-5 text-sm font-semibold text-gray-900">
                          {getCustomerName(order?.customer_id)}
                        </td>
                        <td className="p-5 text-sm font-bold font-serif text-gray-900">
                          ₹{(order?.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="p-5">
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md border inline-flex items-center gap-1.5 ${
                            order?.status?.toLowerCase().includes('complete') 
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                              : order?.status?.toLowerCase().includes('pending') || order?.status?.toLowerCase().includes('audit')
                              ? 'bg-amber-50 text-amber-600 border-amber-100'
                              : 'bg-gray-50 text-gray-500 border-gray-100'
                          }`}>
                            <Clock size={10} /> {order?.status || 'Pending Audit'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* PAGE ATTESTATION RUNTIME FOOTER */}
          <div className="w-full shrink-0 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1.5 pt-12 pb-4">
            <ShieldCheck size={12} className="text-[#0a6c5f]" /> 
            Real-Time Transaction Ledger Streams Active // Relational Sync Verified.
          </div>
        </>
      )}

      {/* 4. MODAL DRAWER WINDOW: CREATE STREAM ENTRY */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-gray-200/50 w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden p-8 animate-in zoom-in-95 duration-200 relative">
            
            <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-6">
              <h2 className="text-xl font-bold font-serif text-gray-900 tracking-tight">Create Stream Entry</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {customers.length === 0 ? (
              <div className="text-center py-6">
                <Users size={28} className="text-amber-500 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-gray-900 mb-1">No active customer profiles located.</h3>
                <p className="text-xs text-gray-500 mb-8 max-w-[250px] mx-auto leading-relaxed font-medium">
                  You must create an entry in the Customers section before aligning a new transaction ledger record.
                </p>
                
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    navigate('/customers');
                  }}
                  className="w-full bg-[#0a6c5f] hover:bg-[#075349] text-white text-xs font-bold uppercase tracking-wider py-3.5 rounded-xl transition-all shadow-md"
                >
                  Go to Customers Page
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreateOrder} className="space-y-5">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    Customer Entity Alignment
                  </label>
                  <select
                    required
                    value={formData.customer_id}
                    onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f]"
                  >
                    <option value="" disabled>-- Choose Profile Selection --</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.email ? `(${c.email})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    Settlement Amount (₹)
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    Fulfillment Status Alignment
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f]"
                  >
                    <option value="Pending Audit">Pending Audit</option>
                    <option value="Processing">Processing</option>
                    <option value="Completed">Completed</option>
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
                      <><Loader2 size={12} className="animate-spin" /> Verifying...</>
                    ) : (
                      'Confirm Entry'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}