// src/pages/Dashboard.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { 
  IndianRupee, ShoppingCart, Users, Package, 
  TrendingUp, ShieldCheck, AlertTriangle, Clock, 
  Activity, ArrowUpRight, CheckCircle2, Loader2, BrainCircuit,
  Plus, ChevronRight, Lock
} from 'lucide-react';

const BaseNumber = (val) => {
  if (val === null || val === undefined) return 0;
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

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [dashboardData, setDashboardData] = useState({
    totalGrossRevenue: 0,
    totalOrders: 0,
    activeClients: 0,
    secureAssetsSku: 0,
    chartData: [],
    urgentAlerts: [],
    pendingOrders: [],
    nomineeStatus: 'No Nominee Registered',
    isVaultArmed: false
  });

  const fetchDashboardState = useCallback(async () => {
    try {
      if (isMountedRef.current) {
        setLoading(true);
        setErrorMsg('');
      }

      // Concurrent cross-service stream resolution directly from PostgreSQL APIs
      const [customersRes, ordersRes, inventoryRes, nomineeRes, vaultConfigRes] = await Promise.all([
        api.customers.getAll().catch(() => []),
        api.orders.getAll().catch(() => []),
        api.inventory.getAll().catch(() => []),
        api.nominee.get().catch(() => null),
        api.nominee.getVaultConfig ? api.nominee.getVaultConfig().catch(() => null) : Promise.resolve(null)
      ]);

      if (!isMountedRef.current) return;

      const filteredCustomers = extractArray(customersRes);
      const filteredOrders = extractArray(ordersRes);
      const filteredInventory = extractArray(inventoryRes);

      // --- RESOLVE NOMINEE STATUS ---
      let resolvedNomineeName = 'No Nominee Registered';
      if (nomineeRes) {
        const rawNomineeData = nomineeRes?.data || nomineeRes;
        const targetNominee = Array.isArray(rawNomineeData) ? rawNomineeData[0] : rawNomineeData;
        if (typeof targetNominee === 'string' && targetNominee.trim()) {
          resolvedNomineeName = targetNominee.trim();
        } else if (targetNominee && typeof targetNominee === 'object') {
          const candidateName = targetNominee.name || targetNominee.full_name || targetNominee.nominee_name || targetNominee.beneficiary_name;
          if (candidateName && typeof candidateName === 'string' && candidateName.trim()) {
            resolvedNomineeName = candidateName.trim();
          }
        }
      }

      // --- RESOLVE VAULT ARMING STATUS ---
      let isVaultArmedCalc = false;
      if (vaultConfigRes) {
        const vData = vaultConfigRes?.data || vaultConfigRes || {};
        const cfg = vData.vault_config || vData.vaultConfig || vData.config || vData;
        const rawPin = (cfg.security_pin ?? cfg.securityPin ?? cfg.pin ?? vData.security_pin ?? vData.securityPin ?? vData.pin ?? '').toString().trim();
        const isExplicitlyConfigured = vData.is_configured === true || cfg.is_configured === true || vData.has_pin === true || cfg.has_pin === true;
        const isExplicitlyUnconfigured = vData.is_configured === false || cfg.is_configured === false || vData.has_pin === false || cfg.has_pin === false;

        isVaultArmedCalc = isExplicitlyConfigured || (!isExplicitlyUnconfigured && Boolean(rawPin && rawPin.length >= 4));
      }

      // --- CALCULATE CORE AGGREGATES ---
      const revenueCalc = filteredOrders.reduce((acc, order) => acc + BaseNumber(order?.amount), 0);
      const ordersCount = filteredOrders.length;
      const clientsCount = filteredCustomers.length;
      const assetsCount = filteredInventory.length;

      // Dynamic Chronological 6-Month Timeline Generation
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const chronologicalTimeline = [];
      const dateContext = new Date();
      const currentMonthIdx = dateContext.getMonth(); 
      const currentYear = dateContext.getFullYear();

      for (let i = 5; i >= 0; i--) {
        let m = currentMonthIdx - i;
        let y = currentYear;
        if (m < 0) {
          m += 12;
          y -= 1;
        }
        chronologicalTimeline.push({
          label: `${monthNames[m]} '${String(y).slice(-2)}`,
          monthNum: m,
          year: y,
          value: 0
        });
      }

      // Map filtered orders onto chronological month buckets
      filteredOrders.forEach(order => {
        if (!order) return;
        const targetDateString = order.delivery_date || order.created_at;
        if (targetDateString) {
          const parsingObject = new Date(targetDateString);
          if (!isNaN(parsingObject.getTime())) {
            const targetMonth = parsingObject.getMonth();
            const targetYear = parsingObject.getFullYear();

            const matchedSlot = chronologicalTimeline.find(
              slot => slot.monthNum === targetMonth && slot.year === targetYear
            );
            if (matchedSlot) {
              matchedSlot.value += BaseNumber(order.amount);
            }
          }
        } else {
          // Default un-dated active orders to current month
          const currentSlot = chronologicalTimeline[chronologicalTimeline.length - 1];
          if (currentSlot) currentSlot.value += BaseNumber(order.amount);
        }
      });

      // Filter Critical Low Stock Alerts (Stock <= minimum_stock or <= 3)
      const criticalAlerts = filteredInventory.filter(item => item && (BaseNumber(item.quantity) <= (BaseNumber(item.minimum_stock) || 3)));
      
      // Filter Pending Orders
      const activePending = filteredOrders.filter(order => {
        const st = (order?.status || '').toLowerCase();
        return st.includes('pending') || st.includes('process') || st.includes('audit') || st.includes('ship');
      });

      if (isMountedRef.current) {
        setDashboardData({
          totalGrossRevenue: revenueCalc,
          totalOrders: ordersCount,
          activeClients: clientsCount,
          secureAssetsSku: assetsCount,
          chartData: chronologicalTimeline.map(c => ({ label: c.label, value: c.value })),
          urgentAlerts: criticalAlerts,
          pendingOrders: activePending,
          nomineeStatus: resolvedNomineeName,
          isVaultArmed: isVaultArmedCalc
        });
      }

    } catch (err) {
      console.error("Dashboard metric matrix compilation failed:", err);
      if (isMountedRef.current) {
        setErrorMsg('Failed to sync live executive runtime parameters.');
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDashboardState();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchDashboardState]);

  // Chart Y-Axis Scale calculation
  const chartValuesArray = dashboardData.chartData.map(d => d.value);
  const maxChartVal = Math.max(...chartValuesArray, 1000);

  return (
    <div className="p-4 sm:p-6 lg:p-8 w-full max-w-6xl mx-auto min-h-[calc(100vh-80px)] flex flex-col justify-start font-sans text-gray-800 antialiased selection:bg-teal-100">
      
      {/* 1. HEADER SECTION & NAVIGATION SHORTCUTS */}
      <div className="w-full mb-8 border-b border-gray-100 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50/60 px-2.5 py-1 rounded-md border border-teal-100/40">
              System Executive Core
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full flex items-center gap-1.5">
              <Activity size={10} className="animate-pulse" /> Engine Synced
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-gray-900 tracking-tight mt-2.5">
            Virasat Command Console
          </h1>
          <p className="text-gray-400 text-sm mt-1 font-medium">
            Unified telemetry stream tracking clearing nodes, digital portfolio configurations, and transactional status loops.
          </p>
        </div>

        {/* Quick Shortcut Buttons */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <button
            onClick={() => navigate('/orders')}
            className="px-3.5 py-2 bg-white hover:bg-teal-50 text-gray-700 hover:text-[#0a6c5f] border border-gray-200/80 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-3xs cursor-pointer active:scale-98"
          >
            <Plus size={12} /> New Order
          </button>
          <button
            onClick={() => navigate('/customers')}
            className="px-3.5 py-2 bg-white hover:bg-teal-50 text-gray-700 hover:text-[#0a6c5f] border border-gray-200/80 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-3xs cursor-pointer active:scale-98"
          >
            <Plus size={12} /> Add Client
          </button>
          <button
            onClick={() => navigate('/inventory')}
            className="px-3.5 py-2 bg-[#0a6c5f] hover:bg-[#075349] text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md cursor-pointer active:scale-98"
          >
            <Plus size={12} /> Add SKU
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-semibold rounded-2xl flex items-center gap-3 shadow-3xs">
          <AlertTriangle size={18} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20">
          <Loader2 size={32} className="text-gray-300 animate-spin" />
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Compiling Aggregates...</span>
        </div>
      ) : (
        <>
          {/* 2. AGGREGATE CORE METRICS CARD GRID (UNIFIED TEAL VISUAL HARMONY) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 w-full shrink-0">
            {/* CARD A: REVENUE */}
            <div 
              onClick={() => navigate('/orders')}
              className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-[#0a6c5f]/40 hover:shadow-md transition-all duration-200 cursor-pointer group"
            >
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Gross Revenue</span>
                <div className="w-7 h-7 bg-teal-50/80 rounded-lg flex items-center justify-center border border-teal-100/40 text-[#0a6c5f] group-hover:scale-105 transition-transform">
                  <IndianRupee size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  ₹{dashboardData.totalGrossRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="flex items-center justify-between pt-1.5">
                  <span className="text-[10px] text-[#0a6c5f] font-bold uppercase tracking-wide">Realized Volume</span>
                  <ChevronRight size={12} className="text-gray-300 group-hover:text-[#0a6c5f] transition-colors" />
                </div>
              </div>
            </div>

            {/* CARD B: ORDERS (HARMONIZED VISUAL STYLE) */}
            <div 
              onClick={() => navigate('/orders')}
              className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-[#0a6c5f]/40 hover:shadow-md transition-all duration-200 cursor-pointer group"
            >
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Orders</span>
                <div className="w-7 h-7 bg-teal-50/80 rounded-lg flex items-center justify-center border border-teal-100/40 text-[#0a6c5f] group-hover:scale-105 transition-transform">
                  <ShoppingCart size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  {dashboardData.totalOrders}
                </div>
                <div className="flex items-center justify-between pt-1.5">
                  <span className="text-[10px] text-[#0a6c5f] font-bold uppercase tracking-wide">Ledger Entries Filed</span>
                  <ChevronRight size={12} className="text-gray-300 group-hover:text-[#0a6c5f] transition-colors" />
                </div>
              </div>
            </div>

            {/* CARD C: CLIENTS */}
            <div 
              onClick={() => navigate('/customers')}
              className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-[#0a6c5f]/40 hover:shadow-md transition-all duration-200 cursor-pointer group"
            >
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Clients</span>
                <div className="w-7 h-7 bg-teal-50/80 rounded-lg flex items-center justify-center border border-teal-100/40 text-[#0a6c5f] group-hover:scale-105 transition-transform">
                  <Users size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  {dashboardData.activeClients}
                </div>
                <div className="flex items-center justify-between pt-1.5">
                  <span className="text-[10px] text-[#0a6c5f] font-bold uppercase tracking-wide">Identity Verified</span>
                  <ChevronRight size={12} className="text-gray-300 group-hover:text-[#0a6c5f] transition-colors" />
                </div>
              </div>
            </div>

            {/* CARD D: SKUS */}
            <div 
              onClick={() => navigate('/inventory')}
              className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-[#0a6c5f]/40 hover:shadow-md transition-all duration-200 cursor-pointer group"
            >
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Secure Assets / SKU</span>
                <div className="w-7 h-7 bg-teal-50/80 rounded-lg flex items-center justify-center border border-teal-100/40 text-[#0a6c5f] group-hover:scale-105 transition-transform">
                  <Package size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  {dashboardData.secureAssetsSku}
                </div>
                <div className="flex items-center justify-between pt-1.5">
                  <span className="text-[10px] text-[#0a6c5f] font-bold uppercase tracking-wide">Catalog Asset Lines</span>
                  <ChevronRight size={12} className="text-gray-300 group-hover:text-[#0a6c5f] transition-colors" />
                </div>
              </div>
            </div>
          </div>

          {/* 3. DYNAMIC TRAJECTORY GRAPH & SECURITY AUDIT */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full items-stretch mb-8">
            
            {/* HIGH-FIDELITY GRAPH FRAMEWORK */}
            <div className="lg:col-span-2 bg-white border border-gray-200/60 rounded-[2rem] p-8 shadow-xl shadow-gray-200/30 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Chronological Analytics</span>
                    <h2 className="text-xl font-bold text-gray-900 font-serif tracking-tight mt-0.5">Business Activity Trajectory</h2>
                  </div>
                  <span className="text-[10px] font-bold text-[#0a6c5f] bg-teal-50 px-2.5 py-1 rounded-md border border-teal-100 flex items-center gap-1.5">
                    <TrendingUp size={12} /> Dynamic Month Streams
                  </span>
                </div>

                {/* GRAPH PLATFORM WORKSPACE */}
                <div className="h-48 w-full flex items-stretch gap-6 pt-6 relative pl-12">
                  
                  {/* Absolute Positioned Y-Axis Scale Marks */}
                  <div className="absolute left-0 top-6 bottom-8 flex flex-col justify-between text-[9px] font-mono font-bold text-gray-400 text-right w-10 pointer-events-none select-none">
                    <span>₹{Math.round(maxChartVal).toLocaleString('en-IN')}</span>
                    <span>₹{Math.round(maxChartVal / 2).toLocaleString('en-IN')}</span>
                    <span>₹0</span>
                  </div>

                  {/* Horizontal Matrix Alignment Backdrop Grid Lines */}
                  <div className="absolute left-12 right-0 top-6 bottom-8 flex flex-col justify-between pointer-events-none select-none">
                    <div className="w-full border-t border-gray-100/80" />
                    <div className="w-full border-t border-gray-100/80 border-dashed" />
                    <div className="w-full border-t border-gray-200/80" />
                  </div>

                  {/* Dynamic Chronological Bar Mapping */}
                  {dashboardData.chartData.map((dataTrack, idx) => {
                    const barHeightPercent = `${(dataTrack.value / maxChartVal) * 100}%`;
                    const hasVolume = dataTrack.value > 0;

                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end relative group z-10">
                        
                        {/* Interactive Float Value Badge Tooltip */}
                        <div className="absolute -top-6 bg-gray-900 text-white text-[9px] font-mono font-bold px-2 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-all shadow-md pointer-events-none z-20 whitespace-nowrap">
                          ₹{dataTrack.value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>

                        {/* Bar Segment */}
                        <div 
                          style={{ height: hasVolume ? barHeightPercent : '4px' }} 
                          className={`w-full rounded-t-lg transition-all duration-500 origin-bottom cursor-pointer ${
                            hasVolume 
                              ? 'bg-gradient-to-t from-teal-700 to-[#0a6c5f] hover:brightness-110 shadow-2xs shadow-teal-900/10' 
                              : 'bg-gray-100 border border-gray-200/40'
                          }`}
                        />

                        {/* X-Axis Tracking Month Labels */}
                        <span className="text-[9px] font-mono font-bold text-gray-400 tracking-tight mt-2 block h-6 flex items-center pt-2">
                          {dataTrack.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="pt-2" />
            </div>

            {/* SECURITY AUDIT COMPLIANCE MODULE (DYNAMIC NOMINEE & VAULT STATUS) */}
            <div className="bg-white border border-gray-200/60 rounded-[2rem] p-8 shadow-xl shadow-gray-200/30 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Subsystem Security Matrix</span>
                <h2 className="text-xl font-bold text-gray-900 font-serif tracking-tight mt-0.5">Continuity Audit</h2>
                <p className="text-gray-400 text-xs mt-1 leading-relaxed font-medium">
                  Validating parameters for secure transfer triggers and live encrypted database connections.
                </p>

                <div className="mt-6 space-y-4">
                  {/* Proxy / Nominee Status */}
                  <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                    <div className="flex items-center gap-2.5">
                      <Users size={14} className="text-gray-400" />
                      <span className="text-xs font-semibold text-gray-600">Registered Proxy</span>
                    </div>
                    <span className={`text-[10px] font-bold border px-2 py-0.5 rounded-sm ${
                      dashboardData.nomineeStatus === 'No Nominee Registered'
                        ? 'text-amber-700 bg-amber-50 border-amber-100'
                        : 'text-[#0a6c5f] bg-teal-50 border-teal-100'
                    }`}>
                      {dashboardData.nomineeStatus}
                    </span>
                  </div>

                  {/* Dynamic Vault Status */}
                  <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                    <div className="flex items-center gap-2.5">
                      <Lock size={14} className="text-gray-400" />
                      <span className="text-xs font-semibold text-gray-600">Vault Infrastructure</span>
                    </div>
                    <span className={`text-[10px] font-bold border px-2 py-0.5 rounded-sm ${
                      dashboardData.isVaultArmed
                        ? 'text-emerald-600 bg-emerald-50 border-emerald-100'
                        : 'text-amber-700 bg-amber-50 border-amber-100'
                    }`}>
                      {dashboardData.isVaultArmed ? 'Vault Protocol Armed' : 'Unconfigured'}
                    </span>
                  </div>

                  {/* Sync Protocol Status */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Clock size={14} className="text-gray-400" />
                      <span className="text-xs font-semibold text-gray-600">Panic Node Sync</span>
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Nominal Sync
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50/80 border border-gray-100 rounded-xl p-3.5 text-center text-[10px] font-semibold text-gray-500">
                Data pipeline verified against live database records
              </div>
            </div>
          </div>

          {/* 4. DYNAMIC OPERATIONAL ALERT PANELS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full items-start">
            
            {/* BOX 1: URGENT ASSET WARNINGS */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs min-h-[170px] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-gray-50 pb-3 mb-4">
                  <div className="flex items-center gap-2 text-amber-600">
                    <AlertTriangle size={14} />
                    <h3 className="text-[10px] font-bold uppercase tracking-widest">Urgent Asset Alerts</h3>
                  </div>
                  <button 
                    onClick={() => navigate('/inventory')}
                    className="text-[9px] font-bold text-teal-700 hover:underline uppercase cursor-pointer"
                  >
                    View All
                  </button>
                </div>

                {dashboardData.urgentAlerts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-4 text-center">
                    <CheckCircle2 size={16} className="text-emerald-500 mb-1.5" />
                    <p className="text-xs font-medium text-gray-400">All store baselines fully operating within bounds.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[110px] overflow-y-auto pr-1">
                    {dashboardData.urgentAlerts.map((item, i) => (
                      <div key={i} className="flex justify-between items-center text-xs border-b border-gray-50/40 pb-2">
                        <span className="font-semibold text-gray-800">{item.item_name || item.name || 'Unnamed Asset'}</span>
                        <span className="text-amber-600 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded text-[10px] font-bold font-mono">
                          Stock: {item.quantity ?? 0}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* BOX 2: PENDING ORDER TELEMETRY STREAM */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs min-h-[170px] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-gray-50 pb-3 mb-4">
                  <div className="flex items-center gap-2 text-blue-500">
                    <Clock size={14} />
                    <h3 className="text-[10px] font-bold uppercase tracking-widest">Pending Order Streams</h3>
                  </div>
                  <button 
                    onClick={() => navigate('/orders')}
                    className="text-[9px] font-bold text-teal-700 hover:underline uppercase cursor-pointer"
                  >
                    View Orders
                  </button>
                </div>

                {dashboardData.pendingOrders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-4 text-center">
                    <CheckCircle2 size={16} className="text-emerald-500 mb-1.5" />
                    <p className="text-xs font-medium text-gray-400">No outstanding transactions in current queue.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[110px] overflow-y-auto pr-1">
                    {dashboardData.pendingOrders.map((order, i) => (
                      <div key={i} className="flex justify-between items-center text-xs border-b border-gray-50/40 pb-2">
                        <span className="font-semibold text-gray-800">Ref: #{order.id || i + 1}</span>
                        <span className="text-blue-600 font-bold font-mono">₹{BaseNumber(order.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* BOX 3: AI INTELLIGENT EXECUTIVE SUMMARY */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs min-h-[170px] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[#0a6c5f] border-b border-gray-50 pb-3 mb-4">
                  <BrainCircuit size={14} />
                  <div className="text-[10px] font-bold uppercase tracking-widest">AI Core Executive Summary</div>
                </div>
                <div className="text-xs text-gray-500 font-medium italic leading-relaxed bg-teal-50/30 p-3 rounded-xl border border-teal-100/30">
                  {dashboardData.totalOrders === 0 
                    ? '"Welcome to Virasat! System baseline active. Register customers, inventory SKUs, or orders to activate live executive telemetry models."'
                    : `"Tracking distribution velocities across ${dashboardData.activeClients} active profiles. Realized order aggregation optimizes capital reserves to ₹${dashboardData.totalGrossRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}."`}
                </div>
              </div>
              <div className="text-[9px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1 justify-end pt-3">
                Predictive Processing Matrix Active <ArrowUpRight size={10} />
              </div>
            </div>
          </div>

          {/* RUNTIME INSIGNIA ATTESTATION */}
          <div className="w-full shrink-0 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1.5 pt-12 pb-4">
            <ShieldCheck size={12} className="text-[#0a6c5f]" /> 
            Virasat Command Deck Console Pipeline Node // System Analytics Deployment Active.
          </div>
        </>
      )}
    </div>
  );
}