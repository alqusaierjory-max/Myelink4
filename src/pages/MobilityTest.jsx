import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
// v2.1 - Enhanced Real-time HUD and Persistent Finish Button
import TopBar from '../components/TopBar';
import Button from '../components/Button';
import ExitGuard from '../components/ExitGuard';
import { updateTestState, clearTestState } from '../utils/storage';
import { ShieldIcon, Camera, Square, Loader2, Footprints, Info } from 'lucide-react';
import { usePoseEstimation } from '../hooks/usePoseEstimation';
import { processWalkForwardTest, processSitToStandTest } from '../utils/mobilityMetrics';
import { useLanguage } from '../contexts/LanguageContext';

export default function MobilityTest() {
  const { t, isRTL } = useLanguage();
  const navigate = useNavigate();
  // Valid steps: instructions, demo, privacy, camera_setup, walk_ready, walk_test, sit_ready, sit_test, processing
  const [step, setStep] = useState('instructions'); 
  
  const videoRef = useRef(null);
  const { isLoaded, error, startCamera, stopCamera, startRecording, stopRecording, currentMetrics } = usePoseEstimation(videoRef);

  const [walkResults, setWalkResults] = useState(null);
  const [sitResults, setSitResults] = useState(null);
  
  const [testTimer, setTestTimer] = useState(0);

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Timer logic for tests
  useEffect(() => {
    let interval;
    if (step === 'walk_test' || step === 'sit_test') {
      interval = setInterval(() => {
        setTestTimer(t => t + 1);
      }, 1000);
    } else {
      setTestTimer(0);
    }
    return () => clearInterval(interval);
  }, [step]);

  useEffect(() => {
    if (step === 'camera_setup' && videoRef.current) {
      startCamera().then(success => {
        if (success) {
          setTimeout(() => setStep('camera_ready'), 2000);
        } else {
          setStep('privacy'); // Back to privacy if failed
        }
      });
    }
  }, [step]);

  useEffect(() => {
    if (step === 'walk_test' && currentMetrics.steps >= 10) {
        // Debounce slightly to allow user to see the "10/10"
        const timer = setTimeout(() => handleStopWalkTest(), 1000);
        return () => clearTimeout(timer);
    }
    if (step === 'sit_test' && currentMetrics.reps >= 1) {
        const timer = setTimeout(() => handleStopSitTest(), 1000);
        return () => clearTimeout(timer);
    }
  }, [currentMetrics.steps, currentMetrics.reps, step]);

  const handleStartCameraSetup = () => {
    setStep('camera_setup');
  };

  const handleStartWalkTest = () => {
    startRecording();
    setStep('walk_test');
  };

  const handleStopWalkTest = () => {
    const frames = stopRecording();
    const results = processWalkForwardTest(frames, 30);
    setWalkResults(results);
    setStep('sit_ready');
  };

  const handleStartSitTest = () => {
    startRecording();
    setStep('sit_test');
  };

  const handleStopSitTest = () => {
    const frames = stopRecording();
    const results = processSitToStandTest(frames, 30);
    setSitResults(results);
    
    stopCamera();
    setStep('processing');
    
    processFinalScores(walkResults, results);
  };

  const processFinalScores = (walkRes, sitRes) => {
    // We already passed walkRes because state might not have updated
    const finalWalkScore = walkRes ? walkRes.score : 0;
    const finalSitScore = sitRes ? sitRes.score : 0;
    
    const compositeScore = (finalWalkScore + finalSitScore) / 2;
    
    updateTestState({ 
      mobilityScore: Math.round(compositeScore),
      mobilityCompleted: true,
      walkMetrics: walkRes ? walkRes.metrics : null,
      sitMetrics: sitRes ? sitRes.metrics : null
    });
    
    setTimeout(() => {
      navigate('/select-tests');
    }, 2500);
  };

  const isCameraActive = step.includes('camera_') || step.includes('walk_') || step.includes('sit_');

  return (
    <div className={`flex flex-col h-full bg-white relative ${isRTL ? 'rtl text-right' : 'ltr text-left'}`}>
      <TopBar title={t('test.mobility_title')} showBack={!isCameraActive} showNotification={false} />
      
      <ExitGuard active={isCameraActive} onConfirm={clearTestState} />

      {step === 'instructions' && (
        <div className="flex-1 flex flex-col p-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
            <div className="w-48 h-48 bg-gradient-to-tr from-msOrange/20 to-msOrange/5 rounded-[40px] flex items-center justify-center text-msOrange mb-12 shadow-2xl shadow-msOrange/10 relative">
              <div className="absolute inset-0 bg-msOrange/5 rounded-[40px] animate-pulse"></div>
              <Footprints size={80} strokeWidth={1.5} className="relative z-10" />
            </div>
            
            <h2 className="text-3xl font-black text-msText mb-1 tracking-tight">
              {t('test.mobility_title')}
            </h2>
            <p className="text-[10px] font-black text-msOrange mb-4 uppercase tracking-widest opacity-40">System Version 2.1 Ready</p>
            <p className="text-msDarkGray font-bold mb-10 max-w-xs mx-auto leading-relaxed">
              {t('profile.mobility_desc')}
            </p>

            <div className="w-full max-w-sm bg-msGray/30 rounded-[32px] p-6 space-y-4 mb-8">
              {t('test.mobility_steps').map((stepText, i) => (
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
            <Button onClick={handleStartCameraSetup} className="w-full shadow-none bg-red-500 rounded-2xl py-4">
               {t('privacy.confirm') || 'تأكيد وبدء الكاميرا'}
            </Button>
          </div>
        </div>
      )}

      {/* Removed hidden video, moved to active camera area */}

      {isCameraActive && (
        <div className="flex-1 relative bg-black flex flex-col pt-8 pb-12 animate-in slide-in-from-bottom-8 duration-500 rtl:ltr">
          <div className="absolute top-8 left-0 right-0 text-center z-10 px-6">
            <h2 className="text-white font-black tracking-widest uppercase text-sm mb-1">
              {step === 'camera_setup' && t('test.camera_preparing')}
              {(step === 'walk_ready' || step === 'walk_test') && t('test.walk_phase')}
              {(step === 'sit_ready' || step === 'sit_test') && t('test.sit_phase')}
            </h2>
            <p className="text-white/60 text-[10px] font-bold">
               {!isLoaded ? (error ? <span className="text-red-400">Error loading AI. Try refreshing.</span> : t('test.model_loading')) : (currentMetrics.personDetected ? t('test.person_detected') : t('test.model_ready'))}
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

            {/* Instruction Overlay UI */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-20 bg-black/40">
               
               {step === 'camera_setup' && <Loader2 className="animate-spin text-msOrange" size={48} />}
               
               {step === 'walk_ready' && (
                  <>
                    <Footprints className="text-white/80 mb-4" size={48} />
                    <p className="text-white font-bold text-lg mb-6" dangerouslySetInnerHTML={{ __html: t('test.walk_ready_instr') }} />
                    <Button onClick={handleStartWalkTest} disabled={!isLoaded} className="bg-msOrange rounded-full py-3 px-8 text-white">{t('test.start_analysis')}</Button>
                    
                    {/* Pre-test live feedback HUD */}
                    <div className="mt-8 flex flex-col items-center gap-2">
                       <p className="text-white/40 text-[10px] uppercase font-black tracking-widest">{t('test.person_detected')}</p>
                       <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-2xl">
                          <p className="text-msOrange font-black text-xs uppercase">{t('test.steps_count').replace('{count}', currentMetrics.steps)}</p>
                       </div>
                    </div>
                  </>
                )}

               {step === 'walk_test' && (
                  <>
                    <div className="w-24 h-24 border-4 border-msOrange border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-white font-bold text-xl animate-pulse">{t('test.walk_now')}</p>
                    
                    {/* Enhanced Real-time HUD */}
                    <div className="mt-8 flex flex-col items-center gap-4">
                      <div className="bg-msOrange/20 backdrop-blur-xl px-10 py-6 rounded-[40px] border-2 border-msOrange shadow-2xl shadow-msOrange/20">
                        <p className="text-msOrange font-black text-4xl mb-1 tracking-tighter">
                          {currentMetrics.steps} <span className="text-xs uppercase opacity-70">/ 10</span>
                        </p>
                        <p className="text-white text-[10px] font-black uppercase tracking-[0.2em]">{t('test.steps_count').split(':')[0]}</p>
                      </div>
                    </div>
                  </>
               )}

               {step === 'sit_ready' && (
                 <>
                   <div className="text-white/80 mb-4 bg-white/10 p-4 rounded-full">
                      <Camera size={40} />
                   </div>
                    <p className="text-white font-bold text-lg mb-6 text-center">{t('test.sit_ready_instr')}</p>
                    <Button onClick={handleStartSitTest} className="bg-msOrange rounded-full py-3 px-8 text-white">{t('test.start_phase_2')}</Button>
                 </>
               )}

               {step === 'sit_test' && (
                  <>
                    <div className="w-24 h-24 border-4 border-msOrange border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-white font-bold text-xl animate-pulse">{t('test.sit_now')}</p>
                    
                    {/* Enhanced Real-time HUD */}
                    <div className="mt-8 flex flex-col items-center gap-4">
                      <div className="bg-msOrange/20 backdrop-blur-xl px-10 py-6 rounded-[40px] border-2 border-msOrange shadow-2xl shadow-msOrange/20">
                        <p className="text-msOrange font-black text-4xl mb-1 tracking-tighter">
                          {currentMetrics.reps} <span className="text-xs uppercase opacity-70">/ 1</span>
                        </p>
                        <p className="text-white text-[10px] font-black uppercase tracking-[0.2em]">{t('test.reps_count').split(':')[0]}</p>
                      </div>
                    </div>
                  </>
               )}

            </div>
          </div>

          <div className="px-8 mt-auto">
            {step === 'walk_test' && (
              <button onClick={handleStopWalkTest} className="w-full flex items-center justify-center gap-3 bg-red-600 py-6 rounded-3xl text-white font-black shadow-2xl shadow-red-600/40 animate-in fade-in slide-in-from-bottom-4">
                <Square fill="white" size={24} />
                <span>{t('test.finish_test')}</span>
              </button>
            )}
            {step === 'sit_test' && (
              <button onClick={handleStopSitTest} className="w-full flex items-center justify-center gap-3 bg-red-600 py-6 rounded-3xl text-white font-black shadow-2xl shadow-red-600/40 animate-in fade-in slide-in-from-bottom-4">
                <Square fill="white" size={24} />
                <span>{t('test.finish_test')}</span>
              </button>
            )}
            {(step === 'camera_setup' || step === 'camera_ready' || step === 'walk_ready' || step === 'sit_ready') && (
              <div className="flex flex-col gap-3 w-full">
                <button 
                  onClick={() => {
                     if (step === 'walk_ready' || step === 'walk_test') handleStopWalkTest();
                     else handleStopSitTest();
                  }} 
                  className="w-full flex items-center justify-center gap-3 bg-red-600/20 py-5 rounded-3xl text-white font-black border border-red-500/40"
                >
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
          <p className="text-white/80 font-bold leading-relaxed mb-6">
            {t('test.integrating_data')}
          </p>
          <div className="bg-black/20 p-4 rounded-xl w-full text-right text-sm">
            <p className="font-bold border-b border-white/20 pb-2 mb-2">{t('test.movement_quality')}: {walkResults ? Math.round(walkResults.score) : 0}%</p>
            <p className="font-bold">{t('test.balance_stability')}: {sitResults ? Math.round(sitResults.score) : 0}%</p>
          </div>
        </div>
      )}
    </div>
  );
}
