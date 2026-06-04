import React, { useState, useEffect } from 'react';
import TopBar from '../components/TopBar';
import SkeletonCard from '../components/SkeletonCard';
import { Bell, Calendar, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { getNotifications, markNotificationRead } from '../utils/storage';
import { useLanguage } from '../contexts/LanguageContext';

export default function Notifications() {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const { t, isRTL } = useLanguage();

  useEffect(() => {
    setTimeout(() => {
      setNotifications(getNotifications().reverse());
      setLoading(false);
    }, 800);
  }, []);

  const handleRead = (id) => {
    markNotificationRead(id);
    setNotifications(getNotifications().reverse());
  };

  const getRelativeTime = (isoString) => {
    const diff = Date.now() - new Date(isoString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return t('notifications.now');
    if (minutes < 60) return t('notifications.minutes_ago').replace('{count}', minutes);
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return t('notifications.hours_ago').replace('{count}', hours);
    return t('notifications.days_ago').replace('{count}', Math.floor(hours / 24));
  };

  const getIcon = (type) => {
    switch(type) {
      case 'Decline Alert': return <AlertTriangle className="text-red-500" size={24} />;
      case 'Stability Update': return <Info className="text-msOrange" size={24} />;
      default: return <Bell className="text-msOrange" size={24} />;
    }
  };

  return (
    <div className={`flex flex-col h-full bg-white relative ${isRTL ? 'rtl text-right' : 'ltr text-left'}`}>
      <TopBar title={t('common.notifications')} showBack={true} showNotification={false} />
      
      <div className="flex-1 overflow-y-auto px-6 py-8 hide-scrollbar">
        {loading ? (
          <div className="flex flex-col gap-4">
             <div className="h-24 bg-msGray rounded-[32px] animate-pulse"></div>
             <div className="h-24 bg-msGray rounded-[32px] animate-pulse"></div>
             <div className="h-24 bg-msGray rounded-[32px] animate-pulse"></div>
          </div>
        ) : notifications.length === 0 ? (
     <div className="flex flex-col items-center justify-center h-full text-center p-8 ">
            <div className="w-24 h-24 bg-msGray rounded-[40px] flex items-center justify-center text-msDarkGray mb-6">
              <Bell size={40} strokeWidth={1.5} />
            </div>
            <h3 className="text-2xl font-black text-msText mb-3">{t('notifications.no_notifications')}</h3>
            <p className="text-msDarkGray font-bold leading-relaxed px-4">{t('notifications.subtitle')}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4 animate-in slide-in-from-bottom-8 duration-500">
            {notifications.map(n => (
              <div 
                key={n.id} 
                onClick={() => handleRead(n.id)}
                className={`flex items-start gap-4 p-5 rounded-[32px] border-2 transition-all cursor-pointer active:scale-[0.98] ${
                  n.read ? 'bg-white border-msGray' : 'bg-msOrangeLight/30 border-msOrange shadow-sm'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                   n.read ? 'bg-msGray' : 'bg-white shadow-sm'
                }`}>
                   {getIcon(n.type)}
                </div>
                <div className="flex-1">
                  <p className={`text-sm leading-relaxed mb-1.5 ${isRTL ? 'text-right' : 'text-left'} ${n.read ? 'text-msDarkGray font-bold' : 'text-msText font-black'}`}>
                    {n.message}
                  </p>
                  <p className={`text-[10px] font-black text-msDarkGray uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>{getRelativeTime(n.timestamp)}</p>
                </div>
                {!n.read && (
                   <div className="w-2.5 h-2.5 bg-msOrange rounded-full shadow-lg shadow-msOrange/20 mt-2 shrink-0"></div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
