// src/pages/Inventory.jsx
import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { 
  Package, IndianRupee, Layers, AlertTriangle, 
  Plus, X, ShieldCheck, ArrowUpRight 
} from 'lucide-react';

const Inventory = () => {
  const [inventoryList, setInventoryList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    itemName: '',
    skuCode: '',
    quantity: '',
    pricePerUnit: ''
  });

  // Self-contained memoized hook architecture to completely eliminate linter warnings
  const fetchInventoryWorkspace = useCallback(async () => {
    try {
      setErrorMsg('');
      const response = await api.inventory.getAll();
      setInventoryList(response.data || []);
    } catch (error) {
      console.error("Error fetching inventory data:", error);
      setErrorMsg('Failed to synchronize live reserve telemetry layers.');
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchInventoryWorkspace();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchInventoryWorkspace]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddAsset = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const payload = {
        item_name: formData.itemName,
        quantity: parseInt(formData.quantity, 10) || 0,
        unit_price: parseFloat(formData.pricePerUnit) || 0,
        minimum_stock: 5, // Default baseline safety margin threshold
        supplier: formData.skuCode || "N/A"
      };

      await api.inventory.add(payload);

      setIsModalOpen(false);
      setFormData({ itemName: '', skuCode: '', quantity: '', pricePerUnit: '' });
      await fetchInventoryWorkspace(); // Instantly refresh operational telemetry
    } catch (err) {
      console.error("Failed to add inventory item:", err);
      setErrorMsg('HTTP Status Unknown: Check configuration endpoints.');
    }
  };

  // Live Analytical Aggregations
  const totalValuation = inventoryList.reduce((sum, item) => sum + ((item.quantity || 0) * (item.unit_price || 0)), 0);
  const totalUniqueSkus = inventoryList.length;
  const outOfStockCount = inventoryList.filter(item => (item.quantity || 0) === 0).length;

  return (
    <div className="p-10 w-full max-w-6xl mx-auto mix-blend-normal font-sans text-gray-800 antialiased">
      
      {/* 1. TOP HEADER FRAMEWORK */}
      <div className="flex justify-between items-end mb-10 border-b border-gray-100 pb-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50/60 px-2.5 py-1 rounded-md border border-teal-100/40">
            Secure Reserve Registry
          </span>
          <h1 className="text-4xl font-bold text-gray-900 font-serif tracking-tight mt-2.5">
            Secure Asset Inventory
          </h1>
          <p className="text-gray-400 text-sm mt-1 font-medium">
            Track physical allocations, digital vaults, and baseline financial reserves.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#0a6c5f] hover:bg-[#08564b] text-white px-5 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 transition-all active:scale-98 shadow-md"
        >
          <Plus size={14} />
          Register Asset
        </button>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-semibold rounded-2xl flex items-center gap-3 shadow-3xs">
          <AlertTriangle size={18} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 2. REAL-TIME REAL WORLD METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Metric A: Total Capital Valuation */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wide block mb-0.5">Asset Evaluation</span>
              <h3 className="text-sm font-bold text-gray-800 tracking-tight font-serif">Total Portfolio Value</h3>
            </div>
            <div className="p-2.5 bg-teal-50 text-[#0a6c5f] rounded-xl border border-teal-100/30">
              <IndianRupee size={15} />
            </div>
          </div>
          <div className="py-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
              {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalValuation)}
            </div>
            <p className="text-xs text-gray-400 font-medium mt-1 leading-relaxed">
              Cumulative financial footprint calculated live across all active records.
            </p>
          </div>
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
            Live Valuation Multiplier <ArrowUpRight size={12} className="text-[#0a6c5f]" />
          </div>
        </div>

        {/* Metric B: Registered SKUs */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wide block mb-0.5">Logistics Node</span>
              <h3 className="text-sm font-bold text-gray-800 tracking-tight font-serif">Unique Registered SKUs</h3>
            </div>
            <div className="p-2.5 bg-gray-50 text-gray-500 rounded-xl border border-gray-100">
              <Layers size={15} />
            </div>
          </div>
          <div className="py-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
              {totalUniqueSkus} <span className="text-xs font-sans font-normal text-gray-400">Active Rows</span>
            </div>
            <p className="text-xs text-gray-400 font-medium mt-1 leading-relaxed">
              Distinct catalog listings authenticated and allocated inside the schema.
            </p>
          </div>
          <div className="bg-gray-50 text-gray-500 text-[9px] font-bold tracking-wider uppercase py-1 px-2.5 rounded-md border w-fit">
            Cluster Database Synced
          </div>
        </div>

        {/* Metric C: Stock Allocation Exceptions */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wide block mb-0.5">Alert Flags</span>
              <h3 className="text-sm font-bold text-gray-800 tracking-tight font-serif">Allocation Exceptions</h3>
            </div>
            <div className={`p-2.5 rounded-xl border ${outOfStockCount > 0 ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
              <AlertTriangle size={15} />
            </div>
          </div>
          <div className="py-4">
            <div className={`text-3xl font-bold font-serif tracking-tight ${outOfStockCount > 0 ? 'text-amber-600' : 'text-gray-900'}`}>
              {outOfStockCount} <span className="text-xs font-sans font-normal text-gray-400">Line Items</span>
            </div>
            <p className="text-xs text-gray-400 font-medium mt-1 leading-relaxed">
              Tracked listings currently reading empty units requiring operational rotation.
            </p>
          </div>
          <div className={`text-[9px] font-bold tracking-wider uppercase py-1 px-2.5 rounded-md border w-fit ${
            outOfStockCount > 0 ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
          }`}>
            {outOfStockCount > 0 ? 'Attention Required' : 'All Baselines Satisfied'}
          </div>
        </div>
      </div>

      {/* 3. HIGH FIDELITY ASSET TABLE WORKSPACE */}
      <div className="bg-white border border-gray-200/70 rounded-2xl shadow-3xs overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/70 border-b border-gray-200/60">
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">Item Details</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">Availability</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">Unit Cost</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">Registry Reference / SKU</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {inventoryList.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-16 text-center text-sm text-gray-400 font-normal">
                  No core assets found matching active portfolio constraints.
                </td>
              </tr>
            ) : (
              inventoryList.map((item, index) => {
                const isOutOfStock = (item.quantity || 0) === 0;
                return (
                  <tr key={item.id || index} className="hover:bg-gray-50/40 transition-colors group">
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl border ${isOutOfStock ? 'bg-gray-50 text-gray-400 border-gray-100' : 'bg-teal-50/40 text-[#0a6c5f] border-teal-100/30'}`}>
                          <Package size={15} />
                        </div>
                        <span className="text-sm font-semibold text-gray-900 group-hover:text-[#0a6c5f] transition-colors">
                          {item.item_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-bold font-mono ${isOutOfStock ? 'text-gray-400' : 'text-gray-800'}`}>
                          {item.quantity}
                        </span>
                        {isOutOfStock ? (
                          <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 bg-red-50 text-red-600 rounded-sm border border-red-100">
                            Depleted
                          </span>
                        ) : item.quantity <= 3 ? (
                          <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 bg-amber-50 text-amber-600 rounded-sm border border-amber-100">
                            Low Reserve
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-6 py-4.5 text-sm font-semibold text-gray-900 font-mono">
                      {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.unit_price || 0)}
                    </td>
                    <td className="px-6 py-4.5 text-sm text-gray-400 font-medium font-mono">
                      {item.supplier === "N/A" ? (
                        <span className="text-gray-300 italic">Unassigned</span>
                      ) : (
                        item.supplier
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* PAGE RUNTIME INSIGNIA FOOTER */}
      <div className="mt-8 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1">
        <ShieldCheck size={12} className="text-[#0a6c5f]" /> Asset Inventory Stream Node // Verified.
      </div>

      {/* 4. MODAL ENTRY CONTAINER */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 transition-opacity">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={16} />
            </button>

            <h2 className="text-xl font-bold text-gray-900 font-serif mb-5">Register Asset SKU</h2>

            <form onSubmit={handleAddAsset} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Item Name</label>
                <input
                  type="text"
                  name="itemName"
                  required
                  placeholder="e.g. Antique Hand-Carved Brass Urn"
                  value={formData.itemName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f] text-xs font-medium text-gray-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">SKU Code / Supplier Reference</label>
                <input
                  type="text"
                  name="skuCode"
                  placeholder="e.g. SKU-8840"
                  value={formData.skuCode}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f] text-xs font-medium text-gray-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Initial Stock Units</label>
                  <input
                    type="number"
                    name="quantity"
                    required
                    min="0"
                    placeholder="0"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f] text-xs font-medium text-gray-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Price Per Unit (₹)</label>
                  <input
                    type="number"
                    name="pricePerUnit"
                    required
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={formData.pricePerUnit}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f] text-xs font-medium text-gray-800"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 text-xs font-semibold rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-[#0a6c5f] hover:bg-[#08564b] text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-teal-900/10"
                >
                  Confirm Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Inventory;