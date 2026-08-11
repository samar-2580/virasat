// src/pages/Emergency.jsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { 
  ShieldAlert, Lock, Unlock, Key, Mail, Building2, 
  FileText, Users, ShoppingBag, Package, CheckCircle2, 
  AlertTriangle, RefreshCw, ArrowRight, ShieldCheck, LogOut,
  Printer, X, Eye, EyeOff, Search, ChevronRight, Shield, ArrowLeft, User,
  Phone, Calendar
} from 'lucide-react';

const BaseNumber = (val) => {
  if (val === null || val === undefined) return 0;
  const num = Number(val);
  return isNaN(num) ? 0 : num;
};

export default function Emergency() {
  // Lifecycle & Safeguard Guard
  const isMountedRef = useRef(true);
  const inactivityTimerRef = useRef(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    };
  }, []);

  // Authentication & Form State
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState('');
  const [enteredEmail, setEnteredEmail] = useState('');
  const [enteredPin, setEnteredPin] = useState('');
  const [authError, setAuthError] = useState('');
  const [isActivating, setIsActivating] = useState(false);
  const [showPin, setShowPin] = useState(false);

  // Decrypted Server Payload
  const [ownerName, setOwnerName] = useState('');
  const [vaultConfig, setVaultConfig] = useState({
    sopNotes: '',
    bankAccountRef: '',
    emergencyContact: ''
  });

  // Operational Snapshot Records
  const [rawCustomers, setRawCustomers] = useState([]);
  const [rawOrders, setRawOrders] = useState([]);
  const [rawInventory, setRawInventory] = useState([]);

  // Active Interactive Drawer Modal
  const [activeDrawer, setActiveDrawer] = useState(null);
  const [searchFilter, setSearchFilter] = useState('');

  const handleRelockVault = useCallback(() => {
    if (!isMountedRef.current) return;
    setIsUnlocked(false);
    setEnteredPin('');
    setEnteredEmail('');
    setOwnerEmail('');
    setAuthError('');
    setActiveDrawer(null);
  }, []);

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    if (isUnlocked) {
      inactivityTimerRef.current = setTimeout(() => {
        handleRelockVault();
      }, 15 * 60 * 1000);
    }
  }, [isUnlocked, handleRelockVault]);

  useEffect(() => {
    window.addEventListener('mousemove', resetInactivityTimer);
    window.addEventListener('keydown', resetInactivityTimer);
    resetInactivityTimer();
    return () => {
      window.removeEventListener('mousemove', resetInactivityTimer);
      window.removeEventListener('keydown', resetInactivityTimer);
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    };
  }, [resetInactivityTimer]);

  // Authenticate & Unlock via Backend Endpoint
  const handleUnlockVault = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsActivating(true);

    try {
      const response = await api.emergency.verify({
        owner_email: ownerEmail.toLowerCase().trim(),
        nominee_email: enteredEmail.toLowerCase().trim(),
        pin: enteredPin.trim()
      });

      if (!isMountedRef.current) return;

      const data = response.data;

      if (data.status !== 'unlocked' && data.status !== 'success' && !data.success && !data.vault_config && !data.vaultConfig) {
        console.error("Unexpected Backend Payload:", data);
        throw new Error("Vault decryption rejected by server.");
      }

      setOwnerName(data.owner_info?.name || data.owner_name || data.ownerName || ownerEmail);

      const vConfig = data.vault_config || data.vaultConfig || {};
      setVaultConfig({
        sopNotes: vConfig.sopNotes || vConfig.sop_notes || vConfig.sop_directives || '',
        bankAccountRef: vConfig.bankAccountRef || vConfig.bank_account_ref || vConfig.bank_references || '',
        emergencyContact: vConfig.emergencyContact || vConfig.emergency_contact || vConfig.emergency_contacts || ''
      });

      const snapshot = data.business_snapshot || data.snapshot || {};
      
      setRawCustomers(Array.isArray(snapshot.customers) ? snapshot.customers : Array.isArray(data.customers) ? data.customers : []);
      setRawOrders(Array.isArray(snapshot.orders) ? snapshot.orders : Array.isArray(data.orders) ? data.orders : []);
      setRawInventory(Array.isArray(snapshot.inventory) ? snapshot.inventory : Array.isArray(data.inventory) ? data.inventory : []);

      setIsUnlocked(true);
    } catch (err) {
      console.error("Emergency Access Verification Error:", err);
      if (isMountedRef.current) {
        setIsUnlocked(false);

        let detail = err.response?.data?.detail || err.message;
        if (typeof detail !== 'string') {
          detail = 'Authentication failed. Please verify owner email, nominee email, and security PIN.';
        }
        
        detail = detail.replace(/handshake failed:?/gi, '').replace(/500 internal server error/gi, 'Server processing error').trim();
        setAuthError(detail || 'Authentication failed. Invalid credentials.');
      }
    } finally {
      if (isMountedRef.current) {
        setIsActivating(false);
      }
    }
  };

  const getOrderCustomerName = (order) => {
    if (!order) return 'Customer Profile';
    
    const directName = order.customer_name || order.customerName || order.client_name || order.clientName || order.customer?.name;
    if (directName && typeof directName === 'string' && directName.trim() && directName.trim().toLowerCase() !== 'client') {
      return directName.trim();
    }

    const targetId = order.customer_id || order.customerId;
    if (targetId && Array.isArray(rawCustomers) && rawCustomers.length > 0) {
      const matchedCustomer = rawCustomers.find(c => String(c.id) === String(targetId));
      if (matchedCustomer && matchedCustomer.name && matchedCustomer.name.trim()) {
        return matchedCustomer.name.trim();
      }
    }

    if (order.customer_email || order.email) {
      return order.customer_email || order.email;
    }

    return 'Customer Profile';
  };

  const filteredDrawerData = () => {
    const term = searchFilter.toLowerCase();
    if (activeDrawer === 'customers') {
      return rawCustomers.filter(c => 
        (c.name || '').toLowerCase().includes(term) || 
        (c.email || '').toLowerCase().includes(term) ||
        (c.phone || '').includes(term) ||
        (c.status || '').toLowerCase().includes(term)
      );
    }
    if (activeDrawer === 'orders') {
      return rawOrders.filter(o => {
        const resolvedCustomer = getOrderCustomerName(o);
        const searchTarget = `${resolvedCustomer} ${o.title || o.items || ''} ${o.id || ''} ${o.status || ''}`.toLowerCase();
        return searchTarget.includes(term);
      });
    }
    if (activeDrawer === 'inventory') {
      return rawInventory.filter(i => 
        (i.name || i.item_name || '').toLowerCase().includes(term) ||
        (i.category || '').toLowerCase().includes(term)
      );
    }
    return [];
  };

  return (
    <div className="min-h-screen bg-[#FAFBFD] flex flex-col justify-between font-sans antialiased selection:bg-teal-100 print:bg-white print:p-0 print:min-h-0">
      
      {/* 1. TOP ENTERPRISE NAVBAR */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shrink-0 print:hidden">
        <div className="flex items-center gap-2.5">
          <Shield size={24} className="text-[#0a6c5f]" />
          <span className="font-serif font-bold text-2xl text-gray-900 tracking-tight">
            Virasat
          </span>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-red-600 bg-red-50 border border-red-200/60 px-2.5 py-1 rounded-md ml-2">
            Emergency Handover Portal
          </span>
        </div>

        <div className="flex items-center gap-3">
          {isUnlocked ? (
            <>
              <button
                onClick={() => window.print()}
                className="bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold px-4 py-2.5 rounded-xl border border-gray-200/80 shadow-2xs flex items-center gap-2 transition-all cursor-pointer"
              >
                <Printer size={14} /> Export Dossier (PDF)
              </button>
              <button
                onClick={handleRelockVault}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-red-600/10 flex items-center gap-2 transition-all cursor-pointer"
              >
                <LogOut size={14} /> Re-Lock Vault
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-gray-600 hover:text-gray-900 bg-white hover:bg-gray-50 border border-gray-200/80 rounded-xl transition-all shadow-2xs cursor-pointer"
            >
              <ArrowLeft size={14} /> Back to Sign In
            </Link>
          )}
        </div>
      </header>

      {/* 2. MAIN VIEWPORT */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col justify-center print:p-0 print:max-w-none">
        
        {!isUnlocked ? (
          /* PHASE 1: LOCKED SECURITY GATEWAY */
          <div className="max-w-md mx-auto w-full print:hidden my-auto">
            <div className="bg-white border border-gray-200/80 rounded-[2.2rem] p-5 sm:p-10 shadow-xl shadow-gray-200/40 relative overflow-hidden">
              
              <div className="text-center mb-8">
                <div className="w-14 h-14 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-2xs">
                  <Lock size={26} />
                </div>
                <h2 className="text-2xl font-bold font-serif text-gray-900 tracking-tight">Authenticate Access</h2>
                <p className="text-xs text-gray-500 font-medium mt-1.5">
                  Enter business owner & nominee credentials to decrypt the vault.
                </p>
              </div>

              {authError && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-xs font-semibold rounded-2xl flex items-center gap-2.5 leading-relaxed">
                  <ShieldAlert size={18} className="shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleUnlockVault} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                    <User size={13} className="text-[#0a6c5f]" /> Business Owner Email
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="e.g. owner@company.com"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50/80 border border-gray-200/80 rounded-xl text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                    <Mail size={13} className="text-[#0a6c5f]" /> Your Nominee Email
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="e.g. nominee@example.com"
                    value={enteredEmail}
                    onChange={(e) => setEnteredEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50/80 border border-gray-200/80 rounded-xl text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Key size={13} className="text-[#0a6c5f]" /> Primary Vault Security PIN
                    </span>
                    <button 
                      type="button" 
                      onClick={() => setShowPin(!showPin)}
                      className="text-[#0a6c5f] font-bold text-[10px] flex items-center gap-1 cursor-pointer focus:outline-none"
                    >
                      {showPin ? <EyeOff size={11} /> : <Eye size={11} />}
                      {showPin ? 'Hide' : 'Show'}
                    </button>
                  </label>
                  <input
                    required
                    type={showPin ? "text" : "password"}
                    placeholder="••••"
                    maxLength={10}
                    value={enteredPin}
                    onChange={(e) => setEnteredPin(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50/80 border border-gray-200/80 rounded-xl text-xs font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] tracking-widest transition-all"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isActivating}
                    className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider py-3.5 rounded-xl shadow-lg shadow-red-600/10 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isActivating ? (
                      <><RefreshCw size={14} className="animate-spin" /> Verifying Credentials...</>
                    ) : (
                      <><Unlock size={14} /> Decrypt Business Vault <ArrowRight size={14} /></>
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-8 pt-6 border-t border-gray-100 text-center text-[10px] text-gray-400 font-medium">
                🔒 Zero-Knowledge Protocol • Session auto-locks after 15 minutes of inactivity.
              </div>
            </div>
          </div>
        ) : (
          /* PHASE 2: UNLOCKED DECRYPTED CONTROL CENTER */
          <div className="space-y-8 animate-in fade-in duration-300 print:space-y-6">
            
            {/* ACTIVATION HEADER BANNER */}
            <div className="p-6 bg-red-600 text-white rounded-[2rem] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 print:bg-white print:text-black print:border-2 print:border-red-600 print:shadow-none print:rounded-2xl">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-xs shrink-0 print:hidden">
                  <AlertTriangle size={26} />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-red-100 block print:text-red-600">
                    OFFICIAL EMERGENCY HANDOVER DOSSIER • OWNER: {ownerName} ({ownerEmail})
                  </span>
                  <h2 className="text-xl font-bold font-serif">Emergency Handover Control Active</h2>
                  <p className="text-xs text-red-100 mt-0.5 print:text-gray-700">
                    Authorized successor session initiated for {enteredEmail}.
                  </p>
                </div>
              </div>
            </div>

            {/* OPERATIONAL SNAPSHOT CARDS */}
            <div className="print:block">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck size={16} className="text-[#0a6c5f] print:hidden" />
                <h2 className="text-xs font-bold text-gray-700 uppercase tracking-wider print:text-sm print:font-serif print:text-black">
                  Operational Continuity Summary
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3 print:gap-4">
                
                {/* Customers Card */}
                <button
                  onClick={() => { setSearchFilter(''); setActiveDrawer('customers'); }}
                  className="bg-white hover:bg-teal-50/40 border border-gray-200/80 hover:border-teal-300 rounded-2xl p-6 shadow-2xs flex items-center justify-between transition-all group text-left cursor-pointer print:border-gray-300 print:p-4 print:shadow-none"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3.5 bg-teal-50 text-[#0a6c5f] rounded-2xl border border-teal-100/60 print:bg-gray-100 print:text-black">
                      <Users size={22} />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider print:text-gray-600">Registered Customers</span>
                      <div className="text-2xl font-bold text-gray-900 font-serif mt-0.5">
                        {rawCustomers.length} Records
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-gray-300 group-hover:text-[#0a6c5f] transition-colors print:hidden" />
                </button>

                {/* Orders Card */}
                <button
                  onClick={() => { setSearchFilter(''); setActiveDrawer('orders'); }}
                  className="bg-white hover:bg-emerald-50/40 border border-gray-200/80 hover:border-emerald-300 rounded-2xl p-6 shadow-2xs flex items-center justify-between transition-all group text-left cursor-pointer print:border-gray-300 print:p-4 print:shadow-none"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100/60 print:bg-gray-100 print:text-black">
                      <ShoppingBag size={22} />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider print:text-gray-600">Pipeline Orders</span>
                      <div className="text-2xl font-bold text-gray-900 font-serif mt-0.5">
                        {rawOrders.length} Orders
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-gray-300 group-hover:text-emerald-600 transition-colors print:hidden" />
                </button>

                {/* Inventory Card */}
                <button
                  onClick={() => { setSearchFilter(''); setActiveDrawer('inventory'); }}
                  className="bg-white hover:bg-amber-50/40 border border-gray-200/80 hover:border-amber-300 rounded-2xl p-6 shadow-2xs flex items-center justify-between transition-all group text-left cursor-pointer print:border-gray-300 print:p-4 print:shadow-none"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3.5 bg-amber-50 text-amber-600 rounded-2xl border border-amber-100/60 print:bg-gray-100 print:text-black">
                      <Package size={22} />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider print:text-gray-600">Inventory Reserves</span>
                      <div className="text-2xl font-bold text-gray-900 font-serif mt-0.5">
                        {rawInventory.length} Items
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-gray-300 group-hover:text-amber-600 transition-colors print:hidden" />
                </button>

              </div>
            </div>

            {/* CREDENTIALS & HANDOVER DIRECTIVES GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 print:grid-cols-1 print:gap-6">
              
              {/* Bank & Legal Credentials */}
              <div className="bg-white border border-gray-200/80 rounded-[2rem] p-8 shadow-md space-y-6 print:border-gray-300 print:shadow-none print:p-6 print:rounded-2xl">
                <div className="flex items-center gap-3 border-b border-gray-100 pb-4 print:border-gray-200">
                  <div className="p-2.5 bg-teal-50 text-[#0a6c5f] rounded-xl border border-teal-100/50 print:bg-gray-100 print:text-black">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-serif text-gray-900">Bank & Legal Credentials</h3>
                    <p className="text-xs text-gray-400 font-medium print:text-gray-600">Decrypted reference parameters</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-gray-50/80 rounded-2xl border border-gray-100 print:bg-white print:border-gray-200">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1 print:text-gray-700">
                      Bank Account Reference Notes
                    </span>
                    <p className="text-xs font-mono font-medium text-gray-800 leading-relaxed print:text-black">
                      {vaultConfig.bankAccountRef || 'No bank reference information recorded.'}
                    </p>
                  </div>

                  <div className="p-4 bg-gray-50/80 rounded-2xl border border-gray-100 print:bg-white print:border-gray-200">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1 print:text-gray-700">
                      Key Emergency Contacts (Lawyers, CA, Advisors)
                    </span>
                    <p className="text-xs font-mono font-medium text-gray-800 leading-relaxed print:text-black">
                      {vaultConfig.emergencyContact || 'No emergency advisor contacts recorded.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Handover SOP Directives */}
              <div className="bg-white border border-gray-200/80 rounded-[2rem] p-8 shadow-md space-y-6 print:border-gray-300 print:shadow-none print:p-6 print:rounded-2xl">
                <div className="flex items-center gap-3 border-b border-gray-100 pb-4 print:border-gray-200">
                  <div className="p-2.5 bg-teal-50 text-[#0a6c5f] rounded-xl border border-teal-100/50 print:bg-gray-100 print:text-black">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-serif text-gray-900">Succession Directives & SOP</h3>
                    <p className="text-xs text-gray-400 font-medium print:text-gray-600">Step-by-step handover instructions</p>
                  </div>
                </div>

                <div className="p-5 bg-gray-900 text-white rounded-2xl space-y-2 font-mono print:bg-white print:text-black print:border print:border-gray-300">
                  <span className="text-teal-400 font-bold text-[10px] uppercase tracking-widest block border-b border-gray-800 pb-2 print:text-black print:border-gray-300">
                    // DECRYPTED OPERATING GUIDELINES
                  </span>
                  <p className="text-xs text-gray-200 whitespace-pre-wrap leading-relaxed pt-2 print:text-black">
                    {vaultConfig.sopNotes || 'No custom operating directives written by the owner.'}
                  </p>
                </div>
              </div>

            </div>

            <div className="w-full text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center justify-center gap-1.5 pt-2 print:hidden">
              <CheckCircle2 size={12} className="text-emerald-600" />
              Continuity Audit Active • Session Auto-Locks After 15 Minutes Inactivity
            </div>

          </div>
        )}

        {/* 3. MODAL DRAWER FOR DIRECTORY STREAM (STREAMLINED & HIGH-CLARITY) */}
        {activeDrawer && (
          <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200 print:hidden">
            <div className="bg-white border border-gray-200/80 w-full max-w-3xl rounded-[2.2rem] shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto flex flex-col relative animate-in zoom-in-95 duration-200">
              
              <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-teal-50 text-[#0a6c5f] rounded-xl border border-teal-100/60">
                    {activeDrawer === 'customers' && <Users size={22} />}
                    {activeDrawer === 'orders' && <ShoppingBag size={22} />}
                    {activeDrawer === 'inventory' && <Package size={22} />}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold font-serif text-gray-900 capitalize">
                      {activeDrawer} Directory Stream
                    </h2>
                    <p className="text-xs text-gray-400 font-medium">Decrypted live operational records for successor audit</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveDrawer(null)}
                  className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full cursor-pointer focus:outline-none transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Search Filter Bar */}
              <div className="mb-4 relative">
                <Search size={14} className="absolute left-3.5 top-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder={`Filter ${activeDrawer} records by name, status, or details...`}
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50/80 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 font-medium text-gray-900 transition-all"
                />
              </div>

              {/* Drawer Content Stream */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {filteredDrawerData().length === 0 ? (
                  <div className="text-center py-12 text-gray-400 text-xs font-medium bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                    No matching operational records found.
                  </div>
                ) : (
                  filteredDrawerData().map((item, idx) => {
                    
                    // A. STREAMLINED CUSTOMER RECORD (No bulky Call button)
                    if (activeDrawer === 'customers') {
                      const st = (item.status || 'Active Operational').toLowerCase();
                      const isPending = st.includes('pending');
                      const isSuspended = st.includes('suspended') || st.includes('hold');
                      const cleanPhone = (item.phone || '').replace(/\D/g, '').slice(0, 10);

                      return (
                        <div key={item.id || `cust-${idx}`} className="p-4 bg-gray-50/70 hover:bg-white border border-gray-200/80 hover:border-teal-300 rounded-2xl text-xs transition-all shadow-3xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <strong className="text-gray-900 font-bold text-sm">{item.name || 'Unnamed Customer'}</strong>
                              <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                                isSuspended ? 'bg-red-50 text-red-600 border-red-100' :
                                isPending ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                'bg-emerald-50 text-emerald-700 border-emerald-100'
                              }`}>
                                {item.status || 'Active Operational'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-500 font-medium">
                              <Mail size={11} className="text-gray-400" />
                              <span>{item.email || 'No email registered'}</span>
                            </div>
                          </div>

                          <div className="shrink-0">
                            <span className="font-mono font-bold text-gray-800 bg-white px-3 py-1.5 rounded-xl border border-gray-200/80 flex items-center gap-1.5 shadow-2xs">
                              <Phone size={11} className="text-[#0a6c5f]" />
                              {cleanPhone.length === 10 ? `+91 ${cleanPhone}` : item.phone || 'No Contact'}
                            </span>
                          </div>
                        </div>
                      );
                    }

                    // B. STREAMLINED ORDER RECORD
                    if (activeDrawer === 'orders') {
                      const st = (item.status || 'Pending Fulfillment').toLowerCase();
                      const isCompleted = st.includes('clear') || st.includes('complet') || st.includes('deliver');
                      const isCancelled = st.includes('cancel') || st.includes('fail');
                      const amt = BaseNumber(item.total_amount || item.amount);
                      const customerName = getOrderCustomerName(item);
                      const rawDate = item.delivery_date || item.created_at;
                      const formattedDate = rawDate ? new Date(rawDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Logged Record';

                      return (
                        <div key={item.id || `ord-${idx}`} className="p-4 bg-gray-50/70 hover:bg-white border border-gray-200/80 hover:border-emerald-300 rounded-2xl text-xs transition-all shadow-3xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <strong className="text-gray-900 font-bold text-sm">Order #{item.id || idx + 1}</strong>
                              <span className="text-gray-400 font-semibold">•</span>
                              <span className="text-gray-800 font-bold">{customerName}</span>
                              <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                                isCancelled ? 'bg-red-50 text-red-600 border-red-100' :
                                isCompleted ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                'bg-blue-50 text-blue-700 border-blue-100'
                              }`}>
                                {item.status || 'Pending Fulfillment'}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-500 font-medium">
                              <span>{item.title || item.items || 'Standard Order Package'}</span>
                              <span className="flex items-center gap-1 text-[10px] font-mono text-gray-400">
                                <Calendar size={10} /> {formattedDate}
                              </span>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-base font-bold font-serif text-gray-900 block">
                              ₹{amt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                            <span className="text-[9px] font-bold text-gray-400 uppercase">Settlement Value</span>
                          </div>
                        </div>
                      );
                    }

                    // C. STREAMLINED INVENTORY RECORD (No internal threshold clutter)
                    if (activeDrawer === 'inventory') {
                      const qty = BaseNumber(item.quantity ?? item.stock);
                      const minStock = BaseNumber(item.minimum_stock) || 3;
                      const unitPrice = BaseNumber(item.unit_price || item.price);
                      const totalAssetVal = qty * unitPrice;

                      const isDepleted = qty === 0;
                      const isLowStock = qty > 0 && qty <= minStock;

                      return (
                        <div key={item.id || `inv-${idx}`} className="p-4 bg-gray-50/70 hover:bg-white border border-gray-200/80 hover:border-amber-300 rounded-2xl text-xs transition-all shadow-3xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <strong className="text-gray-900 font-bold text-sm">{item.name || item.item_name || 'Inventory SKU'}</strong>
                              <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                                isDepleted ? 'bg-red-50 text-red-600 border-red-100' :
                                isLowStock ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                'bg-emerald-50 text-emerald-700 border-emerald-100'
                              }`}>
                                {isDepleted ? 'Depleted (0 Units)' : isLowStock ? 'Low Stock Warning' : 'Optimal Reserve'}
                              </span>
                            </div>
                            {unitPrice > 0 && (
                              <div className="text-gray-500 font-medium text-[11px]">
                                Unit Rate: <strong className="font-mono text-gray-800">₹{unitPrice.toLocaleString('en-IN')}</strong>
                              </div>
                            )}
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-sm font-bold font-mono text-gray-900 block">
                              {qty} Units Available
                            </span>
                            {totalAssetVal > 0 && (
                              <span className="text-[10px] font-bold text-[#0a6c5f] block">
                                Total Val: ₹{totalAssetVal.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    }

                    return null;
                  })
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex justify-end">
                <button
                  onClick={() => setActiveDrawer(null)}
                  className="px-5 py-2.5 bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl cursor-pointer transition-all shadow-md"
                >
                  Close Directory
                </button>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* 4. FOOTER */}
      <footer className="py-6 text-center text-[11px] font-medium text-gray-400 shrink-0 print:hidden">
        Virasat Enterprise Continuity Suite • Nominee Emergency Handover Portal
      </footer>

    </div>
  );
}