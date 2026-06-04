import React, { useState, useEffect, useRef } from 'react';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from 'recharts';
import { Activity, ShieldAlert, ShieldCheck, TrendingUp, TrendingDown, Minus, Download, FileText, FileSpreadsheet } from 'lucide-react';
import { getSessions, getUser } from '../utils/storage';
import { useLanguage } from '../contexts/LanguageContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function ProgressHistory() {
  const { t, isRTL, language } = useLanguage();
  const [tab, setTab] = useState('monthly');
  const [sessions, setSessions] = useState([]);
  const printRef = useRef(null);
  const user = getUser();

  useEffect(() => {
    setSessions([...getSessions()].reverse());
  }, []);

  const chartData = getSessions().slice(-7).map((s, i) => ({
    name: `-${(getSessions().length - i) * 10}`,
    score: s.pseudoEDSS
  }));

  const handleDownloadCSV = () => {
    if (sessions.length === 0) return;
    
    // Headers
    const headers = t('history.csv_headers').split(',');
    
    // CSV rows
    const rows = sessions.map(s => {
      const date = new Date(s.date).toISOString().split('T')[0];
      const drawing = Math.round(s.drawingAccuracy || 0);
      const mobility = Math.round(s.mobilityScore || 0);
      const pinching = Math.round(s.pinchingScore || 0);
      const edss = (s.pseudoEDSS || 0).toFixed(1);
      // Determine mapped status string
      const status = s.status === 'Improving' ? t('history.improving') : s.status === 'Declining' ? t('history.declining') : t('history.stable');
      return `${date},${drawing},${mobility},${pinching},${edss},${status}`;
    });

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Myelink_Progress_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = async () => {
    const el = printRef.current;
    if (!el || sessions.length === 0) return;
    el.style.display = 'block';
    try {
      const canvas = await html2canvas(el, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Myelink_Progress_${new Date().toISOString().split('T')[0]}.pdf`);
    } finally {
      el.style.display = 'none';
    }
  };

  return (
    <div className={`flex flex-col h-full bg-white relative ${isRTL ? 'rtl text-right' : 'ltr text-left'}`}>
      <TopBar title={t('history.title')} showBack={true} showNotification={false} />
      
      <div className="flex-1 overflow-y-auto px-6 py-6 pb-24 hide-scrollbar animate-in fade-in duration-500">
        
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-2xl font-black text-msText mb-1">{t('history.health_trend')}</h2>
            <p className="text-msDarkGray font-bold">{t('history.health_desc')}</p>
          </div>
          {sessions.length > 0 && (
            <div className="flex gap-2">
              <button onClick={handleDownloadPDF} className="w-12 h-12 rounded-2xl bg-msOrangeLight flex items-center justify-center text-msOrange hover:bg-msOrange hover:text-white transition-all shadow-sm" title={t('history.download_pdf')}>
                  <FileText size={20} className="shrink-0" />
              </button>
              <button onClick={handleDownloadCSV} className="w-12 h-12 rounded-2xl bg-msOrangeLight flex items-center justify-center text-msOrange hover:bg-msOrange hover:text-white transition-all shadow-sm" title={t('history.download_csv')}>
                  <FileSpreadsheet size={20} className="shrink-0" />
              </button>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex p-1.5 bg-msGray rounded-2xl mb-8">
          {[
            { id: 'weekly', label: t('history.weekly') },
            { id: 'monthly', label: t('history.monthly') },
            { id: 'all-time', label: t('history.all') }
          ].map(t => (
            <button 
              key={t.id}
              className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${tab === t.id ? 'bg-white text-msOrange shadow-sm' : 'text-msDarkGray'}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Chart */}
        <div className="bg-white rounded-[40px] p-6 mb-10 border-2 border-msGray shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-black text-msText">{t('history.edss_progress')}</h3>
            <span className="text-xs font-black px-3 py-1 bg-msGray rounded-full text-msText">{t('history.average')}{sessions.length > 0 ? (sessions.reduce((acc, s) => acc + s.pseudoEDSS, 0) / sessions.length).toFixed(2) : '3.35'}</span>
          </div>
          <div className="h-48 -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorHistory" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF823C" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#FF823C" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} tick={{fill: '#9CA3AF', fontWeight: 'bold'}} />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Area 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#FF823C" 
                  strokeWidth={4} 
                  fill="url(#colorHistory)" 
                  dot={{fill: '#FF823C', r: 5, stroke: 'white', strokeWidth: 2}} 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* History List */}
        <div>
          <h3 className="font-black text-msText mb-6 px-2">{t('history.sessions_record')}</h3>
          <div className="flex flex-col gap-4">
            {sessions.length > 0 ? sessions.map((session, i) => (
              <div key={i} className="bg-white p-5 rounded-[32px] border-2 border-msGray shadow-sm flex justify-between items-center transition-all active:scale-[0.98]">
                <div className="flex gap-4 items-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                    session.status === 'Declining' ? 'bg-red-50 text-red-500' : 
                    session.status === 'Improving' ? 'bg-green-50 text-green-500' : 'bg-orange-50 text-msOrange'
                  }`}>
                    {session.status === 'Declining' ? <TrendingUp size={24} /> : 
                     session.status === 'Improving' ? <TrendingDown size={24} /> : <Minus size={24} />}
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-msDarkGray uppercase tracking-widest mb-1">
                      {new Date(session.date).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' })}
                    </p>
                    <p className="text-sm font-black text-msText">
                      {session.status === 'Improving' ? t('history.improving') : session.status === 'Declining' ? t('history.declining') : t('history.stable')}
                    </p>
                  </div>
                </div>
                <div className={isRTL ? 'text-left' : 'text-right'}>
                  <p className="text-[10px] font-black text-msDarkGray uppercase tracking-widest mb-1">{t('history.result')}</p>
                  <p className="text-2xl font-black text-msText">{session.pseudoEDSS.toFixed(1)}</p>
                </div>
              </div>
            )) : (
              <div className="text-center py-12 bg-msGray/20 rounded-[40px] border-2 border-dashed border-msGray">
                <p className="text-msDarkGray font-bold italic">{t('history.no_records')}</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Hidden Print Target */}
      <div id="progress-print-target" ref={printRef} style={{ display: 'none', position: 'absolute', left: '-9999px', top: 0, width: '800px', padding: '60px', backgroundColor: '#ffffff', color: '#000000', direction: isRTL ? 'rtl' : 'ltr', textAlign: isRTL ? 'right' : 'left' }}>
         <h1 style={{ fontSize: '36px', fontWeight: '900', color: '#1F2937', margin: '0 0 20px 0' }}>{t('history.report_title')}</h1>
         <hr style={{ borderColor: '#E5E7EB', margin: '30px 0' }} />
         <div style={{ fontSize: '18px', lineHeight: '2' }}>
            <p><strong>{t('profile.patient_name')}</strong> {user?.name || t('profile.unknown')}</p>
            <p><strong>{t('profile.test_date')}</strong> {new Date().toLocaleDateString(isRTL ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
         </div>
         <hr style={{ borderColor: '#E5E7EB', margin: '30px 0' }} />
         
         <h2 style={{ fontSize: '24px', fontWeight: '900', margin: '40px 0 20px 0' }}>{t('history.sessions_record')}</h2>
         <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
            <thead>
               <tr style={{ backgroundColor: '#F3F4F6', color: '#374151', textAlign: isRTL ? 'right' : 'left', fontSize: '16px' }}>
                  {t('history.csv_headers').split(',').map((h, i) => (
                     <th key={i} style={{ padding: '12px', borderBottom: '2px solid #D1D5DB' }}>{h}</th>
                  ))}
               </tr>
            </thead>
            <tbody>
               {sessions.map((s, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #E5E7EB', fontSize: '14px' }}>
                     <td style={{ padding: '12px' }}>{new Date(s.date).toISOString().split('T')[0]}</td>
                     <td style={{ padding: '12px' }}>{Math.round(s.drawingAccuracy || 0)}%</td>
                     <td style={{ padding: '12px' }}>{Math.round(s.mobilityScore || 0)}%</td>
                     <td style={{ padding: '12px' }}>{Math.round(s.pinchingScore || 0)}%</td>
                     <td style={{ padding: '12px', fontWeight: 'bold' }}>{(s.pseudoEDSS || 0).toFixed(1)}</td>
                     <td style={{ padding: '12px' }}>{s.status === 'Improving' ? t('history.improving') : s.status === 'Declining' ? t('history.declining') : t('history.stable')}</td>
                  </tr>
               ))}
            </tbody>
         </table>
         
         <div style={{ marginTop: '100px', paddingTop: '40px', borderTop: '2px solid #F3F4F6', fontSize: '14px', color: '#6B7280', textAlign: 'center' }}>
            {t('profile.report_footer')}
         </div>
      </div>

      <BottomNav />
    </div>
  );
}
