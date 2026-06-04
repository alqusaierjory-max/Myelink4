import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Input({ label, type = 'text', icon, action, error, isValid, className = '', ...props }) {
  const { isRTL } = useLanguage();
  
  let borderClass = 'border-msGray focus:border-msOrange focus:ring-msOrange/20';
  if (error) borderClass = 'border-msRed focus:border-msRed focus:ring-msRed/20';
  else if (isValid) borderClass = 'border-green-500 focus:border-green-500 focus:ring-green-500/20';

  return (
    <div className={`flex flex-col gap-1.5 w-full relative ${isRTL ? 'rtl font-sans' : 'ltr font-sans'}`}>
      {label && (
        <label className={`text-sm font-bold text-msText ${isRTL ? 'text-right' : 'text-left'} px-1`}>
          {label}
        </label>
      )}
      <div className="relative group">
        {icon && (
          <div className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 transition-colors duration-200 z-10 ${error ? 'text-msRed' : isValid ? 'text-green-500' : 'text-msDarkGray group-focus-within:text-msOrange'}`}>
            {icon}
          </div>
        )}
        
        <input 
          type={type}
          className={`
            w-full bg-msGray/10 border-2 rounded-2xl py-4 
            ${isRTL ? (icon ? 'pr-12' : 'pr-4') : (icon ? 'pl-12' : 'pl-4')}
            ${isRTL ? (action ? 'pl-12' : 'pl-4') : (action ? 'pr-12' : 'pr-4')}
            ${isRTL ? 'text-right' : 'text-left'}
            text-msText font-medium placeholder:text-msDarkGray/40
            focus:outline-none focus:ring-4 transition-all duration-300
            ${borderClass}
            ${className}
          `}
          {...props}
        />

        {action && (
          <div className={`absolute ${isRTL ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 z-10`}>
            {action}
          </div>
        )}
      </div>
      {error && (
        <span className={`text-xs font-bold text-msRed mt-1 px-1 flex items-center gap-1 ${isRTL ? 'justify-end' : 'justify-start'}`}>
          <span className="w-1 h-1 bg-msRed rounded-full"></span>
          {error}
        </span>
      )}
    </div>
  );
}
