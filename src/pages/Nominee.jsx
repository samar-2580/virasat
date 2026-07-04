// src/pages/Nominee.jsx
import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { 
  UserCheck, ShieldCheck, Mail, Phone, RefreshCw, 
  Edit3, Save, X, AlertTriangle, FileText, Clock, 
  CheckCircle2, AlertCircle, Key, ArrowUpRight, Lock
} from 'lucide-react';

export default function Nominee() {
  const [nominee, setNominee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [activeDocument, setActiveDocument] = useState(null); // New state for document viewer
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    relationship: ''
  });

  const [tasks, setTasks] = useState([
    { id: 1, title: 'Review Pending Orders', priority: 'HIGH PRIORITY', status: 'In Progress' },
    { id: 2, title: 'Contact Sharma Hardware', priority: 'HIGH PRIORITY', status: 'Pending' },
    { id: 3, title: 'Approve Supplier Payments', priority: 'MEDIUM PRIORITY', status: 'Pending' },
    { id: 4, title: 'Check Daily Cash Balance', priority: 'LOW PRIORITY', status: 'Done' }
  ]);

  const extractErrorMessage = (err) => {
    if (err.response?.data?.detail) {
      const detail = err.response.data.detail;
      if (typeof detail === 'string') return detail;
      if (Array.isArray(detail)) {
        return detail.map(e => `${e.loc ? e.loc.join('.') : 'field'}: ${e.msg}`).join(' | ');
      }
    }
    return err.message || 'Failed to complete trusted continuity provisioning.';
  };

  const fetchNomineeRegistry = useCallback(async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setLoading(true);
        setErrorMsg('');
      }
      
      const response = await api.nominee.get();
      const data = Array.isArray(response.data) ? response.data[0] : (response.data || response);
      
      if (data && data.name) {
        setNominee(data);
        setFormData({
          name: data.name,
          email: data.email || '',
          phone: data.phone || '',
          relationship: data.relationship || ''
        });
      } else {
        setNominee(null);
      }
    } catch (err) {
      console.error("Error connecting with nominee records:", err);
      if (err.response?.status !== 404) {
        setErrorMsg(extractErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const microTaskTimer = setTimeout(() => {
      fetchNomineeRegistry(false);
    }, 0);
    
    return () => clearTimeout(microTaskTimer);
  }, [fetchNomineeRegistry]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveNomineeProfile = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const payload = {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        relationship: formData.relationship
      };

      await api.nominee.save(payload);
      setSuccessMsg('Continuity identity configuration parameters updated successfully.');
      setIsEditingProfile(false);
      await fetchNomineeRegistry(true);
    } catch (err) {
      console.error("Failed to commit profile updates:", err);
      setErrorMsg(extractErrorMessage(err));
    }
  };

  const toggleTaskStatus = (id) => {
    setTasks(prevTasks => prevTasks.map(task => {
      if (task.id === id) {
        const statusMap = { 'Pending': 'In Progress', 'In Progress': 'Done', 'Done': 'Pending' };
        return { ...task, status: statusMap[task.status] };
      }
      return task;
    }));
  };

  // Helper function to open documents
  const openDocument = (e, docName) => {
    e.preventDefault();
    setActiveDocument(docName);
  };

  const pendingTasksCount = tasks.filter(t => t.status !== 'Done').length;

  return (
    <div className="p-10 w-full max-w-6xl mx-auto mix-blend-normal font-sans text-gray-800 antialiased selection:bg-teal-100 relative">
      
      {/* 1. HEADER SECTION */}
      <div className="mb-10 border-b border-gray-100 pb-6 flex justify-between items-end">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50/60 px-2.5 py-1 rounded-md border border-teal-100/40">
            Emergency Execution Layer
          </span>
          <h1 className="text-4xl font-bold text-gray-900 font-serif tracking-tight mt-2.5">
            Nominee Control Panel
          </h1>
          <p className="text-gray-400 text-sm mt-1 font-medium">
            Manage handover priorities, continuity operational routing rules, and secure data access permissions.
          </p>
        </div>
        <button 
          onClick={() => fetchNomineeRegistry(true)}
          className="bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold tracking-wider px-5 py-2.5 rounded-full border border-gray-200 shadow-3xs flex items-center gap-2 uppercase transition-all active:scale-98"
        >
          <RefreshCw size={12} className={`text-gray-400 ${loading ? "animate-spin text-[#0a6c5f]" : ""}`} />
          Verify Registry Sync
        </button>
      </div>

      {/* NOTIFICATION LAYER */}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-xs font-semibold rounded-2xl flex items-center gap-3 mb-8 shadow-xs">
          <AlertTriangle size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-[#0a6c5f] text-xs font-semibold rounded-2xl flex items-center gap-3 mb-8 shadow-xs">
          <ShieldCheck size={16} className="shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 2. SUMMARY METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pipeline Backlog</span>
            <Clock size={14} className="text-gray-400" />
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
              {pendingTasksCount} <span className="text-xs font-sans font-normal text-gray-400">Remaining</span>
            </div>
            <span className="text-[10px] text-gray-400 font-medium block pt-1 uppercase tracking-wide">
              Active operational procedures
            </span>
          </div>
        </div>

        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Assigned Beneficiary</span>
            <UserCheck size={14} className="text-[#0a6c5f]" />
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight truncate max-w-[220px]">
              {loading ? '...' : (nominee ? nominee.name : 'Unassigned')}
            </div>
            <span className="text-[10px] text-gray-400 font-medium block pt-1 uppercase tracking-wide">
              {nominee ? `${nominee.relationship || 'Trusted Proxy'}` : 'Awaiting profile deployment'}
            </span>
          </div>
        </div>

        <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-3xs flex flex-col justify-between hover:border-gray-300 transition-all duration-200">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Vault Protocols</span>
            <ShieldCheck size={14} className="text-emerald-600" />
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold font-serif text-gray-900 tracking-tight">
              {nominee?.access_enabled ? 'Armed' : 'Standby'}
            </div>
            <span className="text-[10px] text-gray-400 font-medium block pt-1 uppercase tracking-wide">
              Emergency secure data state
            </span>
          </div>
        </div>
      </div>

      {/* 3. TASK AND CONTROL LAYOUT INTERFACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COMPONENT */}
        <div className="lg:col-span-7 bg-white border border-gray-200/70 rounded-2xl p-6 shadow-3xs">
          <div className="border-b border-gray-50 pb-4 mb-5 flex justify-between items-center">
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Operational Queue</span>
              <h3 className="text-lg font-bold text-gray-900 font-serif">Priority Tasks</h3>
            </div>
            <span className="text-[10px] font-bold text-gray-400 uppercase font-mono">Click Row to Toggle Status</span>
          </div>

          <div className="space-y-3.5">
            {tasks.map((task) => {
              const isDone = task.status === 'Done';
              const isInProgress = task.status === 'In Progress';
              
              return (
                <div 
                  key={task.id}
                  onClick={() => toggleTaskStatus(task.id)}
                  className="group flex items-center justify-between p-4 bg-gray-50/50 border border-gray-100 rounded-xl hover:border-gray-200 hover:bg-gray-50/90 transition-all duration-150 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="shrink-0">
                      {isDone ? (
                        <CheckCircle2 size={16} className="text-emerald-500" />
                      ) : isInProgress ? (
                        <Clock size={16} className="text-blue-500 animate-pulse" />
                      ) : (
                        <AlertCircle size={16} className="text-amber-500" />
                      )}
                    </div>
                    <div>
                      <h4 className={`text-sm font-semibold transition-colors text-gray-900 group-hover:text-[#0a6c5f] ${isDone ? 'line-through text-gray-400' : ''}`}>
                        {task.title}
                      </h4>
                      <span className={`text-[9px] font-bold tracking-wide uppercase block mt-0.5 ${task.priority.includes('HIGH') ? 'text-red-500' : task.priority.includes('MEDIUM') ? 'text-amber-600' : 'text-gray-400'}`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>

                  <div className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-md border ${
                    isDone ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                    isInProgress ? 'bg-blue-50 text-blue-700 border-blue-100' :
                    'bg-amber-50 text-amber-700 border-amber-100'
                  }`}>
                    {task.status}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COMPONENT */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-gray-200/70 rounded-2xl p-6 shadow-3xs">
            <div className="border-b border-gray-50 pb-4 mb-4">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Encrypted Records</span>
              <h3 className="text-base font-bold text-gray-900 font-serif">Handover Guide</h3>
            </div>

            <div className="space-y-2.5">
              <a href="#sop" onClick={(e) => openDocument(e, 'SOP')} className="flex items-center justify-between p-3.5 bg-gray-50/50 border border-gray-100 rounded-xl hover:border-gray-200 hover:bg-gray-50 transition-all duration-150 group">
                <div className="flex items-center gap-3 text-gray-600">
                  <FileText size={15} className="text-gray-400 group-hover:text-[#0a6c5f] transition-colors" />
                  <span className="text-xs font-semibold text-gray-800">Standard Operating Procedure</span>
                </div>
                <ArrowUpRight size={13} className="text-gray-300 group-hover:text-gray-400 transition-colors" />
              </a>

              <a href="#contacts" onClick={(e) => openDocument(e, 'Contacts')} className="flex items-center justify-between p-3.5 bg-gray-50/50 border border-gray-100 rounded-xl hover:border-gray-200 hover:bg-gray-50 transition-all duration-150 group">
                <div className="flex items-center gap-3 text-gray-600">
                  <FileText size={15} className="text-gray-400 group-hover:text-[#0a6c5f] transition-colors" />
                  <span className="text-xs font-semibold text-gray-800">Emergency Contact List</span>
                </div>
                <ArrowUpRight size={13} className="text-gray-300 group-hover:text-gray-400 transition-colors" />
              </a>

              <a href="#credentials" onClick={(e) => openDocument(e, 'Credentials')} className="flex items-center justify-between p-3.5 bg-gray-50/50 border border-gray-100 rounded-xl hover:border-gray-200 hover:bg-gray-50 transition-all duration-150 group">
                <div className="flex items-center gap-3 text-gray-600">
                  <Key size={15} className="text-gray-400 group-hover:text-[#0a6c5f] transition-colors" />
                  <span className="text-xs font-semibold text-gray-800">Bank Account Credentials</span>
                </div>
                <ArrowUpRight size={13} className="text-gray-300 group-hover:text-gray-400 transition-colors" />
              </a>
            </div>
          </div>

          <div className="bg-white border border-gray-200/70 rounded-2xl p-6 shadow-3xs">
            {isEditingProfile ? (
              <form onSubmit={handleSaveNomineeProfile} className="space-y-4 animate-in fade-in duration-200">
                <div className="flex justify-between items-center border-b border-gray-50 pb-3 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Update Legal Proxy</h4>
                  <button type="button" onClick={() => setIsEditingProfile(false)} className="text-gray-400 hover:text-gray-600"><X size={14} /></button>
                </div>
                
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Proxy Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="e.g. Elena Rostova"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:border-[#0a6c5f] text-xs text-gray-800 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Email Pathway</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="e.g. elena@vault.io"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:border-[#0a6c5f] text-xs text-gray-800 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Call Route</label>
                    <input
                      type="text"
                      name="phone"
                      required
                      placeholder="+1555..."
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:border-[#0a6c5f] text-xs text-gray-800 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Relationship</label>
                    <input
                      type="text"
                      name="relationship"
                      required
                      placeholder="e.g. Proxy"
                      value={formData.relationship}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200/70 rounded-xl focus:outline-none focus:border-[#0a6c5f] text-xs text-gray-800 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 px-4 py-2 bg-[#0a6c5f] hover:bg-[#08564b] text-white text-xs font-bold tracking-wider uppercase rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5"
                >
                  <Save size={12} /> Save Identity Registry
                </button>
              </form>
            ) : (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="flex justify-between items-center border-b border-gray-50 pb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Identity Alignment</h4>
                  <button 
                    onClick={() => setIsEditingProfile(true)}
                    className="text-[11px] font-bold text-[#0a6c5f] bg-teal-50 hover:bg-teal-100/70 px-2.5 py-1 rounded-lg border border-teal-100/40 transition-colors flex items-center gap-1 uppercase"
                  >
                    <Edit3 size={11} /> Assign Profile
                  </button>
                </div>

                {nominee ? (
                  <div className="space-y-3 text-xs">
                    <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl flex items-center gap-2.5 font-semibold text-gray-900">
                      <div className="w-6 h-6 bg-teal-50 text-[#0a6c5f] text-[11px] font-bold rounded-full flex items-center justify-center border border-teal-100/40">
                        {nominee.name ? nominee.name[0].toUpperCase() : 'N'}
                      </div>
                      <span>{nominee.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500 font-mono pl-1"><Mail size={12} /> <span>{nominee.email}</span></div>
                    <div className="flex items-center gap-2 text-gray-500 font-mono pl-1"><Phone size={12} /> <span>{nominee.phone}</span></div>
                  </div>
                ) : (
                  <div className="text-center py-4 border border-dashed border-gray-100 rounded-xl text-xs text-gray-400 italic">
                    No beneficiary profile configured in the active state partition.
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* 4. SECURE DOCUMENT VIEWER MODAL */}
      {activeDocument && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 transition-opacity">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 relative animate-in fade-in zoom-in-95 duration-150">
            <button 
              onClick={() => setActiveDocument(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors bg-gray-50 rounded-full p-1.5"
            >
              <X size={16} />
            </button>
            
            <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-4 pr-8">
              <Lock className="text-[#0a6c5f]" size={20} />
              <h2 className="text-lg font-bold text-gray-900 font-serif">Secure Vault Decryption</h2>
            </div>

            <div className="bg-gray-50/80 border border-gray-200/60 rounded-xl p-5 text-xs text-gray-700 font-mono leading-relaxed h-64 overflow-y-auto">
              {activeDocument === 'SOP' && (
                 <div className="space-y-4">
                   <h3 className="font-bold text-gray-900 text-sm border-b border-gray-200 pb-2">Standard Operating Procedure (SOP)</h3>
                   <p>1. Initiate lockdown protocol upon confirmation of emergency state.</p>
                   <p>2. Verify identity through designated secondary channel (Call Route).</p>
                   <p>3. Access primary clearing nodes and halt outgoing transactions.</p>
                   <p>4. Refer to Legal Counsel contact in Appendix A before asset liquidation.</p>
                   <p className="text-gray-400 italic mt-4">[End of Document Stream]</p>
                 </div>
              )}
              {activeDocument === 'Contacts' && (
                 <div className="space-y-4">
                   <h3 className="font-bold text-gray-900 text-sm border-b border-gray-200 pb-2">Emergency Contact Matrix</h3>
                   <div className="grid grid-cols-2 gap-4">
                     <div>
                       <strong className="block text-gray-900">Legal Representation</strong>
                       <span>Sarah Jenkins, Esq.</span><br/>
                       <span>+1 (555) 019-2044</span>
                     </div>
                     <div>
                       <strong className="block text-gray-900">Systems Architect</strong>
                       <span>David Chen</span><br/>
                       <span>+1 (555) 012-9932</span>
                     </div>
                   </div>
                   <p className="text-gray-400 italic mt-4">[End of Document Stream]</p>
                 </div>
              )}
              {activeDocument === 'Credentials' && (
                 <div className="space-y-4">
                   <h3 className="font-bold text-gray-900 text-sm border-b border-gray-200 pb-2">Bank Account Access (Redacted)</h3>
                   <div className="bg-red-50 text-red-700 border border-red-100 p-3 rounded-lg mb-4">
                     <strong>WARNING:</strong> Full credentials will only decrypt upon verifiable confirmation of Emergency Execution Status.
                   </div>
                   <p><strong>Primary Operating Account:</strong> **** **** **** 4892</p>
                   <p><strong>Routing Number:</strong> 021000021</p>
                   <p><strong>Institution:</strong> Global Clearing Bank</p>
                   <p className="text-gray-400 italic mt-4">[End of Document Stream]</p>
                 </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
               <button 
                 onClick={() => setActiveDocument(null)} 
                 className="px-5 py-2.5 bg-gray-900 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-gray-800 transition-colors shadow-xs"
               >
                 Close Secure Viewer
               </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER VERIFICATION */}
      <div className="mt-12 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center justify-center gap-1.5">
        <ShieldCheck size={12} className="text-[#0a6c5f]" /> Continuity Control Framework Node // Registry Operations Verified.
      </div>

    </div>
  );
}