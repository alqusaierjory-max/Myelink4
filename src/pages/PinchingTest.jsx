import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Button from '../components/Button';
import ExitGuard from '../components/ExitGuard';
import { updateTestState, clearTestState } from '../utils/storage';
import { ShieldIcon, Camera, Square, Loader2, Hand, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useHandEstimation } from '../hooks/useHandEstimation';

export default function PinchingTest() {
  const { t, isRTL } = useLanguage();
  const navigate = useNavigate();
  const [step, setStep] = useState('instructions'); 
  
  const videoRef = useRef(null);
  const { isLoaded, error, startCamera, stopCamera, startRecording, stopRecording, getCurrentStats } = useHandEstimation(videoRef);

  const [stats, setStats] = useState({ count: 0, rhythm: 0, precision: 0 });
  const [timer, setTimer] = useState(10);
  const [finalResultChoice, setFinalResultChoice] = useState(null); // stores stats after countdown ends

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    let interval;
    if (step === 'camera') {
      interval = setInterval(() => {
        setTimer(t => Math.max(0, t - 1));
        if (getCurrentStats) {
           const currentStats = getCurrentStats();
           setStats(prev => ({ ...prev, count: currentStats.count }));
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, getCurrentStats]);

  // Auto-finish at 0
  useEffect(() => {
    if (step === 'camera' && timer === 0) {
      handleAutoStop();
    }
  }, [timer, step]);

  useEffect(() => {
    if (step === 'camera_setup' && videoRef.current) {
      startCamera().then(success => {
        if (success) {
          setStep('camera_ready');
        } else {
          setStep('privacy');
        }
      });
    }
  }, [step]);

  const handleStartCamera = () => {
    setStep('camera_setup');
  };

  const startTest = () => {
    setTimer(10);
    setFinalResultChoice(null);
    startRecording();
    setStep('camera');
  };

  const handleAutoStop = () => {
    const finalStats = stopRecording();
    setFinalResultChoice(finalStats);
    setStep('choice');
  };

  const handleRestart = () => {
    setTimer(10);
    setStats({ count: 0, rhythm: 0, precision: 0 });
    setFinalResultChoice(null);
    setStep('camera_ready');
  };

  const handleSaveAndFinish = () => {
    if (!finalResultChoice) return;
    
    stopCamera();
    setStep('processing');
    const pinchingScore = (Math.min(100, finalResultChoice.count * 4) + finalResultChoice.rhythm + finalResultChoice.precision + (finalResultChoice.strength || 0)) / 4;
    updateTestState({ 
      pinchingScore: Math.round(pinchingScore),
      pinchingCompleted: true 
    });
    
    setTimeout(() => {
      navigate('/select-tests');
    }, 1500);
  };

  const isCameraActive = step === 'camera_setup' || step === 'camera_ready' || step === 'camera' || step === 'choice';

  return (
    <div className={`flex flex-col h-full bg-white relative ${isRTL ? 'rtl text-right' : 'ltr text-left'}`}>
      <TopBar title={t('test.pinching_title')} showBack={!isCameraActive} showNotification={false} />
      
      <ExitGuard active={isCameraActive} onConfirm={clearTestState} />

      {step === 'instructions' && (
        <div className="flex-1 flex flex-col p-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
            <div className="w-48 h-48 bg-gradient-to-tr from-msOrange/20 to-msOrange/5 rounded-[40px] flex items-center justify-center text-msOrange mb-12 shadow-2xl shadow-msOrange/10 relative">
              <div className="absolute inset-0 bg-msOrange/5 rounded-[40px] animate-pulse"></div>
              <Hand size={80} strokeWidth={1.5} className="relative z-10" />
            </div>
            
            <h2 className="text-3xl font-black text-msText mb-4 tracking-tight">
              {t('test.pinching_title')}
            </h2>
            <p className="text-msDarkGray font-bold mb-10 max-w-xs mx-auto leading-relaxed">
              {t('profile.pinching_desc')}
              <br/><br/>
              <span className="text-msOrange">Note: Please use a Stress Ball (يرجى استخدام كرة ضغط)</span>
            </p>

            <div className="w-full max-w-sm bg-msGray/30 rounded-[32px] p-6 space-y-4 mb-8">
              {t('test.pinching_steps').map((stepText, i) => (
                <div key={i} className="flex items-start gap-4 text-right rtl:text-right ltr:text-left">
                  <div className="w-6 h-6 rounded-full bg-msOrange text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-1">
                    {i + 1}
                  </div>
                  <p className="text-sm font-bold text-msText/80 leading-snug">{stepText}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-auto pt-6">
            <Button 
              onClick={() => setStep('privacy')} 
              className="w-full rounded-3xl py-6 text-xl font-black shadow-2xl shadow-msOrange/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              {t('test.start_test')}
            </Button>
          </div>
        </div>
      )}

      {step === 'privacy' && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 fixed inset-0 z-[999] bg-white ">
          <div className="bg-red-50 border-2 border-red-100 p-8 rounded-[40px] text-center shadow-lg shadow-red-100/30 w-full max-w-sm">
            <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShieldIcon size={40} />
            </div>
            <h3 className="text-2xl font-black text-red-900 mb-4">{t('privacy.title') || 'إشعار الخصوصية'}</h3>
            <p className="text-red-800/80 font-bold text-sm mb-8 leading-relaxed">
              {t('privacy.desc') || 'لا يتم تخزين أي صور أو مقاطع فيديو على هذا الجهاز أو أي خادم. يتم فقط تسجيل وتحليل قراءات الحركة الرقمية المجهولة باستخدام تقنية الذكاء الاصطناعي للمفاصل/الأصابع.'}
            </p>
            <Button onClick={handleStartCamera} className="w-full shadow-none bg-red-500 rounded-2xl py-4">
               {t('privacy.confirm') || 'تأكيد وبدء الكاميرا'}
            </Button>
          </div>
        </div>
      )}

      {isCameraActive && (
        <div className="flex-1 relative bg-black flex flex-col pt-8 pb-12 animate-in slide-in-from-bottom-8 duration-500 rtl:ltr">
          <div className="absolute top-8 left-0 right-0 text-center z-10 px-6">
            <h2 className="text-white font-black tracking-widest uppercase text-sm mb-1">{t('test.analyzing_pinching')}</h2>
            <p className="text-white/60 text-[10px] font-bold">
              {!isLoaded ? (error ? <span className="text-red-400">Error loading AI. Try refreshing.</span> : t('test.model_loading')) : t('test.model_ready')}
            </p>
            {error && (
              <button 
                onClick={() => window.location.reload()} 
                className="mt-2 bg-red-500/20 text-red-400 text-[8px] border border-red-500/40 px-2 py-1 rounded-full uppercase font-black"
              >
                Retry Model Load
              </button>
            )}
          </div>
          
          <div className="flex-1 mx-4 my-12 rounded-[40px] overflow-hidden relative border-4 border-msOrange bg-slate-900 flex flex-col items-center justify-center">
            
            {/* Real Camera Feed */}
            <video 
              ref={videoRef} 
              className="absolute inset-0 w-full h-full object-cover transform -scale-x-100 z-0" 
              playsInline 
              muted 
            />

            <div className="absolute inset-0 flex flex-col z-20">
              {step === 'camera_setup' && (
                <div className="flex-1 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
                  <Loader2 className="animate-spin text-msOrange" size={48} />
                </div>
              )}

              {step === 'camera_ready' && (
                <div className="flex-1 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm p-6 text-center">
                  <div className="text-white/80 mb-4 bg-white/10 p-4 rounded-full">
                    <Hand size={40} />
                  </div>
                  <p className="text-white font-bold text-lg mb-6 text-center">
                     {t('test.pinch_instruction')}
                     <br/><span className="text-msOrange text-sm">Please use a Stress Ball / يرجى استخدام كرة ضغط</span>
                  </p>
                  <Button onClick={startTest} disabled={!isLoaded} className="bg-msOrange text-white rounded-full py-3 px-8 z-30">{t('test.start_analysis')}</Button>
                  
                  {/* Live feedback HUD on ready screen */}
                  <div className="mt-8 bg-black/40 backdrop-blur-md px-6 py-4 rounded-[32px] border border-white/10 animate-in fade-in slide-in-from-bottom-4">
                     <p className="text-msOrange font-black text-2xl">{stats.count}</p>
                     <p className="text-white/40 text-[8px] font-black uppercase tracking-widest">{t('test.real_pinch_count')}</p>
                  </div>
                </div>
              )}

              {step === 'camera' && (
                <>
                  <div className="absolute top-6 left-6 bg-msOrange/80 backdrop-blur-md px-4 py-2 rounded-2xl text-white font-black text-xl z-30">
                    00:{(timer).toString().padStart(2, '0')}
                  </div>

                  <div className="flex-1 flex flex-col items-center justify-center p-6 text-center z-20">
                     <div className="bg-msOrange/20 backdrop-blur-xl px-12 py-8 rounded-[40px] border-2 border-msOrange shadow-2xl shadow-msOrange/20 animate-in zoom-in duration-500">
                        <p className="text-msOrange font-black text-6xl mb-1 tracking-tighter">
                          {stats.count}
                        </p>
                        <p className="text-white text-[10px] font-black uppercase tracking-[0.2em]">{t('test.real_pinch_count')}</p>
                      </div>
                  </div>
                </>
              )}

              {step === 'choice' && (
                <div className="flex-1 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md p-8 text-center animate-in fade-in duration-500">
                  <div className="w-20 h-20 bg-msOrange/20 text-msOrange rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-msOrange/20">
                    <CheckCircle2 size={40} />
                  </div>
                  <h3 className="text-white text-3xl font-black mb-2 tracking-tight">{t('test.completed')}</h3>
                  <div className="bg-white/5 border border-white/10 px-8 py-4 rounded-3xl mb-8">
                    <p className="text-msOrange font-black text-4xl mb-1">{finalResultChoice?.count || 0}</p>
                    <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">{t('test.real_pinch_count')}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="px-8 mt-auto">
            {step === 'camera' && (
              <button 
                onClick={handleAutoStop} 
                className="w-full flex items-center justify-center gap-3 bg-red-600 py-6 rounded-3xl text-white font-black hover:bg-red-700 transition-all shadow-2xl shadow-red-600/40"
              >
                <Square fill="white" size={24} />
                <span>{t('test.finish_test')}</span>
              </button>
            )}
            {step === 'choice' && (
              <div className="flex flex-col gap-4 w-full px-6">
                <Button onClick={handleSaveAndFinish} className="w-full h-16 rounded-3xl text-lg font-black shadow-xl shadow-msOrange/20">
                  {t('test.save_result')}
                </Button>
                <button 
                   onClick={handleRestart}
                   className="w-full py-4 text-msDarkGray font-bold hover:text-msOrange transition-colors"
                >
                  {t('test.restart_test')}
                </button>
              </div>
            )}
            {(step === 'camera_setup' || step === 'camera_ready') && (
              <div className="flex flex-col gap-3 w-full">
                <button onClick={() => navigate('/select-tests')} className="w-full flex items-center justify-center gap-3 bg-white/10 py-5 rounded-3xl text-white font-black border border-white/20">
                   <span>{t('test.finish_test')}</span>
                </button>
                <button onClick={() => setStep('instructions')} className="w-full flex items-center justify-center gap-3 py-2 text-white/40 font-bold text-xs">
                  <span>{t('common.cancel')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {step === 'processing' && (
         <div className="flex-1 bg-msOrange flex flex-col items-center justify-center p-8 text-white text-center animate-in fade-in duration-500 relative z-[9999]">
          <Loader2 size={64} className="animate-spin mb-8" />
          <h2 className="text-3xl font-black mb-4">{t('test.processing')}</h2>
          <p className="text-white/80 font-bold leading-relaxed">{t('test.processing_desc')}</p>
        </div>
      )}
    </div>
  );
}
