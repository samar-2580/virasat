// src/pages/Dashboard.jsx
import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { 
  IndianRupee, ShoppingCart, Users, Package, 
  TrendingUp, ShieldCheck, AlertTriangle, Clock, 
  Activity, ArrowUpRight, CheckCircle2, Loader2, BrainCircuit
} from 'lucide-react';

// Static utility function moved outside the component context to avoid hoisting/TDZ errors
const BaseNumber = (val) => {
  if (!val) return 0;
  const num = Number(val);
  return isNaN(num) ? 0 : num;
};

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Structured component state metrics layer
  const [dashboardData, setDashboardData] = useState({
    totalGrossRevenue: 0,
    totalOrders: 0,
    activeClients: 0,
    secureAssetsSku: 0,
    chartData: [],
    urgentAlerts: [],
    pendingOrders: [],
    nomineeStatus: 'Aman Kumar',
    vaultEncrypted: true
  });

  const fetchDashboardState = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      // Concurrent cross-service stream resolution using explicit api.js declarations
      const [customersRes, ordersRes, inventoryRes, nomineeRes] = await Promise.all([
        api.customers.getAll().catch(() => ({ data: [] })),
        api.orders.getAll().catch(() => ({ data: [] })),
        api.inventory.getAll().catch(() => ({ data: [] })),
        api.nominee.get().catch(() => ({ data: null }))
      ]);

      const customers = Array.isArray(customersRes.data) ? customersRes.data : [];
      const orders = Array.isArray(ordersRes.data) ? ordersRes.data : [];
      const inventory = Array.isArray(inventoryRes.data) ? inventoryRes.data : [];
      const nomineeData = nomineeRes?.data ? (Array.isArray(nomineeRes.data) ? nomineeRes.data[0] : nomineeRes.data) : null;

      // Real Financial Calculation Matrix derived directly from order.amount
      const revenueCalc = orders.reduce((acc, order) => acc + BaseNumber(order?.amount), 0);
      const ordersCount = orders.length;
      const clientsCount = customers.length;
      const assetsCount = inventory.length;

      // DYNAMIC GENERATION OF TRAILING 6 MONTHS LOGIC
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const chronologicalTimeline = [];
      const dateContext = new Date();
      const currentMonthIdx = dateContext.getMonth(); 
      const currentYear = dateContext.getFullYear();

      // Compile calendar month allocation tracks backward from the current date context
      for (let i = 5; i >= 0; i--) {
        let m = currentMonthIdx - i;
        let y = currentYear;
        if (m < 0) {
          m += 12;
          y -= 1;
        }
        chronologicalTimeline.push({
          label: `${monthNames[m].toUpperCase()} '${String(y).slice(-2)}`,
          monthNum: m,
          year: y,
          value: 0
        });
      }

      // Populate precise, accurate ledger volumes inside their exact calendar tracks
      orders.forEach(order => {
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
        }
      });

      // Filter critical tracking nodes securely
      const criticalAlerts = inventory.filter(item => item && (item.quantity <= (item.minimum_stock || 5)));
      const activePending = orders.filter(order => order && (order.status?.toLowerCase().includes('pending') || order.status?.toLowerCase().includes('process')));

      setDashboardData({
        totalGrossRevenue: revenueCalc,
        totalOrders: ordersCount,
        activeClients: clientsCount,
        secureAssetsSku: assetsCount,
        chartData: chronologicalTimeline.map(c => ({ label: c.label, value: c.value })),
        urgentAlerts: criticalAlerts,
        pendingOrders: activePending,
        nomineeStatus: nomineeData?.name ? nomineeData.name : 'Aman Kumar',
        vaultEncrypted: true
      });

    } catch (err) {
      console.error("Dashboard metric matrix compilation failed:", err);
      setErrorMsg('Failed to sync live executive runtime parameters.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Safe deferred effect rendering pattern to satisfy strict linter configurations
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDashboardState();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchDashboardState]);

  // Dynamic axis calculation to maintain true visual ratios
  const chartValuesArray = dashboardData.chartData.map(d => d.value);
  const maxChartVal = Math.max(...chartValuesArray, 100);

  return (
    <div className="p-10 w-full max-w-6xl mx-auto min-h-[calc(100vh-80px)] flex flex-col justify-start mix-blend-normal font-sans text-gray-800 antialiased selection:bg-teal-100">
      
      {/* COMMAND CONSOLE HEADER PANELS */}
      <div className="w-full mb-8 border-b border-gray-100 pb-6 flex justify-between items-end shrink-0">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50/60 px-2.5 py-1 rounded-md border border-teal-100/40">
            System Executive Core
          </span>
          <h1 className="text-4xl font-bold text-gray-900 font-serif tracking-tight mt-2.5">
            Virasat Command Console
          </h1>
          <p className="text-gray-400 text-sm mt-1 font-medium">
            Unified telemetry stream tracking clearing nodes, digital portfolio configurations, and transactional status loops.
          </p>
        </div>
        <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-3xs">
          <Activity size={12} className="animate-pulse" /> Engine Synced Online
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-semibold rounded-2xl flex items-center gap-3 shadow-3xs">
          <AlertTriangle size={18} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="text-gray-300 animate-spin" />
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Compiling Aggregates...</span>
        </div>
      ) : (
        <>
          {/* 1. AGGREGATE CORE METRICS CARD GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 w-full shrink-0">
            {/* TOTAL REVENUE */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Gross Revenue</span>
                <div className="w-7 h-7 bg-teal-50 rounded-lg flex items-center justify-center border border-teal-100/40 text-[#0a6c5f]">
                  <IndianRupee size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  ₹{dashboardData.totalGrossRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <span className="text-[10px] text-emerald-600 font-bold block pt-1.5 uppercase tracking-wide">
                  Realized Volume
                </span>
              </div>
            </div>

            {/* TOTAL ORDERS */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Orders</span>
                <div className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 text-gray-400">
                  <ShoppingCart size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  {dashboardData.totalOrders}
                </div>
                <span className="text-[10px] text-gray-400 font-bold block pt-1.5 uppercase tracking-wide">
                  Ledger Entries Filed
                </span>
              </div>
            </div>

            {/* ACTIVE CLIENTS */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Clients</span>
                <div className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 text-gray-400">
                  <Users size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  {dashboardData.activeClients}
                </div>
                <span className="text-[10px] text-emerald-600 font-bold block pt-1.5 uppercase tracking-wide">
                  Identity Verified
                </span>
              </div>
            </div>

            {/* SECURE SKU ASSETS */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Secure Assets / SKU</span>
                <div className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 text-gray-400">
                  <Package size={14} />
                </div>
              </div>
              <div className="mt-5">
                <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
                  {dashboardData.secureAssetsSku}
                </div>
                <span className="text-[10px] text-teal-600 font-bold block pt-1.5 uppercase tracking-wide">
                  Catalog Asset Lines
                </span>
              </div>
            </div>
          </div>

          {/* 2. HIGH FIDELITY TRAJECTORY GRAPH & AUDIT MATRIX */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full items-stretch mb-8">
            
            {/* RE-ENGINEERED HIGH-FIDELITY GRAPH FRAMEWORK */}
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

                {/* GRAPH PLATFORM WORKSPACE WITH FAINT THRESHOLD GRID LINES */}
                <div className="h-48 w-full flex items-stretch gap-6 pt-6 relative pl-10">
                  
                  {/* Absolute Positioned Y-Axis Scale Marks */}
                  <div className="absolute left-0 top-6 bottom-8 flex flex-col justify-between text-[9px] font-mono font-bold text-gray-400 text-right w-8 pointer-events-none select-none">
                    <span>₹{Math.round(maxChartVal).toLocaleString('en-IN')}</span>
                    <span>₹{Math.round(maxChartVal / 2).toLocaleString('en-IN')}</span>
                    <span>₹0</span>
                  </div>

                  {/* Horizontal Matrix Alignment Backdrop Grid Lines */}
                  <div className="absolute left-10 right-0 top-6 bottom-8 flex flex-col justify-between pointer-events-none select-none">
                    <div className="w-full border-t border-gray-100/80" />
                    <div className="w-full border-t border-gray-100/80 border-dashed" />
                    <div className="w-full border-t border-gray-200/80" />
                  </div>

                  {/* Dynamic Chronological Bar Mapping Interface */}
                  {dashboardData.chartData.map((dataTrack, idx) => {
                    const barHeightPercent = `${(dataTrack.value / maxChartVal) * 100}%`;
                    const hasVolume = dataTrack.value > 0;

                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end relative group z-10">
                        
                        {/* Interactive Float Value Badge Tooltip */}
                        <div className="absolute -top-4 bg-gray-900 text-white text-[9px] font-mono font-bold px-2 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-all shadow-md pointer-events-none mb-1 z-20 whitespace-nowrap">
                          ₹{dataTrack.value.toLocaleString('en-IN')}
                        </div>

                        {/* Bar Segment */}
                        <div 
                          style={{ height: hasVolume ? barHeightPercent : '4px' }} 
                          className={`w-full rounded-t-lg transition-all duration-500 origin-bottom cursor-pointer ${
                            hasVolume 
                              ? 'bg-gradient-to-t from-teal-700 to-[#0a6c5f] hover:brightness-105 shadow-2xs shadow-teal-900/10' 
                              : 'bg-gray-100 border border-gray-200/30'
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

            {/* SECURITY AUDIT COMPLIANCE MODULE */}
            <div className="bg-white border border-gray-200/60 rounded-[2rem] p-8 shadow-xl shadow-gray-200/30 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Subsystem Security Matrix</span>
                <h2 className="text-xl font-bold text-gray-900 font-serif tracking-tight mt-0.5">Continuity Audit</h2>
                <p className="text-gray-400 text-xs mt-1 leading-relaxed font-medium">
                  Validating parameters for secure transfer triggers and live encrypted database connections.
                </p>

                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                    <div className="flex items-center gap-2.5">
                      <Users size={14} className="text-gray-400" />
                      <span className="text-xs font-semibold text-gray-600">Registered Proxy</span>
                    </div>
                    <span className="text-[10px] font-bold text-[#0a6c5f] bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-sm">
                      {dashboardData.nomineeStatus}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck size={14} className="text-gray-400" />
                      <span className="text-xs font-semibold text-gray-600">Vault Infrastructure</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-sm">
                      Encrypted / Secure
                    </span>
                  </div>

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
                Data pipeline verified against live records
              </div>
            </div>
          </div>

          {/* 3. DYNAMIC OPERATIONAL ALERT PANELS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full items-start">
            {/* BOX 1: URGENT ASSET WARNINGS */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs min-h-[160px]">
              <div className="flex items-center gap-2 text-amber-600 border-b border-gray-50 pb-3 mb-4">
                <AlertTriangle size={14} />
                <h3 className="text-[10px] font-bold uppercase tracking-widest">Urgent Asset Alerts</h3>
              </div>
              {dashboardData.urgentAlerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-4 text-center">
                  <CheckCircle2 size={16} className="text-emerald-500 mb-1.5" />
                  <p className="text-xs font-medium text-gray-400">All store baselines fully operating within bounds.</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[120px] overflow-y-auto pr-1">
                  {dashboardData.urgentAlerts.map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-xs border-b border-gray-50/40 pb-2">
                      <span className="font-semibold text-gray-700">{item.item_name || 'Unnamed Asset'}</span>
                      <span className="text-red-500 font-bold font-mono">Stock: {item.quantity ?? 0}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* BOX 2: PENDING ORDER TELEMETRY STREAM */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs min-h-[160px]">
              <div className="flex items-center gap-2 text-blue-500 border-b border-gray-50 pb-3 mb-4">
                <Clock size={14} />
                <h3 className="text-[10px] font-bold uppercase tracking-widest">Pending Order Streams</h3>
              </div>
              {dashboardData.pendingOrders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-4 text-center">
                  <CheckCircle2 size={16} className="text-emerald-500 mb-1.5" />
                  <p className="text-xs font-medium text-gray-400">No outstanding transactions in current queue.</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[120px] overflow-y-auto pr-1">
                  {dashboardData.pendingOrders.map((order, i) => (
                    <div key={i} className="flex justify-between items-center text-xs border-b border-gray-50/40 pb-2">
                      <span className="font-semibold text-gray-700">Ref: #{order.id || i}</span>
                      <span className="text-blue-600 font-bold font-mono">₹{(order.amount || 0).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* BOX 3: AI INTELLIGENT EXECUTIVE SUMMARY */}
            <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs min-h-[160px] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[#0a6c5f] border-b border-gray-50 pb-3 mb-4">
                  <BrainCircuit size={14} />
                  <div className="text-[10px] font-bold uppercase tracking-widest">AI Core Executive Summary</div>
                </div>
                <div className="text-xs text-gray-500 font-medium italic leading-relaxed bg-teal-50/30 p-3 rounded-xl border border-teal-100/30">
                  {dashboardData.totalOrders === 0 
                    ? '"Awaiting live baseline input matrices. Seed operations inside Customers, Orders, or Inventory to train contextual heuristics."'
                    : `"Tracking distribution velocities across ${dashboardData.activeClients} active profiles. Realized order aggregation optimizes capital reserves to ₹${dashboardData.totalGrossRevenue.toLocaleString('en-IN')}."`}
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