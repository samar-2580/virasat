// src/pages/Customers.jsx
import { useState, useEffect } from 'react';
import { Search, Filter, Download, MoreVertical, UserPlus } from 'lucide-react';
import { getCustomersData } from '../services/customersService';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getCustomersData();
        setCustomers(data);
      } catch (error) {
        console.error("Failed to load customers:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // Simple search filter logic
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.contact.toLowerCase().includes(searchTerm.toLowerCase())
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Customers</h1>
          <p className="text-gray-500 mt-1 text-sm">Manage your client directory and view their history.</p>
        </div>
        <button className="flex items-center gap-2 bg-[#0F766E] hover:bg-[#0d635c] text-white px-4 py-2 rounded-xl font-medium transition-all shadow-sm">
          <UserPlus size={18} />
          Add Customer
        </button>
      </div>

      {/* Toolbar: Search & Filters */}
      <div className="bg-white p-4 rounded-t-[20px] border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        <div className="relative w-full sm:w-72">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search customers..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 transition-all"
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors">
            <Filter size={16} />
            Filters
          </button>
          <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors">
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      {/* Main Data Table */}
      <div className="bg-white rounded-b-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="py-4 px-6">Customer / Contact</th>
                <th className="py-4 px-6">Contact Info</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Orders</th>
                <th className="py-4 px-6 text-right">Lifetime Value</th>
                <th className="py-4 px-4"></th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors group">
                  <td className="py-4 px-6">
                    <div className="font-medium text-gray-900">{customer.name}</div>
                    <div className="text-gray-500 text-xs mt-0.5">{customer.contact}</div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-gray-700">{customer.phone}</div>
                    <div className="text-gray-400 text-xs mt-0.5">{customer.email}</div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      customer.status === 'Active' ? 'bg-green-100 text-green-700' :
                      customer.status === 'Overdue' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {customer.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right font-medium text-gray-700">{customer.totalOrders}</td>
                  <td className="py-4 px-6 text-right font-semibold text-gray-900">{customer.lifetimeValue}</td>
                  <td className="py-4 px-4 text-right">
                    <button className="p-1 text-gray-400 hover:text-[#4338CA] rounded transition-colors opacity-0 group-hover:opacity-100">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              
              {/* Empty State if search finds nothing */}
              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-gray-500">
                    No customers found matching "{searchTerm}"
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