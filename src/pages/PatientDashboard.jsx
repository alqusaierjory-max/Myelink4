import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import Button from '../components/Button';
import { LineChart, Line, ResponsiveContainer, XAxis, Tooltip, Area, AreaChart } from 'recharts';
import { Bot, Play, X } from 'lucide-react';
import { getUser, getSessions } from '../utils/storage';
import { useLanguage } from '../contexts/LanguageContext';

export default function PatientDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUserData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [showTestModal, setShowTestModal] = useState(false);
  const { t, isRTL } = useLanguage();

  useEffect(() => {
    setTimeout(() => {
      const u = getUser();
      setUserData(u);
      setSessions(getSessions());
      setLoading(false);
    }, 500);
  }, []);

  const lastSession = sessions.length > 0 ? sessions[sessions.length - 1] : null;
  const chartData = sessions.length > 0 ? sessions.slice(-7).map((s, i) => ({
    name: `-${(sessions.length - i) * 10}`,
    score: s.pseudoEDSS
  })) : [
    { name: '-80', score: 4.5 },
    { name: '-70', score: 4.8 },
    { name: '-60', score: 5.2 },
    { name: '-50', score: 5.7 },
    { name: '-40', score: 5.1 },
    { name: '-30', score: 4.9 },
    { name: '-20', score: 4.8 },
    { name: '-10', score: 5.0 },
  ];

  return (
    <div className={`flex flex-col h-full bg-white relative ${isRTL ? 'rtl' : 'ltr'}`}>
      <TopBar title={t('dashboard.title')} showBack={false} showNotification={true} />
      
      <div className="flex-1 overflow-y-auto px-6 py-6 pb-24 hide-scrollbar animate-in fade-in duration-500">
        <h2 className={`text-xl font-bold text-msText mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('dashboard.title')}</h2>
        <p className={`text-msDarkGray font-medium mb-8 ${isRTL ? 'text-right' : 'text-left'}`}>{t('dashboard.chatbot_subtitle')}</p>

        {/* Chart Section */}
        <div className="relative h-48 w-full mb-12">
           <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 bg-black text-white text-[10px] px-3 py-1 rounded-md font-bold shadow-lg whitespace-nowrap">
             {t('dashboard.average')} 57%
           </div>
           <div className={`absolute top-12 ${isRTL ? 'right-2' : 'left-2'} text-msBlue font-bold text-xs`}>
             (+0.3)
           </div>
           <ResponsiveContainer width="100%" height="100%">
             <AreaChart data={chartData}>
               <defs>
                 <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="5%" stopColor="#007AFF" stopOpacity={0.1}/>
                   <stop offset="95%" stopColor="#007AFF" stopOpacity={0}/>
                 </linearGradient>
               </defs>
               <XAxis 
                 dataKey="name" 
                 fontSize={10} 
                 tickLine={false} 
                 axisLine={false} 
                 tick={{fill: '#4B5563', fontWeight: 600}} 
                 padding={{ left: 10, right: 10 }}
                 reversed={isRTL}
               />
               <Area 
                 type="monotone" 
                 dataKey="score" 
                 stroke="#007AFF" 
                 strokeWidth={4} 
                 fillOpacity={1} 
                 fill="url(#colorScore)" 
                 dot={{ fill: '#007AFF', r: 4, strokeWidth: 2, stroke: 'white' }}
                 activeDot={{ r: 6, fill: '#007AFF', stroke: 'white', strokeWidth: 2 }}
               />
             </AreaChart>
           </ResponsiveContainer>
        </div>

        {/* Last Test Info */}
        <div className={`${isRTL ? 'text-right' : 'text-left'} mb-12`}>
          <h3 className="text-lg font-black text-msText mb-4">{t('dashboard.last_test')}</h3>
          {lastSession ? (
            <div className="space-y-1">
              <p className="text-msDarkGray font-bold text-sm">{t('dashboard.drawing_test_spiral')} ({new Date(lastSession.date).toLocaleDateString()})</p>
              <p className="text-msDarkGray font-bold text-sm">
                {t('dashboard.result')}: {t('dashboard.good')} m {t('dashboard.edss_change')}:{t('dashboard.simple')}(+0.1)
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-msDarkGray font-bold text-sm">{t('dashboard.drawing_test_spiral')} (Feb 22, 2024)</p>
              <p className="text-msDarkGray font-bold text-sm">
                {t('dashboard.result')}: {t('dashboard.good')} m {t('dashboard.edss_change')}:{t('dashboard.simple')}(+0.1)
              </p>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-4 max-w-xs mx-auto">
          <Button onClick={() => navigate('/chatbot?mode=pretest')} className="rounded-2xl py-4 shadow-msOrange/20">
            {t('dashboard.start_new_test')}
          </Button>
        </div>
      </div>



      <BottomNav />
    </div>
  );
}
