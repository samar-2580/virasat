// src/components/landing/Navbar.jsx
import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';

export const Navbar = () => {
  return (
    <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 sm:px-8 py-4 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 text-[#0F766E] font-bold text-2xl">
        <ShieldAlert size={28} /> Virasat
      </Link>
      
      <div className="hidden md:flex gap-8 text-sm font-medium text-gray-600">
        <a href="#features" className="hover:text-[#0F766E]">Features</a>
        <a href="#about" className="hover:text-[#0F766E]">About</a>
        <a href="#contact" className="hover:text-[#0F766E]">Contact</a>
      </div>

      <div className="flex gap-4">
        <Link to="/login">
          <Button>Get Started</Button>
        </Link>
      </div>
    </nav>
  );
};