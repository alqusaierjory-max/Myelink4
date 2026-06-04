import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Button from '../components/Button';
import BottomNav from '../components/BottomNav';
import { LineChart, Line, ResponsiveContainer, XAxis, Tooltip, Area, AreaChart } from 'recharts';
import { Bot, Printer, ShieldCheck, TrendingDown, TrendingUp, Minus, Download } from 'lucide-react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { getTestState, clearTestState, getSessions, addSession, addNotification, getUser } from '../utils/storage';
import { useLanguage } from '../contexts/LanguageContext';
import { computePseudoEDSS, computeDelta, calculatePercentile } from '../utils/scoring';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function PerformanceAnalysis() {
  const { t, isRTL } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [sessionData, setSessionData] = useState(null);
  const [chatStep, setChatStep] = useState(0);
  const navigate = useNavigate();
  const printRef = useRef(null);

  useEffect(() => {
    const state = getTestState();
    const sessions = getSessions();
    const prevSession = sessions.length > 0 ? sessions[sessions.length - 1] : null;

    const dAcc = state.drawingAccuracy || 85; 
    const mScore = state.mobilityScore || 75;
    const pScore = state.pinchingScore || 80;

    const pseudoEDSS = computePseudoEDSS(dAcc, mScore, pScore);
    const { delta, status, isBaseline } = computeDelta(pseudoEDSS, prevSession ? prevSession.pseudoEDSS : null);

    const newSession = {
      id: Date.now(),
      date: new Date().toISOString(),
      testsPerformed: ['Drawing', 'Mobility', 'Pinching'],
      drawingAccuracy: dAcc,
      mobilityScore: mScore,
      pinchingScore: pScore,
      pseudoEDSS,
      delta,
      status
    };

    if (status === 'Declining') {
      addNotification({ type: 'Decline Alert', message: t('profile.decline_alert').replace('{delta}', delta.toFixed(1)) });
    }

    const timer = setTimeout(() => {
      addSession(newSession);
      clearTestState();
      setSessionData({ ...newSession, isBaseline });
      setLoading(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loading) {
      const t1 = setTimeout(() => setChatStep(1), 800);
      const t2 = setTimeout(() => setChatStep(2), 1600);
      const t3 = setTimeout(() => setChatStep(3), 2400);
      return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    }
  }, [loading]);

  const handlePrint = async () => {
    const el = printRef.current;
    if (!el) return;
    el.style.display = 'block';
    const canvas = await html2canvas(el, { scale: 2 });
    el.style.display = 'none';
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('Myelink-Report.pdf');
  };

  if (loading) {
    return (
      <div className="flex flex-col h-full bg-white items-center justify-center relative rtl">
        <div className="relative z-10 flex flex-col items-center animate-in fade-in zoom-in duration-500">
          <div className="w-24 h-24 border-[6px] border-msGray border-t-msOrange rounded-full animate-spin mb-8"></div>
          <h2 className="text-2xl font-black text-msText mb-3">{t('profile.analyzing_data')}</h2>
          <p className="text-msDarkGray font-bold text-center px-12">{t('profile.analyzing_desc')}</p>
        </div>
      </div>
    );
  }

  const chartData = getSessions().slice(-7).map((s, i) => ({
    name: `-${(getSessions().length - i) * 10}`,
    score: s.pseudoEDSS
  }));

  const user = getUser();
  const dateFormatted = new Date(sessionData.date).toLocaleDateString(isRTL ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className={`flex flex-col h-full bg-white relative ${isRTL ? 'rtl text-right' : 'ltr text-left'}`}>
      <TopBar title={t('profile.analysis_title')} showBack={false} showNotification={true} />
      
      <div className="flex-1 overflow-y-auto px-6 py-8 pb-32 hide-scrollbar animate-in slide-in-from-bottom-8 duration-700">
        <h2 className="text-2xl font-black text-msText mb-1">{t('profile.multi_report')}</h2>
        <p className="text-msDarkGray font-bold mb-8">{t('profile.based_on_test')} • {dateFormatted}</p>

        {/* Results Card */}
        <div className="bg-msGray/40 rounded-[40px] p-8 mb-8 border border-msGray shadow-sm">
           <div className="flex flex-col items-center">
              <div className="w-48 h-48 mb-8 relative">
                <CircularProgressbar 
                  value={10 - sessionData.pseudoEDSS} 
                  maxValue={10} 
                  text={sessionData.pseudoEDSS.toFixed(1)}
                  circleRatio={0.7}
                  styles={buildStyles({
                    rotation: 1 / 2 + 1 / 7,
                    strokeLinecap: 'round',
                    trailColor: '#E5E7EB',
                    pathColor: '#FF823C',
                    textColor: '#1F2937',
                    textSize: '24px'
                  })}
                />
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-black text-msDarkGray uppercase tracking-widest whitespace-nowrap">
                   Pseudo-EDSS
                </div>
              </div>

              <div className="flex flex-col items-center gap-2">
                 <div className={`px-6 py-2 rounded-2xl font-black text-sm flex items-center gap-2 ${
                    sessionData.status === 'Improving' ? 'bg-green-100 text-green-700' :
                    sessionData.status === 'Declining' ? 'bg-red-100 text-red-700' : 'bg-msOrangeLight text-msOrange'
                 }`}>
                    {sessionData.status === 'Improving' ? <TrendingDown size={18} /> : 
                     sessionData.status === 'Declining' ? <TrendingUp size={18} /> : <Minus size={18} />}
                    <span>{sessionData.isBaseline ? t('profile.baseline_set') : (sessionData.status === 'Improving' ? t('profile.improving') : sessionData.status === 'Declining' ? t('profile.declining') : t('profile.stable'))}</span>
                 </div>
                 <p className="text-xs font-bold text-msDarkGray">{t('profile.compared_to_baseline')}</p>
              </div>
           </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
           <div className="bg-white p-5 rounded-3xl border-2 border-msGray shadow-sm">
              <div className="flex items-end justify-between mb-2">
                 <p className="text-2xl font-black text-msText">{Math.round(sessionData.drawingAccuracy)}%</p>
                 <span className="text-xs font-bold text-msOrange mb-1 bg-msOrangeLight px-2 py-1 rounded-lg">{t('profile.better_than')} {calculatePercentile(sessionData.drawingAccuracy, 'drawing')}%</span>
              </div>
              <p className="text-[10px] font-black text-msDarkGray uppercase tracking-widest mt-1">{t('profile.drawing_accuracy')}</p>
           </div>
           <div className="bg-white p-5 rounded-3xl border-2 border-msGray shadow-sm">
              <div className="flex items-end justify-between mb-2">
                 <p className="text-2xl font-black text-msText">{Math.round(sessionData.mobilityScore)}%</p>
                 <span className="text-xs font-bold text-msOrange mb-1 bg-msOrangeLight px-2 py-1 rounded-lg">{t('profile.better_than')} {calculatePercentile(sessionData.mobilityScore, 'mobility')}%</span>
              </div>
              <p className="text-[10px] font-black text-msDarkGray uppercase tracking-widest mt-1">{t('profile.mobility_stability')}</p>
           </div>
        </div>

        {/* Trend Graph */}
        <div className="bg-white rounded-[40px] p-6 mb-8 border-2 border-msGray">
           <h3 className="font-black text-msText mb-6">{t('profile.edss_trend')}</h3>
           <div className="h-32 -ml-4">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={chartData}>
                 <defs>
                   <linearGradient id="colorScore2" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#FF823C" stopOpacity={0.1}/>
                     <stop offset="95%" stopColor="#FF823C" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} tick={{fill: '#9CA3AF', fontWeight: 'bold'}} />
                 <Area type="monotone" dataKey="score" stroke="#FF823C" strokeWidth={4} fill="url(#colorScore2)" dot={{fill: '#FF823C', r: 4}} />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Assistant Messages */}
        <div className="flex flex-col gap-4 mb-8">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-msOrangeLight flex items-center justify-center text-msOrange shrink-0">
                 <Bot size={20} />
              </div>
              <div className="flex flex-col gap-2 flex-1">
                 {chatStep >= 1 && (
                    <div className="bg-msGray text-msText p-4 rounded-3xl rounded-tr-none font-bold text-sm shadow-sm animate-in fade-in slide-in-from-right-2">
                       {t('profile.session_complete')}
                    </div>
                 )}
                 {chatStep >= 2 && (
                    <div className="bg-msGray text-msText p-4 rounded-3xl font-bold text-sm shadow-sm animate-in fade-in slide-in-from-right-2">
                       {t('profile.result_today')} <span className="text-msOrange font-black">{sessionData.status === 'Improving' ? t('profile.good') : t('profile.needs_monitoring')}</span>. {t('profile.pseudo_edss_is')} {sessionData.pseudoEDSS.toFixed(1)}.
                    </div>
                 )}
                 {chatStep >= 3 && (
                    <div className="bg-msGray text-msText p-4 rounded-3xl rounded-bl-none font-bold text-sm shadow-sm animate-in fade-in slide-in-from-right-2">
                       {t('profile.ask_print_report')}
                    </div>
                 )}
              </div>
           </div>
        </div>

        {chatStep >= 3 && (
           <div className="flex flex-col gap-3">
              <Button onClick={handlePrint} className="w-full rounded-2xl py-4 flex items-center justify-center gap-2">
                 <Download size={20} />
                 <span>{t('profile.pdf_download')}</span>
              </Button>
              <Button 
                variant="secondary" 
                onClick={() => navigate('/dashboard')} 
                className="w-full rounded-2xl py-4 bg-msGray text-msText font-black border-none"
              >
                 {t('profile.back_to_home')}
              </Button>
           </div>
        )}
      </div>

      {/* Hidden Print Target (Bilingual) */}
      <div id="report-print-target" ref={printRef} style={{ display: 'none', position: 'absolute', left: '-9999px', top: 0, width: '800px', padding: '60px', backgroundColor: '#ffffff', color: '#000000', direction: isRTL ? 'rtl' : 'ltr', textAlign: isRTL ? 'right' : 'left' }}>
         <h1 style={{ fontSize: '36px', fontWeight: '900', color: '#1F2937', margin: '0 0 20px 0' }}>{t('profile.report_title')}</h1>
         <hr style={{ borderColor: '#E5E7EB', margin: '30px 0' }} />
         <div style={{ fontSize: '18px', lineHeight: '2' }}>
            <p><strong>{t('profile.patient_name')}</strong> {user?.name || t('profile.unknown')}</p>
            <p><strong>{t('profile.test_date')}</strong> {dateFormatted}</p>
            <p><strong>{t('profile.test_status')}</strong> {t('profile.tests_completed_list')}</p>
            <hr style={{ borderColor: '#E5E7EB', margin: '30px 0' }} />
            <h2 style={{ fontSize: '24px', fontWeight: '900', marginBottom: '20px' }}>{t('profile.perf_summary')}</h2>
            <p><strong>Pseudo-EDSS:</strong> {sessionData?.pseudoEDSS?.toFixed(1)} / 10</p>
            <p><strong>{t('profile.stability_status')}</strong> {sessionData?.isBaseline ? t('profile.baseline_session') : (sessionData?.status === 'Improving' ? t('profile.improving') : t('profile.stable_declining'))}</p>
            <p><strong>{t('profile.drawing_accuracy')}</strong> {Math.round(sessionData?.drawingAccuracy)}%</p>
            <p><strong>{t('profile.mobility_stability')}</strong> {Math.round(sessionData?.mobilityScore)}%</p>
         </div>
         <div style={{ marginTop: '100px', paddingTop: '40px', borderTop: '2px solid #F3F4F6', fontSize: '14px', color: '#6B7280', textAlign: 'center' }}>
            {t('profile.report_footer')}
         </div>
      </div>

      <BottomNav />
    </div>
  );
}
