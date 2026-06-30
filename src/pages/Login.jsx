// src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowRight } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  // Using useState to track form inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    console.log("Logging in with:", email, password);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-6 font-['Inter']">
      <div className="w-full max-w-md bg-white p-8 rounded-[32px] shadow-xl border border-gray-100">
        <div className="flex items-center gap-2 text-[#0F766E] font-bold text-xl mb-8 justify-center">
          <ShieldAlert size={24} /> Virasat
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome back</h2>
        <p className="text-gray-500 mb-8">Enter your credentials to access your business.</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0F766E]/20 outline-none" 
              required 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0F766E]/20 outline-none" 
              required 
            />
          </div>
          <button type="submit" className="w-full flex items-center justify-center gap-2 bg-[#0F766E] text-white py-3.5 rounded-xl font-bold hover:bg-[#0d635c] transition-all">
            Sign In <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}