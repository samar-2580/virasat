// src/components/ui/Button.jsx
import { motion } from 'framer-motion';

export const Button = ({ 
  children, 
  variant = "primary", 
  className = "", 
  ...props 
}) => {
  const baseStyles = "px-8 py-3 rounded-full font-semibold transition-all duration-300 flex items-center justify-center gap-2 text-sm";
  
  const variants = {
    primary: "bg-[#0F766E] text-white hover:bg-[#0d635c] shadow-lg shadow-[#0F766E]/20 hover:shadow-xl",
    outline: "border border-gray-200 text-gray-700 hover:border-[#0F766E] hover:text-[#0F766E] hover:bg-gray-50"
  };

  return (
    <motion.button 
      whileHover={{ scale: 1.02 }} 
      whileTap={{ scale: 0.98 }} 
      className={`${baseStyles} ${variants[variant]} ${className}`} 
      {...props}
    >
      {children}
    </motion.button>
  );
};