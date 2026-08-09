// src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Shield, ShieldAlert, ArrowRight, Lock, Mail, User } from 'lucide-react';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      if (isRegister) {
        // --- REGISTRATION PIPELINE ---
        await api.auth.register({ 
          name: name,
          email: email, 
          password: password 
        });
        
        setSuccessMessage('Account created successfully! You can now sign in.');
        setIsRegister(false);
        setName('');
        setPassword('');
      } else {
        // --- LOGIN PIPELINE ---
        // FastAPI OAuth2 expects URL-Encoded Form Data keys ('username' and 'password')
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);

        const response = await api.auth.login(formData, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        });

        if (response.data?.access_token) {
          // Store the JWT token securely in localStorage for authentication persistence
          localStorage.setItem('virasat_token', response.data.access_token);
          localStorage.setItem('user', JSON.stringify({ email }));
          navigate('/dashboard');
        } else {
          setError('Authentication failed. No access token returned.');
        }
      }
    } catch (err) {
      console.error('--- FULL API ERROR ---', err);
      
      if (!err.response) {
        setError('Network error: Cannot reach backend server. Check your connection.');
        return;
      }

      const backendDetail = err.response?.data?.detail;
      // Handle structured FastAPI 422 Validation Arrays gracefully
      if (Array.isArray(backendDetail)) {
        const validationErrors = backendDetail
          .map(e => `${e.loc[e.loc.length - 1]}: ${e.msg}`)
          .join(', ');
        setError(`Validation Error: ${validationErrors}`);
      } else {
        setError(backendDetail || 'An authentication processing error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFBFD] flex flex-col justify-between font-sans antialiased selection:bg-teal-100">
      
      {/* 1. TOP ENTERPRISE HEADER */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <Shield size={24} className="text-[#0a6c5f]" />
          <span className="font-serif font-bold text-2xl text-gray-900 tracking-tight">
            Virasat
          </span>
        </div>

        {/* HIGH-VISIBILITY EMERGENCY GATEWAY LINK */}
        <Link
          to="/emergency-portal"
          className="group flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50/80 hover:bg-red-100/80 border border-red-200/70 rounded-xl transition-all duration-150 shadow-2xs"
        >
          <ShieldAlert size={15} className="shrink-0 transition-transform group-hover:scale-110" />
          <span>Emergency Portal</span>
        </Link>
      </header>

      {/* 2. CENTERED AUTH CARD */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white border border-gray-200/80 rounded-[2.2rem] p-5 sm:p-8 lg:p-10 shadow-xl shadow-gray-200/40">
          
          {/* Card Title */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-serif font-bold text-gray-900 tracking-tight">
              {isRegister ? 'Create an account' : 'Welcome back'}
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-2">
              {isRegister ? 'Sign up to protect your business continuity' : 'Sign in to manage your business continuity'}
            </p>
          </div>

          {/* Feedback Messages */}
          {successMessage && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold rounded-2xl leading-relaxed">
              {successMessage}
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-xs font-semibold rounded-2xl leading-relaxed">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <User size={13} className="text-[#0a6c5f]" /> Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={isRegister}
                  placeholder="John Doe"
                  className="w-full px-4 py-3 bg-gray-50/80 border border-gray-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] transition-all text-sm font-medium text-gray-900 placeholder:text-gray-400"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                <Mail size={13} className="text-[#0a6c5f]" /> Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full px-4 py-3 bg-gray-50/80 border border-gray-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] transition-all text-sm font-medium text-gray-900 placeholder:text-gray-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                <Lock size={13} className="text-[#0a6c5f]" /> Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-gray-50/80 border border-gray-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0a6c5f]/20 focus:border-[#0a6c5f] transition-all text-sm font-medium text-gray-900 placeholder:text-gray-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0a6c5f] hover:bg-[#075349] text-white text-sm font-bold tracking-wide py-3.5 rounded-xl shadow-lg shadow-teal-900/10 transition-all cursor-pointer disabled:opacity-50 mt-2 flex items-center justify-center gap-2"
            >
              {loading ? (
                'Processing...'
              ) : (
                <>
                  <span>{isRegister ? 'Register Account' : 'Sign In'}</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          {/* Register/Login Toggle */}
          <div className="text-center mt-6 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
                setSuccessMessage('');
              }}
              className="text-xs font-semibold text-[#0a6c5f] hover:underline cursor-pointer"
            >
              {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Register"}
            </button>
          </div>

        </div>
      </main>

      {/* 3. FOOTER */}
      <footer className="py-6 text-center text-[11px] font-medium text-gray-400 shrink-0">
        Virasat Enterprise Continuity Suite • Encrypted Vault Access
      </footer>

    </div>
  );
}