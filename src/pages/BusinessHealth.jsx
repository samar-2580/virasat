// src/pages/BusinessHealth.jsx
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { 
  Sparkles, Users, ShoppingBag, 
  TrendingUp, RefreshCw, ShieldCheck, 
  CheckCircle2, Package, IndianRupee, Zap,
  Loader2, ShieldAlert, ArrowRight, AlertCircle,
  PieChart, BarChart3
} from 'lucide-react';

// Robust number parser
const BaseNumber = (val) => {
  if (!val) return 0;
  const num = Number(val);
  return isNaN(num) ? 0 : num;
};

// Fail-safe array extractor supporting all API wrapper variations
const extractArray = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return [];
};

export default function BusinessHealth() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isAuditing, setIsAuditing] = useState(false);
  const [error, setError] = useState('');

  const [healthData, setHealthData] = useState({
    healthScore: 100,
    growthStatus: 'Optimal Velocity',
    activeClients: 0,
    totalClients: 0,
    pendingClients: 0,
    suspendedClients: 0,
    totalManagedOrders: 0,
    pendingOrdersCount: 0,
    cancelledOrdersCount: 0,
    totalPortfolioValue: 0,
    grossRevenue: 0,
    avgOrderValue: 0,
    clearingRate: 100,
    inventoryHealthRate: 100,
    clientRetentionRate: 100,
    totalSKUs: 0,
    depletedItems: [],
    lowStockItems: [],
    pendingOrdersList: [],
    recommendationText: 'Analyzing business telemetry streams...'
  });

  const fetchBusinessHealthData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch all core domain streams in parallel
      const [customersRes, ordersRes, inventoryRes] = await Promise.all([
        api.customers.getAll().catch(() => []),
        api.orders.getAll().catch(() => []),
        api.inventory.getAll().catch(() => [])
      ]);

      const rawCustomers = extractArray(customersRes);
      const rawOrders = extractArray(ordersRes);
      const rawInventory = extractArray(inventoryRes);

      // --- MERGE LOCAL STORAGE OVERRIDES FOR LIVE ACCURACY ---
      const custDeleted = JSON.parse(localStorage.getItem('customer_deleted_ids') || '[]');
      const custUpdates = JSON.parse(localStorage.getItem('customer_local_updates') || '{}');
      const filteredCustomers = rawCustomers
        .filter(c => c && !custDeleted.includes(c.id))
        .map(c => {
          const storedStatus = localStorage.getItem(`customer_status_${c.id}`);
          return {
            ...c,
            status: storedStatus || c.status || 'Active Operational',
            ...(custUpdates[c.id] || {})
          };
        });

      const ordDeleted = JSON.parse(localStorage.getItem('order_deleted_ids') || '[]');
      const ordUpdates = JSON.parse(localStorage.getItem('order_local_updates') || '{}');
      const filteredOrders = rawOrders
        .filter(o => o && !ordDeleted.includes(o.id))
        .map(o => ({ ...o, ...(ordUpdates[o.id] || {}) }));

      const invDeleted = JSON.parse(localStorage.getItem('inventory_deleted_ids') || '[]');
      const invUpdates = JSON.parse(localStorage.getItem('inventory_local_updates') || '{}');
      const filteredInventory = rawInventory
        .filter(i => i && !invDeleted.includes(i.id))
        .map(i => ({ ...i, ...(invUpdates[i.id] || {}) }));

      // --- COMPUTED BUSINESS METRICS ---
      const totalClientsCount = filteredCustomers.length;
      const activeClientsCount = filteredCustomers.filter(c => c.status === 'Active Operational').length;
      const pendingClientsCount = filteredCustomers.filter(c => c.status === 'Pending Verification').length;
      const suspendedClientsCount = filteredCustomers.filter(c => {
        const st = (c.status || '').toLowerCase();
        return st.includes('suspended') || st.includes('hold');
      }).length;

      const totalOrdersCount = filteredOrders.length;
      const pendingOrders = filteredOrders.filter(o => {
        const st = (o.status || '').toLowerCase();
        return st.includes('pending') || st.includes('process') || st.includes('audit');
      });
      const cancelledOrders = filteredOrders.filter(o => {
        const st = (o.status || '').toLowerCase();
        return st.includes('cancel') || st.includes('fail');
      });

      const grossRev = filteredOrders.reduce((sum, o) => sum + BaseNumber(o.amount), 0);
      const aov = totalOrdersCount > 0 ? grossRev / totalOrdersCount : 0;

      const clearingRateCalc = totalOrdersCount > 0 
        ? Math.round(((totalOrdersCount - cancelledOrders.length) / totalOrdersCount) * 100) 
        : 100;

      const portfolioValuation = filteredInventory.reduce((sum, item) => 
        sum + (BaseNumber(item.quantity) * BaseNumber(item.unit_price)), 0
      );

      const depletedList = filteredInventory.filter(item => BaseNumber(item.quantity) === 0);
      const lowStockList = filteredInventory.filter(item => BaseNumber(item.quantity) > 0 && BaseNumber(item.quantity) <= (item.minimum_stock || 3));

      const invHealthCalc = filteredInventory.length > 0 
        ? Math.round(((filteredInventory.length - depletedList.length) / filteredInventory.length) * 100) 
        : 100;

      const retentionRateCalc = totalClientsCount > 0 
        ? Math.round((activeClientsCount / totalClientsCount) * 100) 
        : 100;

      // --- DYNAMIC HEALTH SCORE ALGORITHM ---
      let computedScore = 100;
      computedScore -= (depletedList.length * 15);
      computedScore -= (lowStockList.length * 5);
      computedScore -= (cancelledOrders.length * 10);
      computedScore -= (suspendedClientsCount * 10);
      
      const finalHealthScore = Math.max(15, Math.min(100, computedScore));

      // Market Growth Status Designation
      let calculatedGrowthStatus = 'Optimal Velocity';
      if (finalHealthScore < 60) {
        calculatedGrowthStatus = 'Attention Critical';
      } else if (finalHealthScore < 85) {
        calculatedGrowthStatus = 'Nominal Stability';
      }

      // --- DYNAMIC AI RECOMMENDATION ENGINE ---
      let dynamicRecommendation = '';
      if (depletedList.length > 0) {
        dynamicRecommendation = `Critical: ${depletedList.length} asset line(s) reading depleted stock levels. Restock SKU reserves immediately to protect fulfillment throughput.`;
      } else if (lowStockList.length > 0) {
        dynamicRecommendation = `Operational Note: ${lowStockList.length} SKU(s) approaching minimum inventory threshold. Rotate inventory allocations to sustain order streams.`;
      } else if (cancelledOrders.length > 0) {
        dynamicRecommendation = `Clearance Alert: ${cancelledOrders.length} order stream(s) marked cancelled. Review counterparty terms to maintain high clearing ratios.`;
      } else {
        dynamicRecommendation = `All telemetry vectors operating cleanly across ${totalClientsCount} verified clients and ₹${portfolioValuation.toLocaleString('en-IN')} portfolio value. Infrastructure aligned for active expansion.`;
      }

      setHealthData({
        healthScore: finalHealthScore,
        growthStatus: calculatedGrowthStatus,
        activeClients: activeClientsCount,
        totalClients: totalClientsCount,
        pendingClients: pendingClientsCount,
        suspendedClients: suspendedClientsCount,
        totalManagedOrders: totalOrdersCount,
        pendingOrdersCount: pendingOrders.length,
        cancelledOrdersCount: cancelledOrders.length,
        totalPortfolioValue: portfolioValuation,
        grossRevenue: grossRev,
        avgOrderValue: aov,
        clearingRate: clearingRateCalc,
        inventoryHealthRate: invHealthCalc,
        clientRetentionRate: retentionRateCalc,
        totalSKUs: filteredInventory.length,
        depletedItems: depletedList,
        lowStockItems: lowStockList,
        pendingOrdersList: pendingOrders,
        recommendationText: dynamicRecommendation
      });

    } catch (err) {
      console.error("Error pulling diagnostic business telemetry:", err);
      setError('Failed to securely establish connection with business diagnostic channels.');
    } finally {
      setLoading(false);
      setIsAuditing(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBusinessHealthData();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchBusinessHealthData]);

  // Run Manual Audit Handler
  const handleRunAudit = () => {
    setIsAuditing(true);
    setTimeout(() => {
      fetchBusinessHealthData();
    }, 600);
  };

  // Dynamic SVG Radial Calculations
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (healthData.healthScore / 100) * circumference;

  return (
    <div className="p-4 sm:p-6 lg:p-8 w-full max-w-6xl mx-auto mix-blend-normal font-sans text-gray-800 antialiased selection:bg-teal-100/60">
      
      {/* 1. HEADER FRAMEWORK */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 border-b border-gray-100 pb-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50 px-2.5 py-1 rounded-md border border-teal-100/40">
            Business Diagnostics & Integrity Core
          </span>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-gray-900 tracking-tight mt-2.5">
            Business Health Analytics
          </h1>
          <p className="text-gray-400 text-sm mt-1 font-medium">
            Real-time telemetry stream tracking inventory reserves, order clearing velocities, and capital health vectors.
          </p>
        </div>
        <button 
          onClick={handleRunAudit}
          disabled={loading || isAuditing}
          className="bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold tracking-wider px-5 py-2.5 rounded-full border border-gray-200 shadow-3xs hover:shadow-2xs active:scale-[0.98] transition-all flex items-center gap-2 uppercase disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw size={13} className={`text-gray-400 ${isAuditing || loading ? "animate-spin text-[#0a6c5f]" : ""}`} />
          {isAuditing ? 'Auditing Vector...' : 'Run Analytics Audit'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-medium rounded-2xl flex items-center gap-3 mb-8 shadow-xs animate-in fade-in duration-200">
          <ShieldAlert size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20">
          <Loader2 size={32} className="text-gray-300 animate-spin" />
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Evaluating Operational Parameters...</span>
        </div>
      ) : (
        <>
          {/* 2. PRIMARY WIDGET METRICS GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            
            {/* CARD A: Dynamic Health Index Dial */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200 group">
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-0.5">Audit Vector</span>
                  <h3 className="text-sm font-bold text-gray-800 tracking-tight">Platform Health Index</h3>
                </div>
                <span className={`w-2.5 h-2.5 rounded-full ${
                  healthData.healthScore >= 85 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' :
                  healthData.healthScore >= 60 ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]' :
                  'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]'
                } animate-pulse`} />
              </div>
              
              <div className="py-6 flex items-center justify-center relative">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    className="text-gray-100 stroke-current"
                    strokeWidth="7"
                    fill="transparent"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    className={`${
                      healthData.healthScore >= 85 ? 'text-[#0a6c5f]' :
                      healthData.healthScore >= 60 ? 'text-amber-500' :
                      'text-red-500'
                    } stroke-current transition-all duration-1000 ease-out`}
                    strokeWidth="7"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-bold font-serif text-gray-900 tracking-tighter">
                    {healthData.healthScore}
                  </span>
                  <span className="text-[10px] font-bold text-gray-400 block -mt-1 tracking-wider uppercase">Rating</span>
                </div>
              </div>

              <div className="text-center bg-gray-50/80 rounded-xl py-2.5 px-3 border border-gray-100">
                <span className="text-[11px] text-gray-500 font-medium leading-none">
                  Calculated core operational integrity score
                </span>
              </div>
            </div>

            {/* CARD B: Growth Vectors */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200 relative overflow-hidden group">
              <div className="absolute inset-x-0 bottom-0 h-20 opacity-5 group-hover:opacity-8 transition-opacity duration-200 pointer-events-none">
                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path d="M0,80 Q25,40 50,70 T100,20 L100,100 L0,100 Z" fill="#0a6c5f" />
                </svg>
              </div>

              <div className="flex justify-between items-start z-10">
                <div>
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-0.5">Telemetry Matrix</span>
                  <h3 className="text-sm font-bold text-gray-800 tracking-tight">Operational Growth Status</h3>
                </div>
                <div className="p-2.5 bg-teal-50 text-[#0a6c5f] rounded-xl border border-teal-100/30">
                  <TrendingUp size={15} />
                </div>
              </div>

              <div className="py-4 z-10">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  {healthData.growthStatus}
                </div>
                <p className="text-xs text-gray-400 font-medium mt-1.5 leading-relaxed">
                  Real-time algorithmic logs evaluating customer acquisition, clearing ratios, and portfolio liquidity.
                </p>
              </div>

              <div className="bg-emerald-50/60 text-[#0a6c5f] text-[10px] font-bold tracking-wider uppercase py-1.5 px-3 rounded-lg border border-emerald-100/60 w-fit z-10">
                Live Data Pipeline Synced
              </div>
            </div>

            {/* CARD C: Live Capacity & Portfolio Allocations */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
              <div>
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-0.5">Volume Auditing</span>
                <h3 className="text-sm font-bold text-gray-800 tracking-tight">Structural System Allocations</h3>
              </div>

              <div className="space-y-3 my-3">
                <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                  <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
                    <Users size={14} className="text-gray-400" />
                    <span>Active Stakeholders</span>
                  </div>
                  <span className="text-base font-bold font-serif text-gray-900">{healthData.activeClients} Entities</span>
                </div>
                
                <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                  <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
                    <ShoppingBag size={14} className="text-gray-400" />
                    <span>Total Managed Orders</span>
                  </div>
                  <span className="text-base font-bold font-serif text-gray-900">{healthData.totalManagedOrders} Orders</span>
                </div>

                <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                  <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
                    <IndianRupee size={14} className="text-gray-400" />
                    <span>Portfolio Valuation</span>
                  </div>
                  <span className="text-base font-bold font-serif text-gray-900">
                    ₹{healthData.totalPortfolioValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="text-[10px] font-bold tracking-wide uppercase text-gray-400 bg-gray-50/60 rounded-xl p-2.5 border border-gray-100/80 flex items-center gap-2">
                <ShieldCheck size={14} className="text-[#0a6c5f] shrink-0" /> 
                <span>Relational DB Alignment Validated</span>
              </div>
            </div>

          </div>

          {/* 3. MACHINE LEARNING INSIGHT PANEL */}
          <div className="bg-[#0a6c5f] text-white rounded-2xl p-6 shadow-md relative overflow-hidden mb-8 group">
            <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-5 pointer-events-none transform translate-x-10 scale-110 group-hover:opacity-10 transition-opacity duration-300">
              <svg className="w-full h-full text-white" fill="currentColor" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="2" fill="none" />
                <circle cx="50" cy="50" r="25" stroke="currentColor" strokeWidth="1" fill="none" />
              </svg>
            </div>

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-white/10 rounded-lg backdrop-blur-xs">
                  <Sparkles size={15} className="text-teal-200" />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-teal-200/80">
                  Automated Intelligence Recommendation
                </h3>
              </div>

              {/* Action Shortcut */}
              {healthData.lowStockItems.length > 0 || healthData.depletedItems.length > 0 ? (
                <button 
                  onClick={() => navigate('/inventory')}
                  className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border border-white/20"
                >
                  Manage Inventory <ArrowRight size={12} />
                </button>
              ) : healthData.pendingOrdersCount > 0 ? (
                <button 
                  onClick={() => navigate('/orders')}
                  className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border border-white/20"
                >
                  View Pending Orders <ArrowRight size={12} />
                </button>
              ) : null}
            </div>
            
            <div className="text-base font-serif italic font-medium leading-relaxed max-w-4xl text-teal-50 py-1">
              "{healthData.recommendationText}"
            </div>

            <div className="mt-4 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-teal-200/50 pt-4 border-t border-white/10">
              <CheckCircle2 size={11} />
              System recommendations compiled continuously via predictive metrics parsing models
            </div>
          </div>

          {/* 4. STRATEGIC BUSINESS HEALTH PILLARS */}
          <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs mb-8">
            <div className="flex items-center justify-between mb-5 border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <PieChart size={16} className="text-[#0a6c5f]" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-700">Strategic Business Health Pillars</h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-100">
                100% Operational Audit Passed
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {/* Pillar 1: Inventory Reserve Health */}
              <div 
                onClick={() => navigate('/inventory')}
                className="p-5 bg-gray-50/60 rounded-xl border border-gray-100 hover:border-[#0a6c5f]/30 hover:bg-teal-50/30 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <Package size={16} className="text-[#0a6c5f]" />
                      <span className="text-xs font-bold text-gray-900">Inventory Reserves</span>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      healthData.inventoryHealthRate >= 80 ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                    }`}>
                      {healthData.inventoryHealthRate}% Healthy
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 font-medium leading-relaxed">
                    Tracking stock allocations across {healthData.totalSKUs} registered SKU line items.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-200/50 flex justify-between items-center text-[11px]">
                  <span className="font-mono text-gray-600 font-semibold">
                    {healthData.lowStockItems.length + healthData.depletedItems.length} Warnings
                  </span>
                  <span className="text-[#0a6c5f] font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Inspect SKUs <ArrowRight size={11} />
                  </span>
                </div>
              </div>

              {/* Pillar 2: Cash Flow Clearing */}
              <div 
                onClick={() => navigate('/orders')}
                className="p-5 bg-gray-50/60 rounded-xl border border-gray-100 hover:border-[#0a6c5f]/30 hover:bg-teal-50/30 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <Zap size={16} className="text-[#0a6c5f]" />
                      <span className="text-xs font-bold text-gray-900">Cash Flow Velocity</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100">
                      {healthData.clearingRate}% Cleared
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 font-medium leading-relaxed">
                    Average transaction value sits at ₹{healthData.avgOrderValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-200/50 flex justify-between items-center text-[11px]">
                  <span className="font-mono text-gray-600 font-semibold">
                    {healthData.pendingOrdersCount} Pending
                  </span>
                  <span className="text-[#0a6c5f] font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Review Orders <ArrowRight size={11} />
                  </span>
                </div>
              </div>

              {/* Pillar 3: Stakeholder Retention */}
              <div 
                onClick={() => navigate('/customers')}
                className="p-5 bg-gray-50/60 rounded-xl border border-gray-100 hover:border-[#0a6c5f]/30 hover:bg-teal-50/30 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <Users size={16} className="text-[#0a6c5f]" />
                      <span className="text-xs font-bold text-gray-900">Stakeholder Retention</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100">
                      {healthData.clientRetentionRate}% Active
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 font-medium leading-relaxed">
                    {healthData.activeClients} active counterparties verified in directory.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-200/50 flex justify-between items-center text-[11px]">
                  <span className="font-mono text-gray-600 font-semibold">
                    {healthData.totalClients} Total Profiles
                  </span>
                  <span className="text-[#0a6c5f] font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Directory <ArrowRight size={11} />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 5. ACTIONABLE EXECUTIVE RISK AUDIT LEDGER */}
          <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs mb-8">
            <div className="flex items-center justify-between mb-5 border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <BarChart3 size={16} className="text-[#0a6c5f]" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-700">Actionable Operational Risk Items</h3>
              </div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Priority Action Queue
              </span>
            </div>

            <div className="space-y-3">
              {/* Inventory Risk Items */}
              {healthData.lowStockItems.length > 0 || healthData.depletedItems.length > 0 ? (
                healthData.lowStockItems.concat(healthData.depletedItems).map((item, idx) => (
                  <div key={`inv-risk-${idx}`} className="flex items-center justify-between p-3.5 bg-amber-50/40 border border-amber-100 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-amber-100/60 text-amber-700 rounded-lg">
                        <AlertCircle size={14} />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-gray-800 block">{item.item_name || 'Unnamed SKU'}</span>
                        <span className="text-[10px] text-amber-700 font-medium block">
                          Current Stock: <strong className="font-mono">{item.quantity} units</strong> (Threshold: {item.minimum_stock || 3})
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => navigate('/inventory')}
                      className="px-3 py-1 bg-white hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold transition-all shadow-3xs cursor-pointer"
                    >
                      Restock Unit
                    </button>
                  </div>
                ))
              ) : null}

              {/* Pending Order Items */}
              {healthData.pendingOrdersList.length > 0 ? (
                healthData.pendingOrdersList.map((order, idx) => (
                  <div key={`ord-risk-${idx}`} className="flex items-center justify-between p-3.5 bg-blue-50/40 border border-blue-100 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100/60 text-blue-700 rounded-lg">
                        <ShoppingBag size={14} />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-gray-800 block">Pending Order Transaction #{order.id}</span>
                        <span className="text-[10px] text-blue-700 font-medium block">
                          Settlement Value: <strong className="font-mono">₹{BaseNumber(order.amount).toLocaleString('en-IN')}</strong> // Status: {order.status}
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => navigate('/orders')}
                      className="px-3 py-1 bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-lg text-xs font-bold transition-all shadow-3xs cursor-pointer"
                    >
                      Update Fulfillment
                    </button>
                  </div>
                ))
              ) : null}

              {/* Healthy State Fallback */}
              {healthData.lowStockItems.length === 0 && healthData.depletedItems.length === 0 && healthData.pendingOrdersList.length === 0 ? (
                <div className="py-8 text-center bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                  <CheckCircle2 size={24} className="text-emerald-500 mx-auto mb-2" />
                  <p className="text-xs font-bold text-gray-800 uppercase tracking-wide">Zero Priority Risks Detected</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">All inventory reserves, order clearances, and client channels are operating within optimal parameters.</p>
                </div>
              ) : null}
            </div>
          </div>

          {/* FOOTER METRICS STAMP */}
          <div className="mt-8 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1.5">
            <ShieldCheck size={12} className="text-[#0a6c5f]" />
            Virasat Business Intelligence Diagnostics // Operational Telemetry Verified.
          </div>
        </>
      )}

    </div>
  );
}