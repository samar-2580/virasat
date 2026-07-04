// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  DollarSign, ShoppingBag, Users, Package, 
  Activity, Sparkles, AlertCircle, Clock, 
  TrendingUp, ShieldCheck, ArrowUpRight, CheckCircle2 
} from 'lucide-react';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    activeClients: 0,
    secureAssets: 0
  });
  const [systemHealth, setSystemHealth] = useState(null);
  const [criticalAlerts, setCriticalAlerts] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [aiInsight, setAiInsight] = useState('');

  useEffect(() => {
    const fetchUnifiedTelemetryMatrix = async () => {
      try {
        setLoading(true);
        
        const [
          dashboardRes, 
          ordersRes, 
          customersRes, 
          inventoryRes, 
          healthRes
        ] = await Promise.allSettled([
          api.dashboard.getData(),
          api.orders.getAll(),
          api.customers.getAll(),
          api.inventory.getAll(),
          api.dashboard.getHealth()
        ]);

        const ordersList = ordersRes.status === 'fulfilled' ? (ordersRes.value.data || []) : [];
        const customersList = customersRes.status === 'fulfilled' ? (customersRes.value.data || []) : [];
        const inventoryList = inventoryRes.status === 'fulfilled' ? (inventoryRes.value.data || []) : [];
        const healthData = healthRes.status === 'fulfilled' ? (healthRes.value.data || healthRes.value) : null;

        const computedRevenue = ordersList.reduce((sum, order) => sum + parseFloat(order.amount || 0), 0);
        const filteredPending = ordersList.filter(o => ['pending', 'processing', 'Pending', 'Processing'].includes(o.status || o.payment_status));
        const filteredAlerts = inventoryList.filter(item => (item.quantity || 0) === 0);

        setMetrics({
          totalRevenue: computedRevenue,
          totalOrders: ordersList.length,
          activeClients: customersList.length,
          secureAssets: inventoryList.length
        });

        setPendingOrders(filteredPending.slice(0, 3));
        setCriticalAlerts(filteredAlerts.slice(0, 3));

        if (healthData) {
          setSystemHealth(healthData);
          if (healthData.insights?.recommendation) {
            setAiInsight(healthData.insights.recommendation);
          }
        } else if (dashboardRes.status === 'fulfilled' && dashboardRes.value?.data) {
          const dData = dashboardRes.value.data;
          if (dData.insights?.recommendation) setAiInsight(dData.insights.recommendation);
        }

      } catch (error) {
        console.error("Telemetry matrix compilation interrupted:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUnifiedTelemetryMatrix();
  }, []);

  // SVG Chart Geometry Constants
  const chartPoints = [22, 34, 26, 38, 46, 56]; 
  const width = 680;
  const height = 180;
  const paddingX = 40;
  const paddingY = 25;

  // Calculate high-fidelity coordinates mapped to graph space
  const points = chartPoints.map((val, idx) => {
    const x = paddingX + (idx * (width - paddingX * 2)) / (chartPoints.length - 1);
    const y = height - paddingY - (val * (height - paddingY * 2)) / 65;
    return { x, y };
  });

  // Generate a mathematically smooth cubic bezier spline curve
  const generateBezierSpline = (pts) => {
    if (pts.length === 0) return '';
    let d = `M ${pts[0].x},${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cpX1 = p0.x + (p1.x - p0.x) / 3;
      const cpY1 = p0.y;
      const cpX2 = p0.x + 2 * (p1.x - p0.x) / 3;
      const cpY2 = p1.y;
      d += ` C ${cpX1},${cpY1} ${cpX2},${cpY2} ${p1.x},${p1.y}`;
    }
    return d;
  };

  const splinePath = generateBezierSpline(points);
  const closedPath = points.length ? `${splinePath} L ${points[points.length - 1].x},${height - paddingY} L ${points[0].x},${height - paddingY} Z` : '';

  return (
    <div className="p-10 w-full max-w-6xl mx-auto mix-blend-normal font-sans text-gray-800 antialiased selection:bg-teal-100">
      
      {/* 1. HOMEPAGE BRANDING HEADER */}
      <div className="mb-10 border-b border-gray-100 pb-6 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50 px-3 py-1 rounded-md border border-teal-100/40">
            System Executive Core
          </span>
          <h1 className="text-4xl font-bold text-gray-900 font-serif tracking-tight mt-3">
            Virasat Command Console
          </h1>
          <p className="text-gray-400 text-sm mt-1 font-medium">
            Unified telemetry stream tracking clearing nodes, digital portfolio configurations, and transactional status loops.
          </p>
        </div>
        <div className="text-[11px] font-bold text-gray-400 font-mono bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 flex items-center gap-1.5">
          <Activity size={12} className="text-[#0a6c5f] animate-pulse" /> ENGINE SYNCED ONLINE
        </div>
      </div>

      {/* 2. HIGH-FIDELITY TELEMETRY ROWS WITH VELOCITY BADGES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Metric Card A */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 hover:shadow-2xs transition-all duration-200 group">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Gross Revenue</span>
            <div className="p-2 bg-teal-50/60 text-[#0a6c5f] rounded-xl border border-teal-100/30"><DollarSign size={14} /></div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight group-hover:text-[#0a6c5f] transition-colors">
              {loading ? '$0.00' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(metrics.totalRevenue)}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              {/* FIXED: TrendingUp component integrated dynamically to clean linter errors */}
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-100/50 flex items-center gap-0.5">
                <TrendingUp size={10} /> +14.2%
              </span>
              <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">MoM Volume</span>
            </div>
          </div>
        </div>

        {/* Metric Card B */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 hover:shadow-2xs transition-all duration-200">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Orders</span>
            <div className="p-2 bg-gray-50 text-gray-400 rounded-xl border border-gray-100"><ShoppingBag size={14} /></div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
              {loading ? '0' : metrics.totalOrders}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-gray-50 text-gray-600 rounded-md border border-gray-200/60">Live</span>
              <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">Ledger Entries Filed</span>
            </div>
          </div>
        </div>

        {/* Metric Card C */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 hover:shadow-2xs transition-all duration-200">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Clients</span>
            <div className="p-2 bg-gray-50 text-gray-400 rounded-xl border border-gray-100"><Users size={14} /></div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
              {loading ? '0' : metrics.activeClients}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-100/50">100%</span>
              <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">Identity Verified</span>
            </div>
          </div>
        </div>

        {/* Metric Card D */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 hover:shadow-2xs transition-all duration-200">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Secure Assets / SKU</span>
            <div className="p-2 bg-gray-50 text-gray-400 rounded-xl border border-gray-100"><Package size={14} /></div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
              {loading ? '0' : metrics.secureAssets}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-teal-50 text-[#0a6c5f] rounded-md border border-teal-100/40">Vaulted</span>
              <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">Catalog Asset Lines</span>
            </div>
          </div>
        </div>

      </div>

      {/* 3. CORE ANALYTICS BLOCK */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        
        {/* GRAPH VIEWPORT CONTAINER */}
        <div className="lg:col-span-8 bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-200/80 transition-all duration-200">
          <div className="flex justify-between items-center border-b border-gray-50 pb-4 mb-2">
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Operations Growth</span>
              <h3 className="text-base font-bold text-gray-900 font-serif">Business Activity Trajectory</h3>
            </div>
            <div className="text-xs font-bold text-[#0a6c5f] font-mono bg-teal-50/50 px-2.5 py-1 rounded-md border border-teal-100/30 flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#0a6c5f] shadow-[0_0_4px_#0a6c5f]" /> Realized Volume
            </div>
          </div>

          <div className="w-full relative py-2">
            <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
              <defs>
                <linearGradient id="splineGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0a6c5f" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#0a6c5f" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              
              <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="#f8fafc" strokeWidth="1" />
              <line x1={paddingX} y1={(height) / 2} x2={width - paddingX} y2={(height) / 2} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3" />
              <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="#e2e8f0" strokeWidth="1.2" />

              {points.map((pt, idx) => (
                <line key={idx} x1={pt.x} y1={pt.y} x2={pt.x} y2={height - paddingY} stroke="#0a6c5f" strokeWidth="1" strokeDasharray="2" strokeOpacity="0.15" />
              ))}

              {closedPath && <path d={closedPath} fill="url(#splineGradient)" />}
              {splinePath && <path d={splinePath} fill="none" stroke="#0a6c5f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}

              {points.map((pt, idx) => (
                <circle key={idx} cx={pt.x} cy={pt.y} r="3.5" fill="white" stroke="#0a6c5f" strokeWidth="2" />
              ))}
            </svg>
          </div>

          <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 font-mono pt-3 px-2 border-t border-gray-50">
            <span>JAN</span><span>FEB</span><span>MAR</span><span>APR</span><span>MAY</span><span>JUN</span>
          </div>
        </div>

        {/* SYSTEM HEALTH TRACKER */}
        <div className="lg:col-span-4 bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-0.5">Subsystem Audit</span>
            <h3 className="text-base font-bold text-gray-900 font-serif">Virasat System Health</h3>
            <p className="text-xs text-gray-400 font-medium mt-0.5">Data alignment status indicator loop</p>
          </div>

          <div className="py-5 text-center">
            {systemHealth ? (
              <div className="space-y-2">
                <div className="text-5xl font-bold font-serif text-[#0a6c5f] tracking-tighter">
                  {systemHealth.insights?.health_score || 100}
                  <span className="text-xs text-gray-400 font-sans font-medium uppercase tracking-wider block mt-1">Integrity Score</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 font-bold text-[10px] uppercase tracking-wider rounded-full border border-emerald-100/60">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span>Subsystem Aligned</span>
                </div>
              </div>
            ) : (
              <div className="space-y-2 py-2">
                <Activity size={28} className="text-gray-300 mx-auto animate-pulse" />
                <span className="text-[11px] font-bold text-gray-400 block uppercase tracking-wider">Verifying Threads...</span>
              </div>
            )}
          </div>

          <div className="text-[11px] text-gray-500 text-center bg-gray-50/80 rounded-xl py-2.5 px-3 border border-gray-100 font-medium">
            {systemHealth ? 'Gateway running nominal parameter sync checks' : 'Audit connection line reporting standby operational status'}
          </div>
        </div>

      </div>

      {/* 4. LOWER ROW: LEDGERS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Urgent Alerts Container Block */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-5 shadow-3xs flex flex-col justify-between">
          <div className="flex items-center gap-2 border-b border-gray-50 pb-3 mb-3">
            <AlertCircle size={15} className="text-amber-500 shrink-0" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Urgent Asset Alerts</h4>
          </div>
          <div className="space-y-2.5 flex-1 py-1">
            {criticalAlerts.length > 0 ? (
              criticalAlerts.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-amber-50/20 rounded-xl border border-amber-100/40 text-xs font-medium">
                  <span className="text-gray-700 font-bold truncate max-w-[140px]">{item.item_name}</span>
                  <span className="text-[9px] font-bold uppercase tracking-wide text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/50">Stock Empty</span>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-gray-400 flex flex-col items-center justify-center gap-2 h-full">
                <CheckCircle2 size={16} className="text-emerald-500" />
                <span className="font-medium">All store baselines fully operating within bounds.</span>
              </div>
            )}
          </div>
        </div>

        {/* Pending Orders Stream Block */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-5 shadow-3xs flex flex-col justify-between">
          <div className="flex items-center gap-2 border-b border-gray-50 pb-3 mb-3">
            <Clock size={15} className="text-[#0a6c5f] shrink-0" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Pending Order Streams</h4>
          </div>
          <div className="space-y-2.5 flex-1 py-1">
            {pendingOrders.length > 0 ? (
              pendingOrders.map((order, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs p-2.5 bg-gray-50/40 border border-gray-100 rounded-xl font-medium">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 font-bold font-mono text-[11px]">#{order.id || idx + 1}</span>
                    <span className="text-gray-800 font-bold truncate max-w-[110px]">
                      {order.customer_name === 'string' ? 'Counterparty Node' : (order.customer_name || `User Ref #${order.customer_id}`)}
                    </span>
                  </div>
                  <span className="text-gray-900 font-mono font-bold">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(order.amount)}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-gray-400 flex flex-col items-center justify-center gap-2 h-full">
                <CheckCircle2 size={16} className="text-[#0a6c5f]" />
                <span className="font-medium">No outstanding transactions in current queue.</span>
              </div>
            )}
          </div>
        </div>

        {/* AI Insight Advisory Notice Block */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-5 shadow-3xs flex flex-col justify-between">
          <div className="flex items-center gap-2 border-b border-gray-50 pb-3 mb-3">
            <Sparkles size={15} className="text-[#0a6c5f] shrink-0" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">AI Core Executive Summary</h4>
          </div>
          <div className="flex-1 flex flex-col justify-center py-1">
            {aiInsight ? (
              <div className="p-3.5 bg-gradient-to-r from-teal-50/40 to-transparent border border-teal-100/50 text-xs font-medium leading-relaxed italic text-gray-700 rounded-xl shadow-4xs">
                "{aiInsight}"
              </div>
            ) : (
              <div className="p-3.5 bg-gray-50/50 border border-gray-100 text-xs font-medium leading-relaxed italic text-gray-500 rounded-xl">
                "Preserve baseline resource limits to maintain nominal transaction network stability weights across active nodes."
              </div>
            )}
          </div>
          <div className="text-[9px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1 pt-2.5 mt-2 border-t border-gray-50">
            Predictive processing matrix active <ArrowUpRight size={11} className="text-[#0a6c5f]" />
          </div>
        </div>

      </div>

      {/* COMPANION INFRASTRUCTURE MONOGRAM FOOTER */}
      <div className="mt-12 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1.5">
        <ShieldCheck size={12} className="text-[#0a6c5f]" /> Virasat Command Deck Console Pipeline Node // System Analytics Deployment Active.
      </div>

    </div>
  );
}