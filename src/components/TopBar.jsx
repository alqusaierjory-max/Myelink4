import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MoreHorizontal, Bell, Globe } from 'lucide-react';
import { getNotifications, getUser } from '../utils/storage';
import { useLanguage } from '../contexts/LanguageContext';

export default function TopBar({ title = "Myelink", showBack = false, showNotification = true }) {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const { language, toggleLanguage, isRTL } = useLanguage();

  useEffect(() => {
    const user = getUser();
    if (user && showNotification) {
      const notifs = getNotifications();
      setUnreadCount(notifs.filter(n => !n.read).length);
    }
  }, [showNotification]);

  return (
    <div className="flex items-center justify-between px-4 py-4 bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-msGray h-16 shrink-0 transition-all duration-300">
      <div className="flex items-center gap-2">
        {showBack ? (
          <button 
            onClick={() => navigate(-1)} 
            className="w-9 h-9 flex items-center justify-center rounded-xl border border-msGray text-msDarkGray hover:bg-msGray transition-colors"
          >
            {isRTL ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        ) : (
          <button 
            onClick={toggleLanguage}
            className="w-9 h-9 flex items-center justify-center rounded-xl border border-msGray text-msDarkGray hover:bg-msGray transition-colors relative"
            title={language === 'ar' ? 'English' : 'العربية'}
          >
            <Globe size={18} />
            <span className="absolute -bottom-1 -right-1 bg-msOrange text-white text-[7px] font-black px-1 rounded-sm border border-white uppercase">
              {language === 'ar' ? 'en' : 'ar'}
            </span>
          </button>
        )}
      </div>

      <div className="flex-1 flex items-center justify-center">
        {title === "Myelink" ? (
          <img src="/logo.png" alt="Myelink" className="h-8 w-auto object-contain" />
        ) : (
          <h1 className="text-xl font-black text-msText tracking-tight">{title}</h1>
        )}
      </div>
      
      <div className="w-10 h-10 flex items-center justify-center">
        {showNotification ? (
          <button 
            onClick={() => navigate('/notifications')} 
            className="relative w-9 h-9 flex items-center justify-center rounded-xl border border-msGray text-msDarkGray hover:bg-msGray transition-colors shadow-sm active:scale-95"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-msOrange text-white text-[8px] font-black rounded-full border-2 border-white flex items-center justify-center animate-bounce">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        ) : (
          <div className="w-9 h-9 flex items-center justify-center">
             {/* Spacer */}
          </div>
        )}
      </div>
    </div>
  );
}
