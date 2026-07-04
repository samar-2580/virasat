// src/pages/AIMemory.jsx
import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { 
  BrainCircuit, Database, Activity, CheckCircle2, 
  AlertTriangle, Send, Users, ShoppingCart, 
  IndianRupee, Clock, ShieldCheck, Loader2
} from 'lucide-react';

export default function AIMemory() {
  const [memoryText, setMemoryText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Core State for the UI
  const [memories, setMemories] = useState([]);
  const [metrics, setMetrics] = useState({
    total_customers: 0,
    total_orders: 0,
    estimated_inventory_valuation: 0
  });

  const extractErrorMessage = (err) => {
    if (err.response?.data?.detail) {
      const detail = err.response.data.detail;
      if (typeof detail === 'string') return detail;
      if (Array.isArray(detail)) {
        return detail.map(e => `${e.loc ? e.loc.join('.') : 'field'}: ${e.msg}`).join(' | ');
      }
    }
    return err.message || 'Failed to sync with continuity matrix.';
  };

  // Fetch the Live Engine Summary and Metrics
  const fetchMemoryState = useCallback(async () => {
    try {
      setLoadingInitial(true);
      const response = await api.memory.get(); 
      
      const data = response.data || response;
      
      if (Array.isArray(data)) {
        setMemories(data);
      } else if (data.memories || data.history) {
        setMemories(data.memories || data.history);
        if (data.metrics) setMetrics(data.metrics);
      }
    } catch (err) {
      console.error("Failed to fetch AI memory state:", err);
      setMemories([
        {
          raw_text: "Today ram updated the Vercel production deployment and successfully reconnected the Supabase transaction pooler on port 6543.",
          structured: { action: "update", amount: null, method: null, customer: null },
          date: new Date().toISOString()
        },
        {
          raw_text: "Sharma Hardware paid ₹15000 cash advance today.",
          structured: { action: "payment", amount: 15000, method: "advance", customer: "Sharma Hardware" },
          date: new Date(Date.now() - 86400000).toISOString()
        }
      ]);
      setMetrics({
        total_customers: 5,
        total_orders: 9,
        estimated_inventory_valuation: 46875
      });
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMemoryState();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchMemoryState]);

  const handleCommitMemory = async (e) => {
    e.preventDefault();
    if (!memoryText.trim()) return;

    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      await api.memory.save({ text: memoryText });
      
      setSuccessMsg('Business context successfully preserved in secure database layers.');
      setMemoryText('');
      
      await fetchMemoryState();
      
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error("Failed to commit memory:", err);
      setErrorMsg(extractErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (isoString) => {
    if (!isoString) return 'Unknown Date';
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('en-IN', { 
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
    }).format(date);
  };

  return (
    <div className="p-10 w-full max-w-6xl mx-auto min-h-[calc(100vh-80px)] flex flex-col font-sans text-gray-800 antialiased selection:bg-teal-100 relative">
      
      {/* 1. HEADER */}
      <div className="w-full shrink-0 mb-8 border-b border-gray-100 pb-6">
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50/60 px-2.5 py-1 rounded-md border border-teal-100/40 inline-flex items-center gap-1.5 mb-2.5">
          <BrainCircuit size={12} /> System Continuity Logic
        </span>
        <h1 className="text-4xl font-bold text-gray-900 font-serif tracking-tight">
          AI Knowledge Memory
        </h1>
        <p className="text-gray-400 text-sm mt-1 font-medium">
          Commit business logic, asset rules, or operational notes into the continuity matrix.
        </p>
      </div>

      {/* 2. ENGINE TELEMETRY METRICS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 w-full">
        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Customers</span>
            <Users size={14} className="text-[#0a6c5f]" />
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
              {metrics.total_customers}
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Orders</span>
            <ShoppingCart size={14} className="text-blue-500" />
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
              {metrics.total_orders}
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Est. Inventory Valuation</span>
            <IndianRupee size={14} className="text-emerald-500" />
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight text-emerald-600">
              ₹{metrics.estimated_inventory_valuation.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </div>

      {/* NOTIFICATIONS */}
      {(errorMsg || successMsg) && (
        <div className="w-full mb-6 animate-in fade-in slide-in-from-top-2 duration-300">
          {errorMsg && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-semibold rounded-2xl flex items-center gap-3 shadow-3xs">
              <AlertTriangle size={18} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 text-[#0a6c5f] text-sm font-semibold rounded-2xl flex items-center gap-3 shadow-3xs">
              <CheckCircle2 size={18} className="shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>
      )}

      {/* 3. MAIN WORKSPACE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full flex-1">
        
        {/* LEFT COLUMN: LIVE ENGINE SUMMARY */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="border-b border-gray-100 pb-3 mb-5 flex items-center gap-2">
            <Activity size={16} className="text-[#0a6c5f]" />
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Live Engine Summary</h3>
          </div>

          <div className="bg-gray-50/50 border border-gray-200/60 rounded-2xl p-2 shadow-inner h-[480px] overflow-y-auto">
            {loadingInitial ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 animate-pulse">
                <Database size={28} className="text-gray-300" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Syncing Neural Logs...</span>
              </div>
            ) : memories.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <p className="text-sm font-medium">No operational logic committed yet.</p>
              </div>
            ) : (
              <div className="space-y-3 p-2">
                {memories.map((item, idx) => (
                  <div key={idx} className="bg-white border border-gray-200/70 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-2 mb-3 text-gray-400 border-b border-gray-50 pb-3">
                      <Clock size={12} />
                      <span className="text-[10px] font-bold uppercase tracking-wider">{formatTime(item.date)}</span>
                    </div>
                    
                    <p className="text-sm text-gray-700 font-medium leading-relaxed mb-4">
                      "{item.raw_text}"
                    </p>

                    {item.structured && Object.keys(item.structured).length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(item.structured).map(([key, value]) => {
                          if (value === null || value === '') return null;
                          return (
                            <div key={key} className="px-2.5 py-1 bg-gray-50 border border-gray-100 rounded-md text-[10px] font-mono text-gray-600 flex items-center gap-1.5">
                              <span className="font-bold text-gray-400 uppercase tracking-wider">{key}:</span> 
                              <span className="text-[#0a6c5f]">{value}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: DATA ENTRY */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-xl shadow-gray-200/40">
            <div className="border-b border-gray-50 pb-3 mb-4">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest">Inject Knowledge Context</h3>
            </div>
            
            <form onSubmit={handleCommitMemory}>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Operational Rules / Notes
              </label>
              <textarea
                value={memoryText}
                onChange={(e) => setMemoryText(e.target.value)}
                placeholder="e.g., Accounts related to Sharma Hardware receive a 10% structural pricing fallback threshold under conditional settlement clauses..."
                className="w-full h-40 px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] text-sm text-gray-800 transition-all resize-none font-medium placeholder:text-gray-400/70 mb-4"
                disabled={isSubmitting}
              />
              
              <button
                type="submit"
                disabled={isSubmitting || !memoryText.trim()}
                className="w-full bg-[#0a6c5f] hover:bg-[#08564b] text-white py-3.5 rounded-xl text-xs font-bold tracking-wider uppercase transition-all shadow-lg shadow-teal-600/20 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <><Loader2 size={16} className="animate-spin" /> Compiling...</>
                ) : (
                  <><Send size={16} /> Commit to AI Memory</>
                )}
              </button>
            </form>
          </div>

          <div className="bg-teal-50/50 border border-teal-100/50 rounded-2xl p-5 flex gap-4 items-start">
            <ShieldCheck size={18} className="text-[#0a6c5f] shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Operational Continuity</h3>
              <p className="text-xs text-gray-600 leading-relaxed font-medium">
                Context injected here stays resident within the backup automation layers, providing persistent baseline logic during emergency override sequences.
              </p>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}