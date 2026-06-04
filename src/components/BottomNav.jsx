import React from 'react';
import { Home, ClipboardList, TrendingUp, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const navItems = [
    { path: '/dashboard', label: t('common.home'), icon: Home },
    { path: '/progress', label: t('common.tests'), icon: ClipboardList, activePaths: ['/select-tests', '/test/shape', '/test/mobility', '/test/pinching', '/chatbot', '/progress', '/analysis'] },
    { path: '/profile', label: t('common.profile'), icon: User },
  ];

  return (
    <div className="flex items-center justify-around px-2 py-3 bg-white border-t border-msGray sticky bottom-0 z-10 w-full mt-auto shadow-[0_-4px_15px_rgba(0,0,0,0.02)]">
      {navItems.map((item) => {
        const isActive = item.activePaths 
          ? item.activePaths.some(p => location.pathname.includes(p)) 
          : location.pathname.includes(item.path);
        
        const Icon = item.icon;
        
        return (
          <button 
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl min-w-[64px] transition-all ${isActive ? 'text-msOrange' : 'text-msDarkGray hover:text-msOrange'}`}
          >
            <div className={`transition-all duration-300 ${isActive ? 'scale-110' : ''}`}>
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            </div>
            <span className={`text-[10px] sm:text-xs transition-all ${isActive ? 'font-bold' : 'font-medium'}`}>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
