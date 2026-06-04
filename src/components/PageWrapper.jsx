import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';

export default function PageWrapper({ children }) {
  const { isRTL } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15, ease: "linear" }}
      className="absolute inset-0 flex flex-col w-full h-full bg-white bg-msGray/20"
    >
      {children}
    </motion.div>
  );
}
