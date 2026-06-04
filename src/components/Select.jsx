import React from 'react';
import { ChevronDown } from 'lucide-react';

export default function Select({ label, icon, options, error, isValid, ...props }) {
  let borderClass = 'border-msGray focus:border-msOrange focus:ring-msOrange';
  if (error) borderClass = 'border-msRed focus:border-msRed focus:ring-msRed';
  else if (isValid) borderClass = 'border-green-500 focus:border-green-500 focus:ring-green-500';

  return (
    <div className="flex flex-col gap-1 w-full relative">
      {label && <label className="text-sm font-bold text-msText">{label}</label>}
      <div className="relative">
        {icon && <div className={`absolute left-4 top-1/2 -translate-y-1/2 z-10 ${error ? 'text-msRed' : isValid ? 'text-green-500' : 'text-msDarkGray'}`}>{icon}</div>}
        <select 
          className={`appearance-none w-full bg-msGray/20 border rounded-xl py-3 px-4 focus:outline-none focus:ring-1 transition-all ${icon ? 'pl-11' : ''} ${borderClass}`}
          {...props}
        >
          {options.map((opt, i) => (
            <option key={i} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-msDarkGray pointer-events-none">
          <ChevronDown size={20} />
        </div>
      </div>
      {error && <span className="text-xs text-msRed mt-0.5">{error}</span>}
    </div>
  );
}
