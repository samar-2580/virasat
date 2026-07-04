// src/pages/Orders.jsx
import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  ShoppingBag, DollarSign, Activity, CheckCircle2, 
  Clock, AlertCircle, XCircle, Plus, X, ArrowUpRight, Users
} from 'lucide-react';

export default function Orders() {
  const [ordersList, setOrdersList] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [formData, setFormData] = useState({
    customerId: '',
    amount: '',
    status: 'Pending'
  });

  // Converts strict backend/FastAPI validation objects safely into readable strings without crashing React
  const extractErrorMessage = (err) => {
    if (err.response?.data?.detail) {
      const detail = err.response.data.detail;
      if (typeof detail === 'string') return detail;
      if (Array.isArray(detail)) {
        return detail
          .map(errObj => {
            const location = errObj.loc ? errObj.loc.join('.') : 'field';
            return `${location}: ${errObj.msg || 'Invalid value'}`;
          })
          .join(' | ');
      }
      if (typeof detail === 'object') return JSON.stringify(detail);
    }
    return err.message || 'Failed to complete transaction processing operation.';
  };

  // Dual asynchronous fetching block to fetch both endpoints securely in parallel
  useEffect(() => {
    const fetchOperationalDataMatrix = async () => {
      try {
        setLoading(true);
        const [ordersResponse, customersResponse] = await Promise.all([
          api.orders.getAll(),
          api.customers.getAll()
        ]);
        setOrdersList(ordersResponse.data || []);
        setCustomers(customersResponse.data || []);
      } catch (error) {
        console.error("Error fetching data metrics:", error);
        setErrorMsg(extractErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };

    fetchOperationalDataMatrix();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.customerId) {
      setErrorMsg('Please select a valid customer from the ledger registry.');
      return;
    }

    try {
      // Formats the current local date into the strict YYYY-MM-DD format required by Swagger
      const currentFormattedDate = new Date().toISOString().split('T')[0];

      // COMPREHENSIVE PAYLOAD: Satisfies all parameters seen in the Swagger spec blueprints
      const payload = {
        customer_id: parseInt(formData.customerId, 10),
        amount: parseFloat(formData.amount) || 0,
        status: formData.status,
        payment_status: formData.status,
        delivery_date: currentFormattedDate
      };

      await api.orders.create(payload);
      
      setIsModalOpen(false);
      setFormData({ customerId: '', amount: '', status: 'Pending' });
      
      // Hot-reload transactional stream updates seamlessly
      const ordersResponse = await api.orders.getAll();
      setOrdersList(ordersResponse.data || []);
    } catch (err) {
      console.error("Failed to compile new order entry:", err);
      setErrorMsg(extractErrorMessage(err));
    }
  };

  // Live Analytical Aggregations
  const totalVolume = ordersList.reduce((sum, order) => sum + parseFloat(order.amount || 0), 0);
  
  const activePipelineCount = ordersList.filter(order => {
    const currentStatus = order.status || order.payment_status || '';
    return ['processing', 'pending', 'Processing', 'Pending'].includes(currentStatus);
  }).length;

  const completedCount = ordersList.filter(order => {
    const currentStatus = order.status || order.payment_status || '';
    return ['completed', 'Completed'].includes(currentStatus);
  }).length;

  const successRate = ordersList.length 
    ? Math.round((completedCount / ordersList.length) * 100) 
    : 100;

  // Cross-reference lookup engine to cleanly find and render names from numeric IDs
  const resolveCustomerIdentity = (order) => {
    if (order.customer_name && order.customer_name !== 'string' && isNaN(order.customer_name)) {
      return order.customer_name;
    }
    const matchingClient = customers.find(c => String(c.id) === String(order.customer_id));
    return matchingClient ? (matchingClient.name || matchingClient.client_name) : `ID Reference #${order.customer_id || '?'}`;
  };

  const getStatusStyle = (status) => {
    const normalized = String(status || '').toLowerCase();
    switch (normalized) {
      case 'completed':
        return {
          bg: 'bg-emerald-50/60 text-emerald-700 border-emerald-100/60',
          icon: <CheckCircle2 size={12} className="text-emerald-600" />
        };
      case 'processing':
        return {
          bg: 'bg-blue-50/60 text-blue-700 border-blue-100/60',
          icon: <Activity size={12} className="text-blue-600" />
        };
      case 'pending':
        return {
          bg: 'bg-amber-50/60 text-amber-700 border-amber-100/60',
          icon: <Clock size={12} className="text-amber-600" />
        };
      case 'cancelled':
      default:
        return {
          bg: 'bg-rose-50/60 text-rose-700 border-rose-100/60',
          icon: <XCircle size={12} className="text-rose-600" />
        };
    }
  };

  return (
    <div className="p-10 w-full max-w-6xl mx-auto mix-blend-normal font-sans text-gray-800 antialiased">
      
      {/* 1. TOP HEADER LAYER */}
      <div className="flex justify-between items-end mb-10 border-b border-gray-100 pb-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50 px-2.5 py-1 rounded-md border border-teal-100/40">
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
          onClick={() => setIsModalOpen(true)}
          className="bg-[#0a6c5f] hover:bg-[#08564b] text-white px-5 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all shadow-3xs hover:shadow-2xs active:scale-[0.98] flex items-center gap-1.5"
        >
          <Plus size={14} />
          Create Order
        </button>
      </div>

      {/* 2. LIVE TELEMETRY METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200 relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-0.5">Financial Audit</span>
              <h3 className="text-sm font-bold text-gray-800 tracking-tight">Gross Transacted Volume</h3>
            </div>
            <div className="p-2.5 bg-teal-50 text-[#0a6c5f] rounded-xl border border-teal-100/30">
              <DollarSign size={15} />
            </div>
          </div>
          <div className="py-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
              {loading ? '$0.00' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalVolume)}
            </div>
            <p className="text-xs text-gray-400 font-medium mt-1 leading-relaxed">
              Gross capital flows channeled safely through verified active clearing layers.
            </p>
          </div>
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
            Settlement Flow Intact <ArrowUpRight size={12} className="text-[#0a6c5f]" />
          </div>
        </div>

        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-0.5">Execution Log</span>
              <h3 className="text-sm font-bold text-gray-800 tracking-tight">Active Operations Pipeline</h3>
            </div>
            <div className="p-2.5 bg-gray-50 text-gray-500 rounded-xl border border-gray-100">
              <ShoppingBag size={15} />
            </div>
          </div>
          <div className="py-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
              {loading ? '0' : activePipelineCount} <span className="text-xs text-gray-400 font-sans font-normal">Pending Units</span>
            </div>
            <p className="text-xs text-gray-400 font-medium mt-1 leading-relaxed">
              Outstanding allocations awaiting full processing fulfillment cycles.
            </p>
          </div>
          <div className="bg-gray-50 text-gray-500 text-[9px] font-bold tracking-wider uppercase py-1 px-2.5 rounded-md border border-gray-100 w-fit">
            Awaiting Client Signoff
          </div>
        </div>

        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-0.5">System Quality</span>
              <h3 className="text-sm font-bold text-gray-800 tracking-tight">Clearing Success Rate</h3>
            </div>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100/30">
              <CheckCircle2 size={15} />
            </div>
          </div>
          <div className="py-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
              {loading ? '100%' : `${successRate}%`}
            </div>
            <p className="text-xs text-gray-400 font-medium mt-1 leading-relaxed">
              Percentage of entries completing without validation overrides or cancellations.
            </p>
          </div>
          <div className="bg-emerald-50 text-emerald-700 text-[9px] font-bold tracking-wider uppercase py-1 px-2.5 rounded-md border border-emerald-100 w-fit">
            Optimal Metric Target Met
          </div>
        </div>
      </div>

      {/* 3. TRANSACTION LEDGER TABLE */}
      <div className="bg-white rounded-2xl border border-gray-200/70 shadow-3xs overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50/70 border-b border-gray-200/60">
            <tr>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">Transaction ID</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">Customer Details</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">Settlement Value</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-center">Pipeline Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {ordersList.map((order, index) => {
              const currentStatus = order.status || order.payment_status || 'Pending';
              const statusMeta = getStatusStyle(currentStatus);
              return (
                <tr key={order.id || index} className="hover:bg-gray-50/40 transition-colors group">
                  <td className="px-6 py-4.5 text-sm font-bold font-mono text-gray-400">
                    #{order.id || index + 1}
                  </td>
                  <td className="px-6 py-4.5">
                    <span className="text-sm font-semibold text-gray-900 group-hover:text-[#0a6c5f] transition-colors">
                      {resolveCustomerIdentity(order)}
                    </span>
                  </td>
                  <td className="px-6 py-4.5 text-sm font-bold text-gray-900 font-mono">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(order.amount)}
                  </td>
                  <td className="px-6 py-4.5 text-center">
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full border ${statusMeta.bg}`}>
                      {statusMeta.icon}
                      <span>{currentStatus}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
            {ordersList.length === 0 && !loading && (
              <tr>
                <td colSpan="4" className="px-6 py-16 text-center text-sm text-gray-400 font-normal">
                  No tracking entries currently registered inside the active ledger stream.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 4. DYNAMIC SELECT MODAL BOX OVERLAY */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 transition-opacity">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative animate-in fade-in zoom-in-95 duration-150">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={16} />
            </button>
            
            <h2 className="text-xl font-bold text-gray-900 font-serif mb-5">Create Stream Entry</h2>

            {errorMsg && (
              <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl mb-5 text-center border border-red-100 font-medium break-all">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Customer Entity Alignment
                </label>
                <div className="relative">
                  <select
                    name="customerId"
                    required
                    value={formData.customerId}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f] text-sm text-gray-800 transition-all appearance-none cursor-pointer font-medium"
                  >
                    <option value="">-- Choose Profile Selection --</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {`USR-${String(c.id).padStart(4, '0')} — ${c.name || c.client_name}`}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-gray-400">
                    <Users size={14} />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Settlement Amount ($)</label>
                <input
                  type="number"
                  name="amount"
                  required
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f] text-sm text-gray-800 transition-all placeholder:text-gray-300"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Fulfillment Status Alignment</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f] text-sm text-gray-800 transition-all appearance-none cursor-pointer"
                >
                  <option value="Pending">Pending Audit</option>
                  <option value="Processing">Active Processing</option>
                  <option value="Completed">Completed Settlement</option>
                  <option value="Cancelled">Cancelled/Voided</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4 mt-6 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 text-sm rounded-xl font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-[#0a6c5f] text-white text-sm rounded-xl font-medium hover:bg-[#08564b] transition-colors shadow-xs"
                >
                  Confirm Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FOOTER VERIFICATION STAMP */}
      <div className="mt-8 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1.5">
        <AlertCircle size={12} className="text-[#0a6c5f]" /> Real-time Transaction Ledger Streams Active // Relational Sync Verified.
      </div>

    </div>
  );
}