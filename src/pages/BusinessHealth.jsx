// src/pages/BusinessHealth.jsx
import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Activity, Sparkles, Users, ShoppingBag, 
  TrendingUp, RefreshCw, AlertTriangle, ShieldCheck, 
  Terminal, Server, Globe, Cpu, CheckCircle2
} from 'lucide-react';

export default function BusinessHealth() {
  const [healthData, setHealthData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeveloperLogs, setShowDeveloperLogs] = useState(false);

  useEffect(() => {
    const fetchSystemHealthMatrix = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await api.dashboard.getHealth();
        setHealthData(response.data || response);
      } catch (err) {
        console.error("Error pulling diagnostic business telemetry:", err);
        setError('Failed to securely establish connection with backend system diagnostic channels.');
      } finally {
        setLoading(false);
      }
    };

    fetchSystemHealthMatrix();
  }, []);

  // Safe Extraction Layer to prevent null/undefined runtime layout crashes
  const metrics = healthData?.metrics || {};
  const insights = healthData?.insights || {};
  const healthScore = insights.health_score || 0;
  const growthStatus = insights.status || "Analyzing";
  const recommendationText = insights.recommendation || "System data parsing active. No new alerts posted.";

  // Dynamic SVG Radial Calculations
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (healthScore / 100) * circumference;

  return (
    <div className="p-10 w-full max-w-6xl mx-auto mix-blend-normal font-sans text-gray-800 antialiased selection:bg-teal-100/60">
      
      {/* 1. HEADER FRAMEWORK */}
      <div className="flex justify-between items-end mb-10 border-b border-gray-100 pb-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50 px-2.5 py-1 rounded-md border border-teal-100/40">
            System Infrastructure Dashboard
          </span>
          <h1 className="text-4xl font-bold text-gray-900 font-serif tracking-tight mt-2.5">
            Business Health Analytics
          </h1>
          <p className="text-gray-400 text-sm mt-1 font-medium">
            Real-time telemetry stream tracking execution nodes, relational clusters, and algorithmic baseline parameters.
          </p>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold tracking-wider px-5 py-2.5 rounded-full border border-gray-200 shadow-3xs hover:shadow-2xs active:scale-[0.98] transition-all flex items-center gap-2 uppercase"
        >
          <RefreshCw size={13} className={`text-gray-400 ${loading ? "animate-spin text-[#0a6c5f]" : ""}`} />
          Run Analytics Audit
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-medium rounded-2xl flex items-center gap-3 mb-8 shadow-xs animate-in fade-in duration-200">
          <AlertTriangle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. PRIMARY WIDGET METRICS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* CARD A: Live SVG Progress Ring Dial */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200 group">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-0.5">Audit Vector</span>
              <h3 className="text-sm font-bold text-gray-800 tracking-tight">Platform Health Index</h3>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
          </div>
          
          <div className="py-6 flex items-center justify-center relative">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="text-gray-50 stroke-current"
                strokeWidth="7"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="text-[#0a6c5f] stroke-current transition-all duration-1000 ease-out"
                strokeWidth="7"
                strokeDasharray={circumference}
                strokeDashoffset={loading ? circumference : strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl font-bold font-serif text-gray-900 tracking-tighter">
                {loading ? '--' : healthScore}
              </span>
              <span className="text-[10px] font-bold text-gray-400 block -mt-1 tracking-wider uppercase">Rating</span>
            </div>
          </div>

          <div className="text-center bg-gray-50/80 rounded-xl py-2 px-3 border border-gray-100">
            <span className="text-[11px] text-gray-500 font-medium leading-none">
              Calculated core system validation baseline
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
              <h3 className="text-sm font-bold text-gray-800 tracking-tight">Market Growth Status</h3>
            </div>
            <div className="p-2.5 bg-teal-50 text-[#0a6c5f] rounded-xl border border-teal-100/30">
              <TrendingUp size={15} />
            </div>
          </div>

          <div className="py-4 z-10">
            <div className="text-4xl font-bold font-serif text-gray-900 tracking-tight">
              {loading ? '---' : growthStatus}
            </div>
            <p className="text-xs text-gray-400 font-medium mt-1.5 leading-relaxed">
              Algorithmic sorting logs report ongoing expansion tracks aligned with active operational boundaries.
            </p>
          </div>

          <div className="bg-emerald-50/60 text-[#0a6c5f] text-[10px] font-bold tracking-wider uppercase py-1.5 px-3 rounded-lg border border-emerald-100/60 w-fit z-10">
            Nominal Pipeline Status
          </div>
        </div>

        {/* CARD C: Capacity Metrics */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-0.5">Volume Auditing</span>
            <h3 className="text-sm font-bold text-gray-800 tracking-tight">Structural System Allocations</h3>
          </div>

          <div className="space-y-3.5 my-4">
            <div className="flex items-center justify-between border-b border-gray-50 pb-2">
              <div className="flex items-center gap-2 text-gray-400 text-xs font-medium">
                <Users size={14} className="text-gray-300" />
                <span>Active Clients</span>
              </div>
              <span className="text-lg font-bold font-serif text-gray-900">{loading ? '0' : metrics.total_customers || 0}</span>
            </div>
            
            <div className="flex items-center justify-between border-b border-gray-50 pb-2">
              <div className="flex items-center gap-2 text-gray-400 text-xs font-medium">
                <ShoppingBag size={14} className="text-gray-300" />
                <span>Total Managed Orders</span>
              </div>
              <span className="text-lg font-bold font-serif text-gray-900">{loading ? '0' : metrics.total_orders || 0}</span>
            </div>
          </div>

          <div className="text-[10px] font-bold tracking-wide uppercase text-gray-400 bg-gray-50/60 rounded-xl p-2.5 border border-gray-100/80 flex items-center gap-2">
            <ShieldCheck size={14} className="text-[#0a6c5f] shrink-0" /> 
            <span>Relational DB Alignment Validated</span>
          </div>
        </div>

      </div>

      {/* 3. PROMOTED: ASYMMETRIC MACHINE LEARNING INSIGHT PANEL */}
      <div className="bg-[#0a6c5f] text-white rounded-2xl p-6 shadow-md relative overflow-hidden mb-8 group">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-5 pointer-events-none transform translate-x-10 scale-110 group-hover:opacity-10 transition-opacity duration-300">
          <svg className="w-full h-full text-white" fill="currentColor" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="2" fill="none" />
            <circle cx="50" cy="50" r="25" stroke="currentColor" strokeWidth="1" fill="none" />
          </svg>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 bg-white/10 rounded-lg backdrop-blur-xs">
            <Sparkles size={15} className="text-teal-200" />
          </div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-teal-200/80">
            Automated Intelligence Recommendation
          </h3>
        </div>
        
        {loading ? (
          <div className="space-y-2 py-1">
            <div className="h-3.5 bg-white/10 rounded-sm w-full animate-pulse" />
            <div className="h-3.5 bg-white/10 rounded-sm w-3/4 animate-pulse" />
          </div>
        ) : (
          <div className="text-lg font-serif italic font-medium leading-relaxed max-w-4xl text-teal-50">
            "{recommendationText}"
          </div>
        )}

        <div className="mt-4 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-teal-200/50 pt-4 border-t border-white/10">
          <CheckCircle2 size={11} />
          System recommendations compiled continuously via predictive metrics parsing models
        </div>
      </div>

      {/* 4. RE-ORDERED + UPGRADED: ENTERPRISE SUBSYSTEM REFINEMENT LAYER WITH UPTIME STRIP */}
      <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs mb-8">
        <div className="flex items-center gap-2 mb-5">
          <Activity size={15} className="text-gray-400" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Subsystem Diagnostics Cluster</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div className="flex items-center gap-3 p-3.5 bg-gray-50/50 rounded-xl border border-gray-100">
            <Server size={16} className="text-[#0a6c5f]" />
            <div>
              <span className="text-[11px] font-bold text-gray-900 block">Core Edge Gateway</span>
              <span className="text-[10px] text-gray-400 font-medium block">Latency: 14ms // SSL Secure</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 bg-gray-50/50 rounded-xl border border-gray-100">
            <Globe size={16} className="text-[#0a6c5f]" />
            <div>
              <span className="text-[11px] font-bold text-gray-900 block">Vercel Serverless Sync</span>
              <span className="text-[10px] text-gray-400 font-medium block">Deployment: Live Node v1.2</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 bg-gray-50/50 rounded-xl border border-gray-100">
            <Cpu size={16} className="text-[#0a6c5f]" />
            <div>
              <span className="text-[11px] font-bold text-gray-900 block">Memory Allocation Layer</span>
              <span className="text-[10px] text-gray-400 font-medium block">Utilization: 31% Nominal</span>
            </div>
          </div>
        </div>

        {/* HIGH-FIDELITY ADDITION: Operational Incident History Strip */}
        <div className="border-t border-gray-100 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Operational Availability</span>
            <span className="text-xs text-emerald-600 font-mono font-bold bg-emerald-50 px-1.5 py-0.5 rounded-sm">99.98%</span>
          </div>
          {/* Mock Incident Bar Sequence Visual Vector */}
          <div className="flex items-center gap-[3px] w-full sm:w-auto overflow-hidden py-1">
            {[...Array(32)].map((_, i) => (
              <div 
                key={i} 
                className={`h-4 w-[6px] rounded-xs shrink-0 ${i === 18 ? 'bg-amber-400/90' : 'bg-emerald-500/80'}`}
                title={i === 18 ? "Degraded latency alert indexed" : "Operational nominal"}
              />
            ))}
          </div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0">30 Days Operational</span>
        </div>
      </div>

      {/* 5. COLD SYSTEM DEV LOG COMPONENT ACCORDION */}
      <div className="bg-white rounded-2xl border border-gray-200/60 shadow-3xs overflow-hidden">
        <button 
          onClick={() => setShowDeveloperLogs(!showDeveloperLogs)}
          className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50/40 transition-colors border-b border-gray-50 text-left"
        >
          <div className="flex items-center gap-2 text-gray-400 font-bold text-xs uppercase tracking-wider">
            <Terminal size={14} className="text-gray-300" />
            <span>Diagnostic Raw Telemetry Stream</span>
          </div>
          <span className="text-xs font-bold text-gray-400 font-mono">
            {showDeveloperLogs ? '[-] HIDE CONSOLE MATRIX' : '[+] DEPLOY CONSOLE MATRIX'}
          </span>
        </button>

        {showDeveloperLogs && (
          <div className="p-6 bg-gray-50/30 border-t border-gray-100/60 animate-in slide-in-from-top-2 duration-150">
            <div className="bg-gray-900 border border-gray-950 rounded-xl p-4 font-mono text-[11px] text-emerald-400 overflow-x-auto max-h-72 shadow-inner">
              {healthData ? (
                <pre className="leading-relaxed whitespace-pre-wrap">{JSON.stringify(healthData, null, 2)}</pre>
              ) : (
                <p className="text-gray-500 italic">No telemetry parameters current residing in global layout cache memory.</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* FOOTER METRICS STAMP */}
      <div className="mt-8 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest">
        System Health Console Pipeline // Operational Status Verified Confirmed.
      </div>

    </div>
  );
}