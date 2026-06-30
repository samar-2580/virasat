// src/components/ui/SectionTitle.jsx
import { motion } from 'framer-motion';

export const SectionTitle = ({ title, subtitle }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }} 
    whileInView={{ opacity: 1, y: 0 }} 
    viewport={{ once: true }} 
    className="text-center mb-16"
  >
    <h2 className="text-4xl md:text-5xl font-bold text-[#111827] mb-6 tracking-tight">
      {title}
    </h2>
    {subtitle && (
      <p className="text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
        {subtitle}
      </p>
    )}
  </motion.div>
);