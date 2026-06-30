// src/pages/AIMemory.jsx
import { useState, useEffect } from 'react';
import { Mic, MicOff, BrainCircuit, CheckCircle2, History, Send, Loader2 } from 'lucide-react';
import { getMemories, processVoiceMemory } from '../services/aiService';

export default function AIMemory() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [memories, setMemories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadMemories = async () => {
      const data = await getMemories();
      setMemories(data);
      setIsLoading(false);
    };
    loadMemories();
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
    } else {
      setTranscript(''); // Clear previous when starting new
      setIsRecording(true);
      // Simulate real-time speech-to-text typing
      const dummySpeech = "Gupta traders just dropped off the returned PVC pipes. Add 12 pieces back to inventory.";
      let i = 0;
      const interval = setInterval(() => {
        setTranscript(dummySpeech.substring(0, i));
        i++;
        if (i > dummySpeech.length) {
          clearInterval(interval);
          setIsRecording(false);
        }
      }, 50);
    }
  };

  const handleProcess = async () => {
    if (!transcript) return;
    
    setIsProcessing(true);
    try {
      const newMemory = await processVoiceMemory(transcript);
      setMemories([newMemory, ...memories]);
      setTranscript('');
    } catch (error) {
      console.error("AI Processing failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] w-full items-center justify-center bg-[#F5F7FA]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#4338CA]"></div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 bg-[#F5F7FA] min-h-[calc(100vh-4rem)] font-['Inter']">
      
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
          <BrainCircuit size={28} className="text-[#4338CA]" />
          AI Memory
        </h1>
        <p className="text-gray-500 mt-1 text-sm">Speak your business updates. The AI will structure and save them securely.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Input UI */}
        <div className="flex flex-col gap-6">
          <div className="bg-white rounded-[20px] p-8 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-50 flex flex-col items-center text-center">
            
            {/* Microphone Button */}
            <button 
              onClick={toggleRecording}
              disabled={isProcessing}
              className={`relative flex items-center justify-center w-24 h-24 rounded-full mb-6 transition-all duration-300 ${
                isRecording 
                  ? 'bg-red-100 text-red-600 scale-110 shadow-lg' 
                  : 'bg-[#4338CA]/10 text-[#4338CA] hover:bg-[#4338CA]/20 hover:scale-105'
              } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isRecording && (
                <span className="absolute inset-0 rounded-full border-4 border-red-200 animate-ping opacity-75"></span>
              )}
              {isRecording ? <MicOff size={32} /> : <Mic size={32} />}
            </button>
            
            <h3 className="text-lg font-bold text-gray-900">
              {isRecording ? "Listening..." : "Tap to Speak"}
            </h3>
            <p className="text-sm text-gray-500 mt-1 max-w-xs">
              Log payments, low stock, or instructions for your nominee.
            </p>

            {/* Transcript Box */}
            <div className="w-full mt-8 text-left">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Live Transcript</label>
              <div className={`w-full min-h-[120px] p-4 bg-gray-50 border rounded-xl text-gray-700 text-sm transition-colors ${isRecording ? 'border-[#4338CA]/30 bg-[#4338CA]/5' : 'border-gray-200'}`}>
                {transcript || <span className="text-gray-400 italic">Your speech will appear here...</span>}
              </div>
            </div>

            <button 
              onClick={handleProcess}
              disabled={!transcript || isProcessing || isRecording}
              className={`mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${
                transcript && !isProcessing && !isRecording
                  ? 'bg-[#4338CA] text-white hover:bg-[#3730a3] shadow-md'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isProcessing ? (
                <><Loader2 size={18} className="animate-spin" /> Extracting Data...</>
              ) : (
                <><Send size={18} /> Save to Memory</>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Memory History */}
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
            <History size={16} /> Recent Memories
          </h2>
          <div className="space-y-4">
            {memories.map((memory) => (
              <div key={memory.id} className="bg-white rounded-[20px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-50 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#4338CA]"></div>
                
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-medium text-gray-400">{memory.date}</span>
                  <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#16A34A] bg-green-50 px-2 py-1 rounded-md">
                    <CheckCircle2 size={12} /> Structured
                  </span>
                </div>
                
                <p className="text-gray-800 text-sm italic mb-4">"{memory.transcript}"</p>
                
                <div className="bg-gray-50 rounded-xl p-3 grid grid-cols-2 gap-y-2 gap-x-4">
                  {memory.extractedData.map((data, index) => (
                    <div key={index}>
                      <span className="block text-[10px] uppercase font-semibold text-gray-400">{data.label}</span>
                      <span className="text-xs font-medium text-gray-900">{data.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}