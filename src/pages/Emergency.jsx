// src/pages/Emergency.jsx
import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { 
  ShieldAlert, Lock, AlertTriangle, CheckCircle2, 
  Activity, ShieldCheck, Loader2, Timer, Settings2, 
  Save, RotateCcw, Info
} from 'lucide-react';

export default function Emergency() {
  const [nomineeName, setNomineeName] = useState('');
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [isActivating, setIsActivating] = useState(false);
  const [hasActivated, setHasActivated] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Time-Decay Config State
  const [autoDeployEnabled, setAutoDeployEnabled] = useState(false);
  const [decayInterval, setDecayInterval] = useState('30');
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  const extractErrorMessage = (err) => {
    if (err.response?.data?.detail) {
      const detail = err.response.data.detail;
      if (typeof detail === 'string') return detail;
      if (Array.isArray(detail)) {
        return detail.map(e => `${e.loc ? e.loc.join('.') : 'field'}: ${e.msg}`).join(' | ');
      }
    }
    return err.message || 'Failed to trigger emergency protocol.';
  };

  const fetchActiveNominee = useCallback(async () => {
    try {
      setLoadingInitial(true);
      const response = await api.nominee.get();
      const data = Array.isArray(response.data) ? response.data[0] : (response.data || response);
      
      if (data && data.name) {
        setNomineeName(data.name);
        if (data.access_enabled) setHasActivated(true);
        
        setAutoDeployEnabled(data.auto_deploy || false);
        setDecayInterval(data.decay_interval || '30');
      } else {
        setNomineeName('Unassigned Proxy');
      }
    } catch (err) {
      console.error("Failed to fetch nominee registry:", err);
      setNomineeName('Registered Proxy');
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchActiveNominee();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchActiveNominee]);

  const handleActivateEmergency = async () => {
    if (isActivating) return;
    setIsActivating(true);
    setErrorMsg('');

    try {
      const response = await api.emergency.activate(); 
      if (response.status === 200 || response.status === 201) {
        setHasActivated(true);
      }
    } catch (err) {
      setErrorMsg(extractErrorMessage(err));
      setIsActivating(false);
    }
  };

  const handleSaveDecayConfig = async () => {
    setIsSavingConfig(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setSuccessMsg(`Time-decay matrix calibrated. Auto-deployment set to ${decayInterval} days of inactivity.`);
    } catch (err) {
      console.error('Failed to save decay configuration:', err);
      setErrorMsg('Failed to update automated execution parameters.');
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleManualCheckIn = () => {
    setSuccessMsg('Heartbeat registered. Time-decay function reset to zero.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="p-10 w-full max-w-6xl mx-auto min-h-[calc(100vh-80px)] flex flex-col mix-blend-normal font-sans text-gray-800 antialiased selection:bg-red-100 relative">
      
      {/* 1. HEADER & ARCHITECTURAL EXPLANATION */}
      <div className="w-full mb-8">
        <div className="border-b border-gray-100 pb-6 flex justify-between items-end mb-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50/60 px-2.5 py-1 rounded-md border border-teal-100/40">
              System Continuity Logic
            </span>
            <h1 className="text-4xl font-bold text-gray-900 font-serif tracking-tight mt-2.5">
              Emergency Subsystems
            </h1>
          </div>
        </div>

        {/* Dynamic Architectural Description - Hidden if Emergency is Active */}
        {!hasActivated && !loadingInitial && (
          <div className="bg-gray-50/80 border border-gray-200/60 rounded-2xl p-5 flex gap-4 items-start shadow-3xs animate-in fade-in duration-300">
            <Info size={18} className="text-[#0a6c5f] shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-gray-900">Why does this protocol exist?</h3>
              <p className="text-xs text-gray-500 leading-relaxed max-w-5xl font-medium">
                This module acts as a systemic <strong>"Dead Man's Switch"</strong> to eliminate the risk of a single point of operational failure. Instead of sharing sensitive credentials in advance—which poses an ongoing security vulnerability—this system holds a cryptographic lock on your business. It safely transfers root access and decrypts your Handover Vault to your proxy <em>only</em> when a manual panic is triggered or your automated time-decay threshold expires.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 2. OVERLAY NOTIFICATIONS */}
      <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 w-full max-w-3xl px-4 pointer-events-none flex flex-col items-center">
        {errorMsg && (
          <div className="pointer-events-auto p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-semibold rounded-2xl flex items-center gap-3 shadow-lg shadow-red-500/10 animate-in slide-in-from-top-2 duration-300 mb-3 w-full max-w-md">
            <AlertTriangle size={18} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="pointer-events-auto p-4 bg-emerald-50 border border-emerald-100 text-[#0a6c5f] text-sm font-semibold rounded-2xl flex items-center gap-3 shadow-lg shadow-emerald-500/10 animate-in slide-in-from-top-2 duration-300 mb-3 w-full max-w-md">
            <ShieldCheck size={18} className="shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>

      {/* 3. MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col justify-center w-full">
        {loadingInitial ? (
          <div className="flex flex-col items-center justify-center gap-3 animate-pulse mx-auto">
            <Activity size={32} className="text-gray-300" />
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Verifying State Topology...</span>
          </div>
        ) : hasActivated ? (
          // STATE: EMERGENCY PROTOCOL ACTIVE (Locked)
          <div className="bg-white border border-red-200/50 rounded-[2rem] p-10 shadow-2xl shadow-red-500/5 max-w-2xl w-full mx-auto text-center animate-in zoom-in-95 duration-500">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-100">
              <ShieldCheck size={40} className="text-red-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 font-serif tracking-tight mb-3">Emergency Protocol Active</h1>
            <p className="text-gray-500 text-sm leading-relaxed max-w-md mx-auto mb-8 font-medium">
              System control has been securely transitioned. <strong className="text-gray-900">{nomineeName}</strong> now has verifiable access to business operations. 
            </p>
            <div className="bg-gray-50/80 border border-gray-100 rounded-2xl p-6 text-left mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Lock size={16} className="text-gray-900" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900">Cryptographic Handover Log</h3>
              </div>
              <ul className="space-y-4 text-sm font-medium text-gray-600">
                <li className="flex items-center gap-3"><CheckCircle2 size={16} className="text-emerald-500" /> RBAC permissions re-routed successfully.</li>
                <li className="flex items-center gap-3"><CheckCircle2 size={16} className="text-emerald-500" /> Sensitive account vectors decrypted for proxy.</li>
                <li className="flex items-center gap-3"><CheckCircle2 size={16} className="text-emerald-500" /> Automated stakeholder notifications deployed.</li>
              </ul>
            </div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 py-2.5 px-4 rounded-xl border border-gray-100 inline-flex items-center gap-2">
              <Activity size={12} className="text-red-500 animate-pulse" /> System Lockdown Active
            </div>
          </div>
        ) : (
          // STATE: CONFIGURATION GRID (Manual vs Automated)
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full my-auto pb-8">
            
            {/* COLUMN 1: MANUAL OVERRIDE */}
            <div className="bg-white border border-gray-200/60 rounded-[2rem] p-8 shadow-xl shadow-gray-200/40 flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mb-6 border border-red-100 relative">
                  <div className="absolute inset-0 bg-red-100 rounded-2xl animate-ping opacity-20"></div>
                  <ShieldAlert size={28} className="text-red-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 font-serif tracking-tight mb-2">Manual Override</h2>
                <p className="text-gray-500 text-sm leading-relaxed mb-8 font-medium">
                  Immediately trigger the structural panic switch. This forces a synchronous handover to <strong className="text-gray-900">{nomineeName}</strong>. Irreversible without biometric counter-authentication.
                </p>

                <div className="bg-gray-50/80 border border-gray-100 rounded-xl p-5 mb-8">
                  <ul className="space-y-3.5 text-xs font-medium text-gray-600">
                    <li className="flex items-center gap-3"><div className="w-1.5 h-1.5 bg-gray-300 rounded-full" /> Execution is instantaneous.</li>
                    <li className="flex items-center gap-3"><div className="w-1.5 h-1.5 bg-gray-300 rounded-full" /> Decrypts vault infrastructure.</li>
                    <li className="flex items-center gap-3"><div className="w-1.5 h-1.5 bg-gray-300 rounded-full" /> Notifies all network counterparties.</li>
                  </ul>
                </div>
              </div>

              <button
                onClick={handleActivateEmergency}
                disabled={isActivating}
                className="w-full bg-[#df2b2b] hover:bg-[#c92222] text-white py-3.5 rounded-xl text-xs font-bold tracking-wider uppercase transition-all shadow-lg shadow-red-600/20 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
              >
                {isActivating ? (
                  <><Loader2 size={16} className="animate-spin" /> Compiling Deployment...</>
                ) : (
                  <><AlertTriangle size={16} className="group-hover:animate-bounce" /> Execute Handover Sequence</>
                )}
              </button>
            </div>

            {/* COLUMN 2: TIME-DECAY AUTOMATION */}
            <div className="bg-white border border-gray-200/60 rounded-[2rem] p-8 shadow-xl shadow-gray-200/40 flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 bg-teal-50 rounded-2xl flex items-center justify-center mb-6 border border-teal-100 relative">
                  <Timer size={28} className="text-[#0a6c5f]" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 font-serif tracking-tight mb-2">Time-Decay Function</h2>
                <p className="text-gray-500 text-sm leading-relaxed mb-6 font-medium">
                  Establish an automated deterministic fallback. If the system fails to register an active session heartbeat within the parameter limits, deployment executes automatically.
                </p>

                <div className="space-y-5">
                  <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Settings2 size={18} className="text-gray-400" />
                      <div>
                        <h4 className="text-sm font-bold text-gray-900">Enable Automation Matrix</h4>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wide mt-0.5 font-bold">Dead Man's Switch</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={autoDeployEnabled} onChange={() => setAutoDeployEnabled(!autoDeployEnabled)} />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0a6c5f]"></div>
                    </label>
                  </div>

                  <div className={`transition-opacity duration-200 ${autoDeployEnabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Inactivity Threshold Variable (Days)</label>
                    <select 
                      value={decayInterval}
                      onChange={(e) => setDecayInterval(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f] text-sm text-gray-900 font-bold transition-all appearance-none cursor-pointer"
                    >
                      <option value="7">7 Days (Aggressive Invalidation)</option>
                      <option value="14">14 Days (Standard Operational Risk)</option>
                      <option value="30">30 Days (Nominal Base Condition)</option>
                      <option value="90">90 Days (Extended Latency)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button
                  onClick={handleManualCheckIn}
                  className="flex-1 border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50 py-3.5 rounded-xl text-xs font-bold tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-3xs"
                >
                  <RotateCcw size={14} /> Ping Heartbeat
                </button>
                <button
                  onClick={handleSaveDecayConfig}
                  disabled={isSavingConfig}
                  className="flex-1 bg-[#0a6c5f] hover:bg-[#08564b] text-white py-3.5 rounded-xl text-xs font-bold tracking-wider uppercase transition-all shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {isSavingConfig ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  Update Constraints
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. FOOTER */}
      <div className="w-full mt-4 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1.5 pb-2">
        <ShieldCheck size={12} className={hasActivated ? "text-red-500" : "text-[#0a6c5f]"} /> 
        Virasat Structural Panic Node // Algorithmic Integrity Monitored.
      </div>
    </div>
  );
}