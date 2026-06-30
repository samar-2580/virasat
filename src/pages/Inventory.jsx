// src/pages/Inventory.jsx
import { useState, useEffect } from 'react';
import { Search, Filter, Plus, AlertTriangle, PackageOpen, PackageCheck } from 'lucide-react';
import { getInventoryData } from '../services/inventoryService';

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getInventoryData();
        setInventory(data);
      } catch (error) {
        console.error("Failed to load inventory:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockCount = inventory.filter(item => item.status === 'Low Stock' || item.status === 'Out of Stock').length;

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
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Inventory</h1>
          <p className="text-gray-500 mt-1 text-sm">Monitor stock levels and manage your catalog.</p>
        </div>
        <button className="flex items-center gap-2 bg-[#0F766E] hover:bg-[#0d635c] text-white px-4 py-2 rounded-xl font-medium transition-all shadow-sm">
          <Plus size={18} />
          Add Item
        </button>
      </div>

      {/* Global Alerts */}
      {lowStockCount > 0 && (
        <div className="mb-8 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 shadow-sm">
          <AlertTriangle size={20} className="text-amber-600 mt-0.5 shrink-0" />
          <div>
            <h3 className="text-sm font-bold text-amber-800">Attention Required</h3>
            <p className="text-sm text-amber-700 mt-1">
              You have {lowStockCount} items running low or out of stock. Consider reordering soon to prevent order delays.
            </p>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search items or categories..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white shadow-sm border border-gray-100 rounded-[12px] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 transition-all"
          />
        </div>
        <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-100 text-gray-600 rounded-[12px] shadow-sm hover:bg-gray-50 text-sm font-medium transition-colors">
          <Filter size={16} />
          Category Filter
        </button>
      </div>

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInventory.map((item) => (
          <div key={item.id} className="bg-white rounded-[20px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-50 hover:shadow-md transition-shadow flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                {item.category}
              </span>
              {item.status === 'In Stock' ? (
                <span className="flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 px-2.5 py-1 rounded-full">
                  <PackageCheck size={14} /> Available
                </span>
              ) : item.status === 'Low Stock' ? (
                <span className="flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                  <AlertTriangle size={14} /> Low Stock
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-medium text-red-700 bg-red-50 px-2.5 py-1 rounded-full border border-red-100">
                  <PackageOpen size={14} /> Out of Stock
                </span>
              )}
            </div>
            
            <h3 className="text-lg font-bold text-gray-900 mb-1">{item.name}</h3>
            <p className="text-sm text-gray-500 mb-6">{item.id}</p>
            
            <div className="mt-auto grid grid-cols-2 gap-4 border-t border-gray-50 pt-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">In Stock</p>
                <p className="text-xl font-bold text-gray-900 flex items-baseline gap-1">
                  {item.inStock} <span className="text-sm font-normal text-gray-500">{item.unit}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Price</p>
                <p className="text-xl font-bold text-gray-900">{item.price}</p>
              </div>
            </div>
          </div>
        ))}

        {filteredInventory.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-[20px] border border-gray-100">
            No items found matching "{searchTerm}"
          </div>
        )}
      </div>

    </div>
  );
}