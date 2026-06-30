// src/pages/Orders.jsx
import { useState, useEffect } from 'react';
import { Search, Filter, Plus, Calendar, MoreHorizontal } from 'lucide-react';
import { getOrdersData } from '../services/ordersService';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getOrdersData();
        setOrders(data);
      } catch (error) {
        console.error("Failed to load orders:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    o.customer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] w-full items-center justify-center bg-[#F5F7FA]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0F766E]"></div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 bg-[#F5F7FA] min-h-[calc(100vh-4rem)] font-['Inter']">
      
      {/* Header Section */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Orders</h1>
          <p className="text-gray-500 mt-1 text-sm">Track, manage, and process your business transactions.</p>
        </div>
        <button className="flex items-center gap-2 bg-[#0F766E] hover:bg-[#0d635c] text-white px-4 py-2 rounded-xl font-medium transition-all shadow-sm">
          <Plus size={18} />
          Create Order
        </button>
      </div>

      {/* Toolbar: Search & Filters */}
      <div className="bg-white p-4 rounded-t-[20px] border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search by Order ID or Customer..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 transition-all"
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors">
            <Calendar size={16} />
            Date Range
          </button>
          <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors">
            <Filter size={16} />
            Status
          </button>
        </div>
      </div>

      {/* Main Data Table */}
      <div className="bg-white rounded-b-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="py-4 px-6">Order ID</th>
                <th className="py-4 px-6">Customer</th>
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6 text-right">Amount</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Payment</th>
                <th className="py-4 px-4"></th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors group">
                  <td className="py-4 px-6 font-medium text-gray-900">{order.id}</td>
                  <td className="py-4 px-6">
                    <div className="text-gray-900 font-medium">{order.customer}</div>
                    <div className="text-gray-500 text-xs mt-0.5">{order.items} items</div>
                  </td>
                  <td className="py-4 px-6 text-gray-600">{order.date}</td>
                  <td className="py-4 px-6 text-right font-medium text-gray-900">{order.amount}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                      order.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className={`flex items-center gap-1.5 text-xs font-medium ${
                      order.payment === 'Paid' ? 'text-green-600' : 
                      order.payment === 'Refunded' ? 'text-gray-500' : 
                      'text-amber-600'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        order.payment === 'Paid' ? 'bg-green-500' : 
                        order.payment === 'Refunded' ? 'bg-gray-400' : 
                        'bg-amber-500'
                      }`}></span>
                      {order.payment}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button className="p-1 text-gray-400 hover:text-[#4338CA] rounded transition-colors opacity-0 group-hover:opacity-100">
                      <MoreHorizontal size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-gray-500">
                    No orders found matching "{searchTerm}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}