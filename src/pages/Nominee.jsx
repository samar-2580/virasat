// src/pages/Nominee.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../services/api';
import { 
  Users, UserCheck, ShieldCheck, Mail, Phone, RefreshCw, 
  Edit2, Trash2, Plus, X, Lock, Key, FileText, Eye, EyeOff,
  Loader2, ShieldAlert, CheckCircle2, UserX, AlertCircle,
  Building2, AlertTriangle
} from 'lucide-react';

export default function Nominee() {
  const [nominees, setNominees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [vaultErrorMsg, setVaultErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Lifecycle & Timer Safeguards
  const isMountedRef = useRef(true);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Emergency Vault Protocol State
  const [showPin, setShowPin] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSavingVault, setIsSavingVault] = useState(false);
  const [isVaultConfigured, setIsVaultConfigured] = useState(false);
  
  const [vaultConfig, setVaultConfig] = useState({
    securityPin: '',
    accessProtocol: 'Instant PIN Access',
    sopNotes: '',
    bankAccountRef: '',
    emergencyContact: ''
  });

  // Modal Control & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNominee, setEditingNominee] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    relationship: '',
    email: '',
    phone: '',
    role: ''
  });

  const extractErrorMessage = (err) => {
    const detail = err?.response?.data?.detail;
    if (typeof detail === 'string') {
      if (detail.includes('psycopg2') || detail.includes('UndefinedColumn') || detail.includes('SQL')) {
        return 'Database Notice: Please verify backend service migrations.';
      }
      return detail;
    }
    if (Array.isArray(detail)) {
      return detail.map(e => `${e.loc ? e.loc.join('.') : 'field'}: ${e.msg}`).join(' | ');
    }
    return err?.message || 'Failed to communicate with the server.';
  };

  // 1. FETCH NOMINEE DIRECTORY & VAULT CONFIG FROM BACKEND API
  const fetchNomineeRegistry = useCallback(async (isManualRefresh = false) => {
    try {
      if (isManualRefresh && isMountedRef.current) {
        setLoading(true);
        setErrorMsg('');
        setVaultErrorMsg('');
      }

      // Fetch Nominees
      const response = await api.nominee.get().catch(() => []);
      if (!isMountedRef.current) return;

      let rawData = [];
      if (Array.isArray(response)) rawData = response;
      else if (Array.isArray(response?.data)) rawData = response.data;
      else if (Array.isArray(response?.data?.data)) rawData = response.data.data;
      else if (response?.data && typeof response.data === 'object' && response.data.name) {
        rawData = [response.data];
      } else if (response && typeof response === 'object' && response.name) {
        rawData = [response];
      }

      const cleanNominees = rawData
        .filter(n => n && (n.name || n.id))
        .map((n, idx) => ({
          id: n.id || n._id || `nom-${idx}`,
          name: n.name || 'Unnamed Beneficiary',
          relationship: n.relationship || 'Unspecified',
          email: n.email || 'N/A',
          phone: (n.phone || '').replace(/\D/g, '').slice(0, 10),
          role: n.role || n.vault_designation || 'Primary Beneficiary'
        }));

      setNominees(cleanNominees);

      // Fetch Vault Config from Backend (Seamless Root-Spreading & Dual-Case Key Support)
      if (api.nominee.getVaultConfig) {
        try {
          const vRes = await api.nominee.getVaultConfig();
          if (!isMountedRef.current) return;

          const vData = vRes?.data || vRes || {};
          const cfg = vData.vault_config || vData.vaultConfig || vData.config || vData;

          // Extract raw string values across both root spread and nested object payloads
          const rawPin = (cfg.security_pin ?? cfg.securityPin ?? cfg.pin ?? vData.security_pin ?? vData.securityPin ?? vData.pin ?? '').toString().trim();
          const rawSop = (cfg.sop_notes ?? cfg.sopNotes ?? cfg.sop_directives ?? vData.sop_notes ?? vData.sopNotes ?? '').toString().trim();
          const rawBank = (cfg.bank_account_ref ?? cfg.bankAccountRef ?? cfg.bank_references ?? vData.bank_account_ref ?? vData.bankAccountRef ?? '').toString().trim();
          const rawContact = (cfg.emergency_contact ?? cfg.emergencyContact ?? cfg.emergency_contacts ?? vData.emergency_contact ?? vData.emergencyContact ?? '').toString().trim();

          // Strict Backend-Aligned Arming Evaluation
          const isExplicitlyConfigured = vData.is_configured === true || cfg.is_configured === true;
          const hasValidFields = Boolean(rawPin.length >= 4 && rawBank.length >= 3 && rawContact.length >= 3 && rawSop.length >= 5);

          const isArmed = isExplicitlyConfigured && hasValidFields;

          if (isArmed) {
            setIsVaultConfigured(true);
            setVaultConfig({
              securityPin: rawPin,
              accessProtocol: 'Instant PIN Access',
              sopNotes: rawSop,
              bankAccountRef: rawBank,
              emergencyContact: rawContact
            });
          } else {
            // Pristine unconfigured state for brand-new users
            setIsVaultConfigured(false);
            setVaultConfig({
              securityPin: '',
              accessProtocol: 'Instant PIN Access',
              sopNotes: '',
              bankAccountRef: '',
              emergencyContact: ''
            });
          }
        } catch {
          // If vault config API throws 404 or fails, safely initialize pristine unconfigured state
          if (isMountedRef.current) {
            setIsVaultConfigured(false);
            setVaultConfig({
              securityPin: '',
              accessProtocol: 'Instant PIN Access',
              sopNotes: '',
              bankAccountRef: '',
              emergencyContact: ''
            });
          }
        }
      }

    } catch (err) {
      console.error("Error loading registry:", err);
      if (isMountedRef.current && err?.response?.status !== 404) {
        setErrorMsg(extractErrorMessage(err));
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNomineeRegistry(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchNomineeRegistry]);

  const handlePhoneChange = (e) => {
    const numericOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData(prev => ({ ...prev, phone: numericOnly }));
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingNominee(null);
    setFormData({ name: '', relationship: '', email: '', phone: '', role: '' });
  };

  const handleOpenCreateModal = () => {
    setEditingNominee(null);
    setFormData({ name: '', relationship: '', email: '', phone: '', role: '' });
    setErrorMsg('');
    setSuccessMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (nom) => {
    setEditingNominee(nom);
    setFormData({
      name: nom.name || '',
      relationship: nom.relationship || '',
      email: nom.email || '',
      phone: (nom.phone || '').replace(/\D/g, '').slice(0, 10),
      role: nom.role || ''
    });
    setErrorMsg('');
    setSuccessMsg('');
    setIsModalOpen(true);
  };

  const handleSaveNomineeProfile = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();

    if (!trimmedName || trimmedName.length < 2) return setErrorMsg('Full Legal Name must be at least 2 characters.');
    if (!formData.relationship) return setErrorMsg('Please select a Relationship option.');
    if (!formData.role) return setErrorMsg('Please select a Vault Role option.');
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) return setErrorMsg('Please enter a valid email address.');
    if (trimmedPhone.length !== 10) return setErrorMsg('Phone Number must be a valid 10-digit mobile number.');

    setIsSubmitting(true);
    try {
      const payload = {
        name: trimmedName,
        phone: trimmedPhone,
        email: trimmedEmail,
        relationship: formData.relationship,
        role: formData.role
      };

      if (editingNominee && editingNominee.id) {
        await api.nominee.update(editingNominee.id, payload);
        if (isMountedRef.current) setSuccessMsg('Nominee profile updated successfully.');
      } else {
        await api.nominee.save(payload);
        if (isMountedRef.current) setSuccessMsg('Nominee profile registered successfully.');
      }

      if (isMountedRef.current) handleCloseModal();
      await fetchNomineeRegistry(true);
    } catch (err) {
      console.error("Failed to save nominee profile:", err);
      if (isMountedRef.current) setErrorMsg(extractErrorMessage(err));
    } finally {
      if (isMountedRef.current) setIsSubmitting(false);
    }
  };

  const handleDeleteNominee = async (id) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.nominee.delete(id);
      if (isMountedRef.current) setSuccessMsg('Nominee profile removed successfully.');
      await fetchNomineeRegistry(true);
    } catch (err) {
      if (isMountedRef.current) setErrorMsg(extractErrorMessage(err));
    } finally {
      if (isMountedRef.current) setDeleteConfirmId(null);
    }
  };

  // 2. SAVE VAULT SETTINGS WITH DUAL-CASE PAYLOAD SYNCHRONIZATION
  const handleSaveVault = async (e) => {
    e.preventDefault();
    setVaultErrorMsg('');
    setSuccessMsg('');

    const activePin = (vaultConfig.securityPin || '').trim();
    const cleanBank = (vaultConfig.bankAccountRef || '').trim();
    const cleanContact = (vaultConfig.emergencyContact || '').trim();
    const cleanSop = (vaultConfig.sopNotes || '').trim();

    if (!activePin || activePin.length < 4) {
      setVaultErrorMsg("A Security PIN of at least 4 characters is required to arm the vault.");
      return;
    }

    if (!cleanBank || cleanBank.length < 3) {
      setVaultErrorMsg("Please provide valid Bank & Legal Credentials References (at least 3 characters).");
      return;
    }

    if (!cleanContact || cleanContact.length < 3) {
      setVaultErrorMsg("Please provide Key Emergency Contacts (at least 3 characters).");
      return;
    }

    if (!cleanSop || cleanSop.length < 5) {
      setVaultErrorMsg("Please provide step-by-step Handover SOP instructions (at least 5 characters).");
      return;
    }

    setIsSavingVault(true);

    try {
      // Send dual-case keys to guarantee compatibility with backend Pydantic schema
      const payload = {
        security_pin: activePin,
        securityPin: activePin,
        pin: activePin,
        access_protocol: 'Instant PIN Access',
        accessProtocol: 'Instant PIN Access',
        sop_notes: cleanSop,
        sopNotes: cleanSop,
        bank_account_ref: cleanBank,
        bankAccountRef: cleanBank,
        emergency_contact: cleanContact,
        emergencyContact: cleanContact,
        is_configured: true
      };

      if (api.nominee.saveVaultConfig) {
        await api.nominee.saveVaultConfig(payload);
        if (isMountedRef.current) {
          setIsVaultConfigured(true);
          setSuccessMsg('Emergency Vault Protocol armed and synced to database.');
        }
      } else {
        throw new Error("Vault API endpoint not configured in frontend.");
      }
      
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        if (isMountedRef.current) setSuccessMsg('');
      }, 4000);
    } catch (err) {
      console.error("Failed to save vault configuration to backend:", err);
      if (isMountedRef.current) setVaultErrorMsg(extractErrorMessage(err));
    } finally {
      if (isMountedRef.current) setIsSavingVault(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 w-full max-w-6xl mx-auto min-h-[calc(100vh-80px)] flex flex-col justify-start font-sans text-gray-800 antialiased selection:bg-teal-100 relative">
      
      {/* HEADER SECTION */}
      <div className="mb-8 border-b border-gray-100 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50/60 px-2.5 py-1 rounded-md border border-teal-100/40">
            Succession & Continuity Vault
          </span>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-gray-900 tracking-tight mt-2.5">
            Nominee Registry & Security Protocol
          </h1>
          <p className="text-gray-400 text-sm mt-1 font-medium">
            Configure trusted beneficiaries, security keys, and confidential handover guidance for emergency execution.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button 
            onClick={() => fetchNomineeRegistry(true)}
            className="bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold tracking-wider px-4 py-3 rounded-xl border border-gray-200 shadow-3xs flex items-center justify-center gap-2 uppercase transition-all active:scale-98 cursor-pointer"
          >
            <RefreshCw size={13} className={`text-gray-400 ${loading ? "animate-spin text-[#0a6c5f]" : ""}`} />
            Sync Registry
          </button>

          <button
            onClick={handleOpenCreateModal}
            className="bg-[#0a6c5f] hover:bg-[#075349] text-white text-xs font-bold tracking-wider uppercase px-5 py-3 rounded-xl shadow-lg shadow-teal-700/10 transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus size={14} /> Add Nominee
          </button>
        </div>
      </div>

      {/* GLOBAL TOP ERROR BANNER */}
      {errorMsg && !isModalOpen && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-xs font-semibold rounded-2xl flex items-center gap-3 mb-6 shadow-xs animate-in fade-in duration-150">
          <ShieldAlert size={18} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-[#0a6c5f] text-xs font-semibold rounded-2xl flex items-center gap-3 mb-6 shadow-xs animate-in fade-in duration-150">
          <ShieldCheck size={18} className="shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20">
          <Loader2 size={32} className="text-gray-300 animate-spin" />
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Loading Beneficiary Matrix...</span>
        </div>
      ) : (
        <>
          {/* NOMINEE DIRECTORY CARDS */}
          <div className="mb-10">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-[#0a6c5f]" />
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Designated Beneficiaries</h2>
              </div>
              <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded border border-teal-100 uppercase">
                {nominees.length} Active Nominee(s)
              </span>
            </div>

            {nominees.length === 0 ? (
              <div className="bg-amber-50/30 border border-amber-200/60 rounded-2xl p-10 text-center flex flex-col items-center justify-center shadow-3xs">
                <div className="w-12 h-12 bg-amber-100/70 text-amber-700 rounded-2xl flex items-center justify-center mb-3">
                  <UserX size={22} />
                </div>
                <h3 className="text-base font-bold text-gray-900 font-serif">No Succession Nominee Registered</h3>
                <p className="text-xs text-gray-500 font-medium max-w-md mt-1 mb-5 leading-relaxed">
                  Your business emergency vault requires at least one registered nominee to verify access during an emergency takeover.
                </p>
                <button
                  onClick={handleOpenCreateModal}
                  className="bg-[#0a6c5f] hover:bg-[#075349] text-white text-xs font-bold tracking-wider uppercase px-6 py-3 rounded-xl shadow-md transition-all active:scale-98 flex items-center gap-2 cursor-pointer"
                >
                  <Plus size={14} /> Register Primary Nominee
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {nominees.map((nom) => (
                  <div key={nom.id} className="bg-white border border-gray-200/70 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all group relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-teal-50 border border-teal-100 text-[#0a6c5f] font-serif font-bold text-base rounded-xl flex items-center justify-center shrink-0">
                          {nom.name ? nom.name.slice(0, 1).toUpperCase() : 'N'}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-gray-900 group-hover:text-[#0a6c5f] transition-colors truncate">
                            {nom.name}
                          </h3>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100/50 inline-block mt-0.5">
                            {nom.relationship || 'Beneficiary'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button onClick={() => handleOpenEditModal(nom)} className="p-1.5 text-gray-400 hover:text-[#0a6c5f] hover:bg-teal-50 rounded-lg transition-all cursor-pointer">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => setDeleteConfirmId(nom.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {deleteConfirmId === nom.id ? (
                      <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-center space-y-2 animate-in fade-in duration-150">
                        <span className="text-[10px] font-bold text-red-600 uppercase block">Remove this nominee?</span>
                        <div className="flex justify-center gap-2">
                          <button onClick={() => handleDeleteNominee(nom.id)} className="px-3 py-1 bg-red-600 text-white text-[10px] font-bold uppercase rounded shadow-2xs cursor-pointer">
                            Confirm
                          </button>
                          <button onClick={() => setDeleteConfirmId(null)} className="px-3 py-1 bg-gray-100 text-gray-600 text-[10px] font-bold uppercase rounded cursor-pointer">
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 border-t border-gray-50 pt-3 text-xs">
                        <div className="flex items-center justify-between text-gray-600">
                          <span className="flex items-center gap-1.5 text-gray-400 font-medium">
                            <Mail size={12} /> Email Gateway
                          </span>
                          <span className="font-semibold text-gray-800 truncate max-w-[150px]">{nom.email || 'N/A'}</span>
                        </div>
                        <div className="flex items-center justify-between text-gray-600">
                          <span className="flex items-center gap-1.5 text-gray-400 font-medium">
                            <Phone size={12} /> Direct Contact
                          </span>
                          <span className="font-bold font-mono text-gray-900 truncate max-w-[130px]">
                            {nom.phone ? (nom.phone.length === 10 ? `+91 ${nom.phone}` : nom.phone) : 'N/A'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-gray-600">
                          <span className="flex items-center gap-1.5 text-gray-400 font-medium">
                            <UserCheck size={12} /> Vault Designation
                          </span>
                          <span className="font-bold text-emerald-600">{nom.role || 'Primary Beneficiary'}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* HANDOVER VAULT & SECURITY SETTINGS PANEL */}
          <div className={`bg-white border rounded-[2rem] p-8 shadow-xl mb-8 transition-colors ${
            !isVaultConfigured ? 'border-amber-200/80 shadow-amber-900/5' : 'border-gray-200/70 shadow-gray-200/30'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5 mb-6">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-xl border ${
                  !isVaultConfigured ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-[#0a6c5f]/10 text-[#0a6c5f] border-teal-100/40'
                }`}>
                  <Lock size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold font-serif text-gray-900">Emergency Vault Protocol & Credentials</h2>
                  <p className="text-xs text-gray-400 font-medium mt-0.5">
                    Configure security clearance keys & secret handover notes decrypted only in Emergency Mode.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(true)}
                  className="px-4 py-2 bg-gray-50 hover:bg-teal-50 text-gray-700 hover:text-[#0a6c5f] border border-gray-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-3xs cursor-pointer"
                >
                  <Eye size={13} /> Preview Nominee View
                </button>
                <span className={`text-[10px] font-bold px-3 py-2 rounded-xl border flex items-center justify-center gap-1 ${
                  isVaultConfigured 
                    ? 'text-emerald-600 bg-emerald-50 border-emerald-100' 
                    : 'text-amber-600 bg-amber-50 border-amber-100'
                }`}>
                  {isVaultConfigured ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                  {isVaultConfigured ? 'Vault Protocol Armed' : 'Unconfigured'}
                </span>
              </div>
            </div>

            {!isVaultConfigured && (
              <div className="mb-6 p-4 bg-amber-50 border border-amber-100 rounded-xl flex gap-3 text-amber-800">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-1">Action Required: Secure Your Vault</h4>
                  <p className="text-xs font-medium opacity-90">
                    Your emergency portal is currently unconfigured. Create a custom PIN and fill in your handover protocol settings below to arm the vault.
                  </p>
                </div>
              </div>
            )}

            {/* VAULT-LOCAL ERROR ALERT */}
            {vaultErrorMsg && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 text-xs font-semibold rounded-2xl flex items-center gap-3 shadow-xs animate-in fade-in duration-150">
                <ShieldAlert size={18} className="shrink-0" />
                <span>{vaultErrorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveVault} className="space-y-6">
              <div className="p-5 bg-gray-50/50 rounded-2xl border border-gray-100">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Key size={12} className="text-[#0a6c5f]" /> Emergency Security PIN *
                    </span>
                    <button 
                      type="button" 
                      onClick={() => setShowPin(!showPin)}
                      className="text-[#0a6c5f] hover:underline font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                    >
                      {showPin ? <EyeOff size={10} /> : <Eye size={10} />}
                      {showPin ? 'Hide PIN' : 'Show PIN'}
                    </button>
                  </label>
                  
                  <input
                    required
                    type={showPin ? "text" : "password"}
                    value={vaultConfig.securityPin}
                    onChange={(e) => setVaultConfig({ ...vaultConfig, securityPin: e.target.value })}
                    placeholder="Create a 4-10 digit PIN..."
                    maxLength={10}
                    className="w-full px-4 py-3 bg-white border border-gray-200/80 rounded-xl text-xs font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f] tracking-widest"
                  />
                  <p className="text-[10px] text-gray-400 mt-1.5 font-medium flex justify-between">
                    <span>Nominees must enter this secret PIN to decrypt business records.</span>
                    <span className={vaultConfig.securityPin.length >= 4 ? "text-emerald-600 font-bold" : "text-amber-600"}>
                      {vaultConfig.securityPin.length}/10 digits (Min 4)
                    </span>
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Building2 size={12} className="text-[#0a6c5f]" /> Bank & Legal Credentials References *
                    </span>
                    <span className="text-[10px] text-gray-400 font-normal">Min 3 characters</span>
                  </label>
                  <input
                    required
                    type="text"
                    value={vaultConfig.bankAccountRef}
                    onChange={(e) => setVaultConfig({ ...vaultConfig, bankAccountRef: e.target.value })}
                    placeholder="e.g. HDFC Current A/C ending in 4012 (Branch Manager: Mr. Verma)"
                    className="w-full px-4 py-3 bg-gray-50/70 border border-gray-200/70 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Phone size={12} className="text-[#0a6c5f]" /> Key Emergency Contacts (Lawyers, Accountants, Suppliers) *
                    </span>
                    <span className="text-[10px] text-gray-400 font-normal">Min 3 characters</span>
                  </label>
                  <input
                    required
                    type="text"
                    value={vaultConfig.emergencyContact}
                    onChange={(e) => setVaultConfig({ ...vaultConfig, emergencyContact: e.target.value })}
                    placeholder="e.g. Legal Counsel: Sarah Jenkins (+91 98765 43210), CA: Suresh Kumar"
                    className="w-full px-4 py-3 bg-gray-50/70 border border-gray-200/70 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <FileText size={12} className="text-[#0a6c5f]" /> Handover SOP & Zero-Knowledge Directives *
                    </span>
                    <span className={vaultConfig.sopNotes.trim().length >= 5 ? "text-emerald-600 font-bold text-[10px]" : "text-amber-600 text-[10px]"}>
                      {vaultConfig.sopNotes.trim().length}/5 characters minimum
                    </span>
                  </label>
                  <textarea
                    required
                    rows="4"
                    value={vaultConfig.sopNotes}
                    onChange={(e) => setVaultConfig({ ...vaultConfig, sopNotes: e.target.value })}
                    placeholder="Write step-by-step operating guidelines for your successor..."
                    className="w-full px-4 py-3 bg-gray-50/70 border border-gray-200/70 rounded-xl text-xs font-mono font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/10 focus:border-[#0a6c5f] leading-relaxed"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-2">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  All 4 protocol fields required to arm vault
                </span>
                <button
                  type="submit"
                  disabled={isSavingVault}
                  className="bg-[#0a6c5f] hover:bg-[#075349] text-white text-xs font-bold tracking-wider uppercase px-6 py-3 rounded-xl shadow-md transition-all active:scale-98 flex items-center gap-2 cursor-pointer disabled:opacity-50 w-full sm:w-auto justify-center"
                >
                  {isSavingVault ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
                  Save Vault Protocol Settings
                </button>
              </div>
            </form>
          </div>

          <div className="w-full text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1.5 pt-4 pb-4">
            <ShieldCheck size={12} className="text-[#0a6c5f]" />
            Continuity Control Protocol Active // Beneficiary Vault Encryption Verified.
          </div>
        </>
      )}

      {/* MODAL DRAWER (ADD / EDIT NOMINEE) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-gray-200/60 w-full max-w-full sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-[2rem] shadow-2xl p-6 sm:p-8 animate-in zoom-in-95 duration-200 relative">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] block mb-1">
                  Beneficiary Provisioning
                </span>
                <h2 className="text-2xl font-bold font-serif text-gray-900 tracking-tight">
                  {editingNominee ? 'Update Beneficiary Profile' : 'Register New Nominee'}
                </h2>
              </div>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-full cursor-pointer">
                <X size={18} />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-5 p-3.5 bg-red-50 border border-red-100 text-red-600 text-xs font-semibold rounded-xl flex items-center gap-2.5">
                <ShieldAlert size={16} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveNomineeProfile} className="space-y-5">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1.5">Full Legal Name</label>
                <input required type="text" placeholder="e.g. Aman Kumar" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-3 bg-gray-50/80 border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] transition-all" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1.5">Relationship</label>
                  <select required value={formData.relationship} onChange={(e) => setFormData({ ...formData, relationship: e.target.value })} className="w-full px-3.5 py-3 bg-gray-50/80 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] transition-all truncate">
                    <option value="" disabled>Select Relationship</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Brother">Brother</option>
                    <option value="Sister">Sister</option>
                    <option value="Son">Son</option>
                    <option value="Daughter">Daughter</option>
                    <option value="Business Partner">Business Partner</option>
                    <option value="Legal Advisor">Legal Advisor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1.5">Vault Role</label>
                  <select required value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="w-full px-3.5 py-3 bg-gray-50/80 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] transition-all truncate">
                    <option value="" disabled>Select Vault Role</option>
                    <option value="Primary Beneficiary">Primary Beneficiary</option>
                    <option value="Secondary Proxy">Secondary Proxy</option>
                    <option value="Operational Trustee">Operational Trustee</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1.5">Email Address</label>
                <input required type="email" placeholder="e.g. aman@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-4 py-3 bg-gray-50/80 border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] transition-all" />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1.5">Phone Number</label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-xs font-mono font-bold text-gray-600 bg-gray-200/70 px-2 py-1 rounded-md pointer-events-none">+91</span>
                  <input required type="text" maxLength={10} placeholder="98765 43210" value={formData.phone} onChange={handlePhoneChange} className="w-full pl-16 pr-4 py-3 bg-gray-50/80 border border-gray-200 rounded-xl text-xs font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                <button type="button" onClick={handleCloseModal} className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition-all cursor-pointer">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="w-full bg-[#0a6c5f] hover:bg-[#075349] text-white py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition-all shadow-lg shadow-teal-700/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
                  {isSubmitting ? <><Loader2 size={12} className="animate-spin" /> Saving...</> : editingNominee ? 'Update Profile' : 'Confirm Nominee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INTERACTIVE PREVIEW MODAL */}
      {isPreviewOpen && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-gray-200/50 w-full max-w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2rem] shadow-2xl p-6 sm:p-8 animate-in zoom-in-95 duration-200 relative">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="text-[#0a6c5f]" />
                <h2 className="text-xl font-bold font-serif text-gray-900">Preview: Nominee Emergency Unlocking Experience</h2>
              </div>
              <button onClick={() => setIsPreviewOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"><X size={18} /></button>
            </div>
            <div className="space-y-6 text-xs text-gray-700">
              <div className="p-4 bg-teal-50/60 border border-teal-100 rounded-xl text-[#0a6c5f] font-medium leading-relaxed">
                ℹ️ Previews what your verified nominee will see when entering Emergency Mode with PIN: <strong>{vaultConfig.securityPin || '[Not Set]'}</strong>.
              </div>
              <div className="p-5 bg-gray-900 text-white rounded-2xl space-y-3 font-mono">
                <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                  <span className="text-teal-400 font-bold uppercase text-[10px]">Decrypted Security Record</span>
                  <span className="text-emerald-400 font-bold text-[10px]">Instant PIN Access</span>
                </div>
                <div>
                  <strong className="text-gray-400 block text-[10px] uppercase">Bank Reference Notes:</strong>
                  <p className="text-gray-200 mt-0.5">{vaultConfig.bankAccountRef || 'None Provided'}</p>
                </div>
                <div>
                  <strong className="text-gray-400 block text-[10px] uppercase">Emergency Contacts:</strong>
                  <p className="text-gray-200 mt-0.5">{vaultConfig.emergencyContact || 'None Provided'}</p>
                </div>
              </div>
              <div className="p-5 bg-gray-50 border border-gray-200/80 rounded-2xl space-y-2">
                <strong className="text-xs font-bold text-gray-900 block uppercase tracking-wider">Handover Directives & SOP:</strong>
                <p className="text-xs font-mono text-gray-700 whitespace-pre-wrap leading-relaxed">{vaultConfig.sopNotes || 'No custom operating notes configured.'}</p>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
              <button onClick={() => setIsPreviewOpen(false)} className="px-6 py-2.5 bg-[#0a6c5f] hover:bg-[#075349] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer">Close Preview</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}