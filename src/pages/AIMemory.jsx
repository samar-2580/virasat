// src/pages/AiMemory.jsx
import { useState, useRef, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { 
  Bot, Mic, MicOff, Send, 
  CheckCircle2, Sparkles, RefreshCw, AlertCircle, Clock, Database, Server
} from 'lucide-react';

export default function AiMemory() {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true); 
  const [errorMessage, setErrorMessage] = useState('');
  const [feed, setFeed] = useState([]);

  const recognitionRef = useRef(null);

  const fetchMemoryData = useCallback(async () => {
    try {
      const feedRes = await api.memory.getFeed();

      if (feedRes.data) {
        const rawFeed = Array.isArray(feedRes.data) 
          ? feedRes.data 
          : feedRes.data.memories || feedRes.data.feed || [];

        const formattedFeed = rawFeed.map((item, idx) => ({
          id: item.id || idx,
          timestamp: item.created_at 
            ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: item.raw_text || item.prompt || item.context || item.text || 'Operational memory logged',
          detail: item.detail || item.summary || item.response || 'Successfully processed and committed to memory.'
        }));

        setFeed(formattedFeed);
      }
    } catch (err) {
      console.error("Failed to load initial memory context:", err);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const initLoad = async () => {
      await fetchMemoryData();
      if (isMounted) setIsLoadingInitial(false); 
    };
    initLoad();
    return () => { isMounted = false; };
  }, [fetchMemoryData]);

  const handleSyncEngine = async () => {
    setIsLoadingInitial(true);
    setErrorMessage('');
    await fetchMemoryData();
    setIsLoadingInitial(false);
  };

  // --- UPGRADED, HIGH-ACCURACY SPEECH ENGINE ---
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN'; 
      recognition.continuous = true; 
      
      // CRITICAL FIX: Turned off interim results. 
      // It will now wait for you to pause speaking before guessing words, massively reducing hallucinations.
      recognition.interimResults = false; 

      recognition.onstart = () => setIsListening(true);
      
      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          setInputText((prev) => prev ? `${prev} ${finalTranscript.trim()}` : finalTranscript.trim());
        }
      };

      recognition.onerror = (event) => {
        if (event.error !== 'no-speech') {
          console.error("Speech recognition error:", event.error);
          setIsListening(false);
        }
      };

      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please type your command.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setErrorMessage('');
      recognitionRef.current.start();
    }
  };

  // --- API SUBMISSION WITH TIMEOUT SAFEGUARDS ---
  const handleCommitMemory = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || isProcessing) return;

    setIsProcessing(true);
    setErrorMessage('');

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const textToSubmit = inputText.trim();

    try {
      // Added a manual AbortController to prevent 3-minute hangs if the backend dies
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 Second Timeout

      // Make sure your api.js can accept axios config if needed, otherwise this uses standard fetch principles.
      const response = await api.memory.process(textToSubmit, { signal: controller.signal });
      clearTimeout(timeoutId);

      const data = response.data;

      const newFeedItem = {
        id: data.id || Date.now(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: textToSubmit,
        detail: data.detail || data.message || data.summary || "Successfully processed and committed to memory."
      };

      setFeed(prev => [newFeedItem, ...prev]);
      setInputText('');

    } catch (error) {
      if (error.name === 'CanceledError' || error.code === 'ECONNABORTED' || error.message.includes('abort')) {
        setErrorMessage("Backend Timeout: The server took too long to process the AI request. Please check the backend logs.");
      } else {
        let detail = error.response?.data?.detail || error.response?.data?.message || "Backend server failed to process request.";
        if (typeof detail !== 'string') {
          detail = JSON.stringify(detail);
        }
        setErrorMessage(`Backend Error: ${detail}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 animate-in fade-in duration-300">
      
      {/* HEADER SECTION */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={14} className="text-[#0a6c5f]" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#0a6c5f] bg-teal-50 border border-teal-100 px-2.5 py-0.5 rounded-full">
              System Continuity Logic
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-gray-900 tracking-tight">AI Knowledge Memory</h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">
            Commit unstructured business logic, payment updates, or inventory rules into the structured matrix.
          </p>
        </div>

        <button 
          onClick={handleSyncEngine}
          disabled={isLoadingInitial}
          className="self-start sm:self-auto bg-white hover:bg-gray-50 text-gray-600 text-xs font-bold px-4 py-2.5 rounded-xl border border-gray-200/80 shadow-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw size={14} className={isLoadingInitial ? "animate-spin text-[#0a6c5f]" : ""} /> 
          Sync Engine
        </button>
      </div>

      {/* MAIN TWO-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* LEFT COLUMN: Memory Stream */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Database size={16} className="text-gray-400" />
              <h2 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                Processed Intelligence Stream
              </h2>
            </div>
            <span className="text-[11px] font-medium text-gray-500 font-mono bg-gray-100 px-2 py-0.5 rounded-md">
              {feed.length} Active Records
            </span>
          </div>
          
          <div className="bg-white border border-gray-200/80 rounded-2xl shadow-sm min-h-[400px] flex flex-col overflow-hidden">
            {isLoadingInitial ? (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-20">
                <RefreshCw size={28} className="animate-spin text-[#0a6c5f] mb-3" />
                <p className="text-xs font-medium text-gray-500">Retrieving operational intelligence...</p>
              </div>
            ) : feed.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-20 px-6 text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-4 border border-gray-100">
                  <Bot size={32} className="text-gray-300" />
                </div>
                <p className="text-base font-serif font-bold text-gray-900 mb-1">No logic committed yet</p>
                <p className="text-sm text-gray-500 max-w-sm font-medium">
                  Use the command terminal to inject your first operational rule or transaction note.
                </p>
              </div>
            ) : (
              <div className="flex-1 p-6 space-y-5">
                {feed.map((item) => (
                  <div 
                    key={item.id} 
                    className="group p-5 bg-gray-50/50 hover:bg-white border border-gray-100 hover:border-[#0a6c5f]/30 rounded-2xl transition-all animate-in slide-in-from-top-2 duration-300 hover:shadow-sm"
                  >
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-2 text-emerald-600 font-bold text-[10px] uppercase tracking-wider bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100/50">
                        <CheckCircle2 size={12} /> Successfully Processed
                      </div>
                      <span className="text-[11px] font-bold text-gray-400 font-mono flex items-center gap-1.5">
                        <Clock size={11} /> {item.timestamp}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-gray-900 mb-2 leading-relaxed">
                      "{item.text}"
                    </p>
                    <div className="bg-white p-3.5 rounded-xl border border-gray-100 shadow-sm">
                      <p className="text-[12px] font-mono text-gray-600 leading-relaxed">
                        <span className="text-gray-400 select-none mr-2">↳</span>
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Command Terminal (Sticky) */}
        <div className="lg:col-span-1 lg:sticky top-8 space-y-6">
          <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-5 flex items-center justify-between">
              <span>Inject Context</span>
              <Server size={16} className="text-[#0a6c5f]" />
            </h3>

            {errorMessage && (
              <div className="mb-5 p-3.5 bg-red-50 border border-red-100 text-red-600 text-[11px] font-semibold rounded-xl flex items-start gap-2 leading-relaxed">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span className="break-all">{errorMessage}</span>
              </div>
            )}
            
            <form onSubmit={handleCommitMemory}>
              <div className="mb-4">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
                  Input Raw Logic
                </label>
                <div className="relative">
                  <textarea
                    required
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="e.g., Log a ₹500 payment from Sharma Hardware..."
                    className="w-full h-32 p-4 pr-12 bg-gray-50/80 border border-gray-200/80 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] transition-all resize-none leading-relaxed"
                  />
                  
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`absolute right-3 top-3 p-2 rounded-lg transition-all cursor-pointer ${
                      isListening 
                        ? 'bg-red-100 text-red-600 animate-pulse' 
                        : 'bg-white text-gray-400 border border-gray-200 hover:text-[#0a6c5f] hover:border-[#0a6c5f]/40 shadow-sm'
                    }`}
                    title={isListening ? "Stop voice recording" : "Start voice dictation"}
                  >
                    {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                  </button>
                </div>
                {isListening && (
                  <span className="text-[10px] font-bold text-red-600 animate-pulse mt-2 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-red-600 rounded-full"></span> Mic active (Speak and pause)
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={isProcessing || (!inputText.trim() && !isListening)}
                className="w-full bg-[#0a6c5f] hover:bg-[#08574c] text-white text-xs font-bold uppercase tracking-wider py-3.5 rounded-xl shadow-md shadow-[#0a6c5f]/10 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <><RefreshCw size={14} className="animate-spin" /> Awaiting Backend...</>
                ) : (
                  <><Send size={14} /> Commit Memory</>
                )}
              </button>
            </form>
          </div>

          <div className="bg-teal-50/50 border border-teal-100 rounded-2xl p-5 shadow-sm">
            <h4 className="text-[11px] font-bold text-[#0a6c5f] uppercase tracking-wider mb-2">
              System Note
            </h4>
            <p className="text-[11px] font-medium text-gray-600 leading-relaxed">
              Unstructured data processed through this terminal is strictly organized and committed to the secure continuity database for emergency access and standard operating procedures.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}