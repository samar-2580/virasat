// src/pages/Inventory.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../services/api';
import { 
  Package, IndianRupee, Layers, AlertTriangle, 
  Plus, X, ShieldCheck, ArrowUpRight, ShieldAlert, Loader2,
  Edit2, Trash2, Minus
} from 'lucide-react';

const Inventory = () => {
  const [inventoryList, setInventoryList] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null = Add Mode, item object = Edit Mode
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Refs for race-condition-free debouncing & state tracking
  const debounceTimersRef = useRef({});
  const inventoryListRef = useRef(inventoryList);

  useEffect(() => {
    inventoryListRef.current = inventoryList;
  }, [inventoryList]);

  // Clear any active debounce timers if component unmounts (ESLint compliant)
  useEffect(() => {
    const timers = debounceTimersRef.current;
    return () => {
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  const [formData, setFormData] = useState({
    itemName: '',
    skuCode: '',
    quantity: '',
    pricePerUnit: ''
  });

  // Fetch Inventory Workspace directly from PostgreSQL backend
  const fetchInventoryWorkspace = useCallback(async () => {
    try {
      setErrorMsg('');
      const response = await api.inventory.getAll();
      const rawData = Array.isArray(response.data) ? response.data : [];

      setInventoryList(rawData);
    } catch (error) {
      console.error("Error fetching inventory data:", error);
      setErrorMsg('Failed to synchronize live reserve telemetry layers with database.');
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  // Deferred execution loop to prevent synchronous state-in-effect ESLint errors
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchInventoryWorkspace();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchInventoryWorkspace]);

  // Standard input handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Real-time SKU input sanitizer: Strips out ALL whitespace spaces automatically
  const handleSkuChange = (e) => {
    const noSpaces = e.target.value.replace(/\s+/g, '').toUpperCase();
    setFormData((prev) => ({ ...prev, skuCode: noSpaces }));
  };

  // Open modal in Create mode
  const handleOpenCreateModal = () => {
    setEditingItem(null);
    setFormData({ itemName: '', skuCode: '', quantity: '', pricePerUnit: '' });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  // Open modal in Edit mode pre-filled with selected item
  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    const existingName = item.item_name || item.name || '';
    const existingSku = item.supplier || item.sku || '';
    
    setFormData({
      itemName: existingName,
      skuCode: existingSku === 'N/A' ? '' : existingSku,
      quantity: (item.quantity ?? 0).toString(),
      pricePerUnit: (item.unit_price ?? item.price ?? 0).toString()
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  // Save / Submit (Add or Edit in Database)
  const handleSaveAsset = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = formData.itemName.trim();
    const trimmedSku = formData.skuCode.trim();
    const rawQty = formData.quantity.toString().trim();
    const rawPrice = formData.pricePerUnit.toString().trim();

    if (!trimmedName || trimmedName.length < 2) {
      setErrorMsg('Item Name must be at least 2 characters long.');
      return;
    }

    const parsedQty = Number(rawQty);
    if (rawQty === '' || isNaN(parsedQty) || parsedQty < 0 || !Number.isInteger(parsedQty)) {
      setErrorMsg('Initial Stock Units must be a valid non-negative whole number (0 or greater).');
      return;
    }

    const parsedPrice = Number(rawPrice);
    if (rawPrice === '' || isNaN(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg('Price Per Unit must be strictly greater than ₹0.00.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        item_name: trimmedName,
        quantity: parsedQty,
        unit_price: parsedPrice,
        minimum_stock: editingItem?.minimum_stock ?? 5,
        supplier: trimmedSku || "N/A"
      };

      if (editingItem) {
        await api.inventory.update(editingItem.id, payload);
      } else {
        await api.inventory.add(payload);
      }

      setIsModalOpen(false);
      setFormData({ itemName: '', skuCode: '', quantity: '', pricePerUnit: '' });
      await fetchInventoryWorkspace(); // Reload directly from backend
    } catch (err) {
      console.error("Failed to save inventory item:", err);
      setErrorMsg(
        err.response?.data?.detail || 
        err.response?.data?.message || 
        'Failed to process asset registration. Check configuration endpoints.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Debounced Inline Quick Quantity Adjustment (+ / - stock availability)
  const handleQuickQtyChange = (item, delta) => {
    setErrorMsg('');
    const itemId = item.id;
    if (!itemId) return;

    // 1. Instant Optimistic UI Update (No Lag)
    setInventoryList(prev => {
      const updated = prev.map(i => {
        if (i.id === itemId) {
          const currentQty = Number(i.quantity) || 0;
          const newQty = Math.max(0, currentQty + delta);
          return { ...i, quantity: newQty };
        }
        return i;
      });
      inventoryListRef.current = updated;
      return updated;
    });

    // 2. Clear any pending debounced timeout for this specific item
    if (debounceTimersRef.current[itemId]) {
      clearTimeout(debounceTimersRef.current[itemId]);
    }

    // 3. Schedule API update 400ms after the last click
    debounceTimersRef.current[itemId] = setTimeout(async () => {
      const latestItem = inventoryListRef.current.find(i => i.id === itemId);
      if (!latestItem) return;

      try {
        const updatedPayload = {
          item_name: latestItem.item_name || latestItem.name || "Asset",
          quantity: Number(latestItem.quantity) || 0,
          unit_price: Number(latestItem.unit_price) || Number(latestItem.price) || 0,
          minimum_stock: latestItem.minimum_stock ?? 5,
          supplier: latestItem.supplier || latestItem.sku || "N/A"
        };
        await api.inventory.update(itemId, updatedPayload);
      } catch (err) {
        console.error("Failed to update inventory quantity in database:", err);
        setErrorMsg('Failed to update quantity on server. Synchronizing...');
        await fetchInventoryWorkspace();
      } finally {
        delete debounceTimersRef.current[itemId];
      }
    }, 400);
  };

  // Delete Stock Item (Persisted to Database)
  const handleDeleteItem = async (itemId) => {
    setErrorMsg('');
    try {
      await api.inventory.delete(itemId);
      setInventoryList(prev => prev.filter(i => i.id !== itemId));
      setDeleteConfirmId(null);
    } catch (err) {
      console.error("API delete failed:", err);
      setErrorMsg(
        err.response?.data?.detail || 
        err.response?.data?.message || 
        'Failed to delete asset from database.'
      );
      setDeleteConfirmId(null);
    }
  };

  // Live Analytical Aggregations
  const totalValuation = inventoryList.reduce((sum, item) => sum + ((Number(item.quantity) || 0) * (Number(item.unit_price || item.price) || 0)), 0);
  const totalUniqueSkus = inventoryList.length;
  const outOfStockCount = inventoryList.filter(item => (Number(item.quantity) || 0) === 0).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 w-full max-w-6xl mx-auto mix-blend-normal font-sans text-gray-800 antialiased">
      
      {/* 1. TOP HEADER FRAMEWORK */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 border-b border-gray-100 pb-6">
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
          onClick={handleOpenCreateModal}
          className="bg-[#0a6c5f] hover:bg-[#08564b] text-white px-5 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2 transition-all active:scale-98 shadow-md self-start sm:self-auto"
        >
          <Plus size={14} />
          Register Asset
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
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Loading Catalog Stream...</span>
        </div>
      ) : (
        <>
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
            <div className="w-full overflow-x-auto shadow-xs rounded-xl border border-gray-100">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/70 border-b border-gray-200/60">
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">Item Details</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">Availability</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">Unit Cost</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">Registry Reference / SKU</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {inventoryList.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-16 text-center text-sm text-gray-400 font-normal">
                        No core assets found matching active portfolio constraints.
                      </td>
                    </tr>
                  ) : (
                    inventoryList.map((item, index) => {
                      const qty = Number(item.quantity) || 0;
                      const isOutOfStock = qty === 0;
                      const rawName = item.item_name || item.name;
                      const displayName = rawName && rawName.trim() ? rawName.trim() : 'Unnamed Asset';
                      const supplierSku = item.supplier || item.sku;

                      return (
                        <tr key={item.id || index} className="hover:bg-gray-50/40 transition-colors group">
                          <td className="px-6 py-4.5">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-xl border shrink-0 ${isOutOfStock ? 'bg-gray-50 text-gray-400 border-gray-100' : 'bg-teal-50/40 text-[#0a6c5f] border-teal-100/30'}`}>
                                <Package size={15} />
                              </div>
                              <span className={`text-sm font-semibold group-hover:text-[#0a6c5f] transition-colors truncate max-w-[140px] sm:max-w-none ${displayName === 'Unnamed Asset' ? 'text-gray-400 italic' : 'text-gray-900'}`}>
                                {displayName}
                              </span>
                            </div>
                          </td>

                          {/* Availability Column with Quick Adjust Controls */}
                          <td className="px-6 py-4.5">
                            <div className="flex items-center gap-2">
                              <div className="flex items-center bg-gray-50 border border-gray-200/70 rounded-lg p-0.5">
                                <button
                                  onClick={() => handleQuickQtyChange(item, -1)}
                                  disabled={qty <= 0}
                                  title="Deplete Stock (-1)"
                                  className="w-5 h-5 flex items-center justify-center rounded-md hover:bg-white text-gray-500 hover:text-gray-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
                                >
                                  <Minus size={11} />
                                </button>
                                <span className={`px-2 text-xs font-bold font-mono ${isOutOfStock ? 'text-gray-400' : 'text-gray-800'}`}>
                                  {qty}
                                </span>
                                <button
                                  onClick={() => handleQuickQtyChange(item, 1)}
                                  title="Increment Stock (+1)"
                                  className="w-5 h-5 flex items-center justify-center rounded-md hover:bg-white text-gray-500 hover:text-gray-800 transition-all cursor-pointer"
                                >
                                  <Plus size={11} />
                                </button>
                              </div>

                              {isOutOfStock ? (
                                <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 bg-red-50 text-red-600 rounded-sm border border-red-100">
                                  Depleted
                                </span>
                              ) : qty <= 3 ? (
                                <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 bg-amber-50 text-amber-600 rounded-sm border border-amber-100">
                                  Low Reserve
                                </span>
                              ) : null}
                            </div>
                          </td>

                          <td className="px-6 py-4.5 text-sm font-semibold text-gray-900 font-mono">
                            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(item.unit_price || item.price) || 0)}
                          </td>

                          <td className="px-6 py-4.5 text-sm text-gray-400 font-medium font-mono truncate max-w-[140px] sm:max-w-none">
                            {!supplierSku || supplierSku === "N/A" || !supplierSku.trim() ? (
                              <span className="text-gray-300 italic">Unassigned</span>
                            ) : (
                              supplierSku
                            )}
                          </td>

                          {/* Actions Column (Edit & Delete) */}
                          <td className="px-6 py-4.5 text-right">
                            {deleteConfirmId === item.id ? (
                              <div className="flex items-center justify-end gap-2 animate-in fade-in duration-150">
                                <span className="text-[10px] font-bold text-red-600 uppercase">Confirm?</span>
                                <button
                                  onClick={() => handleDeleteItem(item.id)}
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
                                  onClick={() => handleOpenEditModal(item)}
                                  title="Edit Asset / Modify Rate"
                                  className="p-1.5 text-gray-400 hover:text-[#0a6c5f] hover:bg-teal-50 rounded-lg transition-all"
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmId(item.id)}
                                  title="Delete Asset"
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

          {/* PAGE RUNTIME INSIGNIA FOOTER */}
          <div className="mt-8 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1">
            <ShieldCheck size={12} className="text-[#0a6c5f]" /> Asset Inventory Stream Node // Verified.
          </div>
        </>
      )}

      {/* 4. MODAL ENTRY CONTAINER (Supports Create & Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 transition-opacity p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => {
                setErrorMsg('');
                setIsModalOpen(false);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={16} />
            </button>

            <h2 className="text-xl font-bold text-gray-900 font-serif mb-5">
              {editingItem ? 'Update Asset SKU' : 'Register Asset SKU'}
            </h2>

            {errorMsg && (
              <div className="mb-4 p-3.5 bg-red-50 border border-red-100 text-red-600 text-xs font-semibold rounded-xl flex items-center gap-2.5">
                <ShieldAlert size={16} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveAsset} className="space-y-4">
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
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  SKU Code / Supplier Reference (No Spaces)
                </label>
                <input
                  type="text"
                  name="skuCode"
                  placeholder="e.g. SKU-8840"
                  value={formData.skuCode}
                  onChange={handleSkuChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f] text-xs font-medium text-gray-800 font-mono uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Stock Units</label>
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
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Price Per Unit (&gt; ₹0)</label>
                  <input
                    type="number"
                    name="pricePerUnit"
                    required
                    step="0.01"
                    min="0.01"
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
                  onClick={() => {
                    setErrorMsg('');
                    setIsModalOpen(false);
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 text-xs font-semibold rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2.5 bg-[#0a6c5f] hover:bg-[#08564b] text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-teal-900/10 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <><Loader2 size={12} className="animate-spin" /> Saving...</>
                  ) : (
                    editingItem ? 'Update Asset' : 'Confirm Asset'
                  )}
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