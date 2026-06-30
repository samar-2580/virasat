// src/components/landing/Hero.jsx
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const Hero = () => (
  <section className="pt-40 pb-24 px-8 text-center bg-[#FAFAFA]">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Badge>AI-Powered Business Continuity Platform</Badge>
      <h1 className="text-6xl md:text-7xl font-black text-[#111827] mt-8 mb-8 tracking-tight">
        Protect Your Business <br /> <span className="text-[#0F766E]">Beyond Yourself.</span>
      </h1>
      <p className="text-xl text-gray-500 mb-12 max-w-2xl mx-auto leading-relaxed">
        Virasat empowers MSME owners to secure their operations, organize assets, 
        and ensure a seamless handover to nominees in critical times.
      </p>
      <div className="flex gap-4 justify-center">
        <Link to="/login">
          <Button>Get Started</Button>
        </Link>
      </div>
    </motion.div>
  </section>
);