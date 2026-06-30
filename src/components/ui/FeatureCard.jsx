// src/components/ui/FeatureCard.jsx
import { motion } from 'framer-motion';

export const FeatureCard = ({ icon: Icon, title, description }) => (
  <motion.div 
    whileHover={{ y: -8 }} 
    className="p-8 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300"
  >
    <div className="w-12 h-12 rounded-2xl bg-[#0F766E]/5 flex items-center justify-center text-[#0F766E] mb-6">
      <Icon size={24} />
    </div>
    <h3 className="text-xl font-bold text-[#111827] mb-3">{title}</h3>
    <p className="text-gray-500 leading-relaxed">{description}</p>
  </motion.div>
);