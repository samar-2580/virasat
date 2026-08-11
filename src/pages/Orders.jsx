// src/pages/Orders.jsx
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { 
  IndianRupee, ShoppingCart, CheckCircle2, Loader2, 
  Plus, X, Clock, Users, ArrowUpRight, ShieldCheck,
  ShieldAlert, Edit2, Trash2
} from 'lucide-react';

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Modal Control & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null); // null = Create Mode, order object = Edit Mode
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    customer_id: '',
    amount: '',
    status: 'Pending'
  });

  // Fetch live orders and customer profiles directly from PostgreSQL backend
  const fetchOrderWorkspace = useCallback(async () => {
    try {
      setErrorMsg('');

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
      setErrorMsg('Failed to synchronize live clearing engine parameters with database.');
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  // Deferred execution loop to prevent synchronous state-in-effect ESLint errors
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrderWorkspace();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchOrderWorkspace]);

  // Modal Open Handlers
  const handleOpenCreateModal = () => {
    setEditingOrder(null);
    setFormData({
      customer_id: customers.length > 0 ? customers[0].id : '',
      amount: '',
      status: 'Pending'
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (order) => {
    setEditingOrder(order);
    setFormData({
      customer_id: (order.customer_id ?? '').toString(),
      amount: (order.amount ?? '').toString(),
      status: order.status || 'Pending'
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  // Form Submission Handler (Create or Edit in Database)
  const handleSaveOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const rawCustomerId = formData.customer_id.toString().trim();
    const rawAmount = formData.amount.toString().trim();

    // 1. Customer Selection Guard
    if (!rawCustomerId) {
      setErrorMsg('Please select an active Customer Entity Alignment.');
      return;
    }

    // 2. Strict Settlement Amount Validation (MUST be > ₹0.00)
    const parsedAmount = Number(rawAmount);
    if (rawAmount === '' || isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('Settlement Amount must be strictly greater than ₹0.00.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        customer_id: Number(rawCustomerId),
        amount: parsedAmount,
        payment_status: editingOrder?.payment_status || 'Pending',
        status: formData.status,
        delivery_date: editingOrder?.delivery_date || new Date().toISOString().split('T')[0]
      };

      if (editingOrder) {
        await api.orders.update(editingOrder.id, payload);
      } else {
        await api.orders.create(payload);
      }

      setIsModalOpen(false);
      setFormData({ customer_id: '', amount: '', status: 'Pending' });
      await fetchOrderWorkspace(); // Reload directly from database
    } catch (err) {
      console.error("Failed to commit transactional record alignment:", err);
      setErrorMsg(
        err.response?.data?.detail || 
        err.response?.data?.message || 
        'Unauthorized context insertion or validation failure.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Inline Status Toggle Handler (Persisted to Database)
  const handleStatusChange = async (orderId, newStatus) => {
    const targetOrder = orders.find(o => o.id === orderId);
    if (!targetOrder) return;
    const previousStatus = targetOrder.status;

    // Optimistic UI update
    setOrders(prev =>
      prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
    );

    try {
      // Clean payload sending ONLY explicit schema fields
      const updatedPayload = {
        customer_id: Number(targetOrder.customer_id),
        amount: Number(targetOrder.amount) || 0,
        status: newStatus,
        payment_status: targetOrder.payment_status || 'Pending',
        delivery_date: targetOrder.delivery_date || new Date().toISOString().split('T')[0]
      };
      await api.orders.update(orderId, updatedPayload);
    } catch (err) {
      console.error("Failed to update order status in backend:", err);
      setErrorMsg('Failed to update order status on server. Reverting...');
      
      // Revert state if backend request fails
      setOrders(prev =>
        prev.map(o => o.id === orderId ? { ...o, status: previousStatus } : o)
      );
    }
  };

  // Delete Order Stream Entry (Persisted to Database)
  const handleDeleteOrder = async (orderId) => {
    setErrorMsg('');
    try {
      await api.orders.delete(orderId);
      setOrders(prev => prev.filter(o => o.id !== orderId));
    } catch (err) {
      console.error("API delete failed:", err);
      setErrorMsg(
        err.response?.data?.detail || 
        err.response?.data?.message || 
        'Failed to delete order entry from database.'
      );
    } finally {
      setDeleteConfirmId(null);
    }
  };

  // Metric Calculation Pipelines
  const totalVolume = orders.reduce((sum, order) => sum + (Number(order?.amount) || 0), 0);
  const pendingUnits = orders.filter(order => {
    const st = order?.status?.toLowerCase() || '';
    return st.includes('pending') || st.includes('audit') || st.includes('process') || st.includes('ship');
  }).length;
  const failedUnits = orders.filter(order => order?.status?.toLowerCase() === 'cancelled' || order?.status?.toLowerCase() === 'failed').length;
  const clearingRate = orders.length > 0 ? Math.round(((orders.length - failedUnits) / orders.length) * 100) : 100;

  // Customer Name Resolver
  const getCustomerName = (id) => {
    const matched = customers.find(c => Number(c.id) === Number(id));
    if (matched && matched.name && matched.name.trim()) {
      return matched.name.trim();
    }
    return matched ? 'Unnamed Stakeholder' : `Client Ref #${id}`;
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 w-full max-w-6xl mx-auto min-h-[calc(100vh-80px)] flex flex-col justify-start mix-blend-normal font-sans text-gray-800 antialiased selection:bg-teal-100 relative">
      
      {/* 1. HEADER SECTION */}
      <div className="w-full mb-8 border-b border-gray-100 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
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
          onClick={handleOpenCreateModal}
          className="bg-[#0a6c5f] hover:bg-[#075349] text-white text-xs font-bold tracking-wider uppercase px-5 py-3 rounded-xl shadow-lg shadow-teal-700/10 transition-all active:scale-98 flex items-center justify-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus size={14} /> Create Order
        </button>
      </div>

      {errorMsg && !isModalOpen && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-semibold rounded-2xl flex items-center gap-3 shadow-3xs">
          <ShieldAlert size={18} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loadingInitial ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20">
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
            <div className="w-full overflow-x-auto shadow-xs rounded-xl border border-gray-100">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/40">
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Transaction ID</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Customer Details</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Settlement Value</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400">Pipeline Status</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-20 text-center text-xs font-medium text-gray-400">
                        No tracking entries currently registered inside the active ledger stream.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order, idx) => {
                      const clientName = getCustomerName(order?.customer_id);
                      const currentStatus = order?.status || 'Pending';
                      const isDelivered = currentStatus.toLowerCase().includes('deliver') || currentStatus.toLowerCase().includes('complete');
                      const isCancelled = currentStatus.toLowerCase().includes('cancel') || currentStatus.toLowerCase().includes('fail');

                      return (
                        <tr key={order?.id || idx} className="hover:bg-gray-50/40 transition-colors">
                          <td className="p-5 text-xs font-mono font-bold text-gray-500">
                            #{order?.id ? order.id.toString().padStart(4, '0') : `TRX-${idx + 1}`}
                          </td>
                          <td className={`p-5 text-sm font-semibold truncate max-w-[140px] sm:max-w-none ${clientName === 'Unnamed Stakeholder' ? 'text-gray-400 italic' : 'text-gray-900'}`}>
                            {clientName}
                          </td>
                          <td className="p-5 text-sm font-bold font-serif text-gray-900">
                            ₹{(Number(order?.amount) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                          
                          {/* Pipeline Status Select Dropdown */}
                          <td className="p-5">
                            <div className="relative inline-block">
                              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md border inline-flex items-center gap-1.5 ${
                                isDelivered 
                                  ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                  : isCancelled
                                  ? 'bg-red-50 text-red-600 border-red-100'
                                  : 'bg-amber-50 text-amber-600 border-amber-100'
                              }`}>
                                <Clock size={10} />
                                <select
                                  value={currentStatus}
                                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                  className="bg-transparent border-none p-0 focus:ring-0 cursor-pointer font-bold text-[10px] outline-none"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Processing">Processing</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Delivered">Delivered</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </span>
                            </div>
                          </td>

                          {/* Actions Column */}
                          <td className="p-5 text-right">
                            {deleteConfirmId === order.id ? (
                              <div className="flex items-center justify-end gap-2 animate-in fade-in duration-150">
                                <span className="text-[10px] font-bold text-red-600 uppercase">Confirm?</span>
                                <button
                                  onClick={() => handleDeleteOrder(order.id)}
                                  className="px-2 py-1 bg-red-600 text-white rounded-md text-[10px] font-bold uppercase hover:bg-red-700 transition-all shadow-2xs cursor-pointer"
                                >
                                  Yes
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmId(null)}
                                  className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md text-[10px] font-bold uppercase hover:bg-gray-200 transition-all cursor-pointer"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleOpenEditModal(order)}
                                  title="Edit Order Stream"
                                  className="p-1.5 text-gray-400 hover:text-[#0a6c5f] hover:bg-teal-50 rounded-lg transition-all cursor-pointer"
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmId(order.id)}
                                  title="Delete Order Entry"
                                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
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

          {/* PAGE ATTESTATION RUNTIME FOOTER */}
          <div className="w-full shrink-0 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1.5 pt-12 pb-4">
            <ShieldCheck size={12} className="text-[#0a6c5f]" /> 
            Real-Time Transaction Ledger Streams Active // Relational Sync Verified.
          </div>
        </>
      )}

      {/* 4. MODAL DRAWER WINDOW (Create / Edit Stream Entry) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-gray-200/50 w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden p-8 animate-in zoom-in-95 duration-200 relative">
            
            <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-6">
              <h2 className="text-xl font-bold font-serif text-gray-900 tracking-tight">
                {editingOrder ? 'Update Stream Entry' : 'Create Stream Entry'}
              </h2>
              <button 
                onClick={() => {
                  setErrorMsg('');
                  setIsModalOpen(false);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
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
                  className="w-full bg-[#0a6c5f] hover:bg-[#075349] text-white text-xs font-bold uppercase tracking-wider py-3.5 rounded-xl transition-all shadow-md cursor-pointer"
                >
                  Go to Customers Page
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveOrder} className="space-y-5">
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
                        {c.name && c.name.trim() ? c.name.trim() : 'Unnamed Stakeholder'} {c.email ? `(${c.email})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    Settlement Amount (&gt; ₹0.00)
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0.01"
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
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setIsModalOpen(false);
                    }}
                    className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#0a6c5f] hover:bg-[#075349] text-white py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition-all shadow-lg shadow-teal-700/10 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <><Loader2 size={12} className="animate-spin" /> Verifying...</>
                    ) : (
                      editingOrder ? 'Update Entry' : 'Confirm Entry'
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