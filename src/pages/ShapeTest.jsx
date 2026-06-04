import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Button from '../components/Button';
import ExitGuard from '../components/ExitGuard';
import { updateTestState, clearTestState } from '../utils/storage';
import { Check, Hand, RotateCcw, Lock } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const SHAPES = [
  { id: 'spiral', token: 'test.spiral' },
  { id: 'square', token: 'test.square' },
  { id: 'circle', token: 'test.circle' },
  { id: 'figure8', token: 'test.figure8' },
];

export default function ShapeTest() {
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const [step, setStep] = useState('instructions'); // instructions, hand_selection, shape_list, canvas, summary
  const [selectedHand, setSelectedHand] = useState(null);
  const [completedShapes, setCompletedShapes] = useState({});
  const [activeShape, setActiveShape] = useState(null);
  
  // Canvas states
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [attempts, setAttempts] = useState(1);
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const contextRef = useRef(null);

  useEffect(() => {
    let interval;
    if (timerActive) {
      interval = setInterval(() => setTimer(t => t + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientWidth;
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#FF823C';
    contextRef.current = ctx;
    drawGuide(ctx, canvas.width, canvas.height, activeShape.id);
  };

  useEffect(() => {
    if (step === 'canvas') {
      initCanvas();
    }
  }, [step, activeShape]);

  const drawGuide = (ctx, width, height, shapeId) => {
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = '#F3F4F6'; 
    ctx.lineWidth = 14;
    ctx.beginPath();
    
    const cx = width / 2;
    const cy = height / 2;
    const r = width * 0.35;

    if (shapeId === 'circle') {
      ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    } else if (shapeId === 'square') {
      ctx.rect(cx - r, cy - r, r * 2, r * 2);
    } else if (shapeId === 'figure8') {
      ctx.arc(cx, cy - r/2, r/2, 0, 2 * Math.PI);
      ctx.moveTo(cx + r/2, cy + r/2);
      ctx.arc(cx, cy + r/2, r/2, 0, 2 * Math.PI);
    } else if (shapeId === 'spiral') {
      for(let i=0; i<300; i++) {
        let angle = 0.1 * i;
        let x = cx + (1 + angle)*Math.cos(angle)*1.5;
        let y = cy + (1 + angle)*Math.sin(angle)*1.5;
        ctx.lineTo(x, y);
      }
    }
    
    ctx.stroke();
    ctx.strokeStyle = '#FF823C';
    ctx.lineWidth = 6;
    ctx.beginPath();
  };

  const startDrawing = ({ nativeEvent }) => {
    if (!timerActive) setTimerActive(true);
    const { offsetX, offsetY } = nativeEvent;
    contextRef.current.beginPath();
    contextRef.current.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const draw = ({ nativeEvent }) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = nativeEvent;
    contextRef.current.lineTo(offsetX, offsetY);
    contextRef.current.stroke();
  };

  const stopDrawing = () => {
    contextRef.current.closePath();
    setIsDrawing(false);
  };

  const startDrawingTouch = (e) => {
    if (!timerActive) setTimerActive(true);
    const touch = e.touches[0];
    const rect = canvasRef.current.getBoundingClientRect();
    contextRef.current.beginPath();
    contextRef.current.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
    setIsDrawing(true);
  };

  const drawTouch = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvasRef.current.getBoundingClientRect();
    contextRef.current.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
    contextRef.current.stroke();
  };

  const handleSubmitAttempt = () => {
    if (attempts < 3) {
      setAttempts(a => a + 1);
      initCanvas();
    } else {
      handleCompleteShape();
    }
  };

  const handleCompleteShape = () => {
      setCompletedShapes(prev => ({ ...prev, [activeShape.id]: true }));
      setStep('shape_list');
  };

  const handleFinishAll = () => {
    const successCount = Object.keys(completedShapes).length;
    const accuracy = (successCount / SHAPES.length) * 100;
    updateTestState({ drawingAccuracy: accuracy, shapeCompleted: true, dominantHand: selectedHand });
    navigate('/select-tests');
  };

  const currentShapeIndex = SHAPES.findIndex(s => !completedShapes[s.id]);
  const allCompleted = Object.keys(completedShapes).length === SHAPES.length;

  return (
    <div className={`flex flex-col h-full bg-white relative ${isRTL ? 'rtl font-sans' : 'ltr font-sans'} ${isRTL ? 'text-right' : 'text-left'}`}>
      <TopBar title={t('dashboard.shape_tests')} showBack={true} showNotification={false} />
      
      <ExitGuard active={step !== 'instructions' && step !== 'summary'} onConfirm={clearTestState} />

      <div className="flex-1 flex flex-col p-6 animate-in fade-in duration-500">
        
        {step === 'instructions' && (
          <div className="flex flex-col flex-1 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
              <div className="w-48 h-48 bg-gradient-to-tr from-msOrange/20 to-msOrange/5 rounded-[40px] flex items-center justify-center text-msOrange mb-12 shadow-2xl shadow-msOrange/10 relative">
                <div className="absolute inset-0 bg-msOrange/5 rounded-[40px] animate-pulse"></div>
                <Hand size={80} strokeWidth={1.5} className="relative z-10" />
              </div>
              
              <h2 className="text-3xl font-black text-msText mb-4 tracking-tight">
                {t('dashboard.shape_tests')}
              </h2>
              <p className="text-msDarkGray font-bold mb-10 max-w-xs mx-auto leading-relaxed">
                {t('profile.shape_desc')}
              </p>

              <div className="w-full max-w-sm bg-msGray/30 rounded-[32px] p-6 space-y-4 mb-8">
                {t('test.shape_steps').map((stepText, i) => (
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
                onClick={() => setStep('hand_selection')} 
                className="w-full rounded-3xl py-6 text-xl font-black shadow-2xl shadow-msOrange/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                {t('test.start_test')}
              </Button>
            </div>
          </div>
        )}

        {step === 'hand_selection' && (
          <div className="flex flex-col items-center justify-center flex-1">
             <h2 className="text-2xl font-black text-msText mb-12">{t('test.choose_hand')}</h2>
             <div className="flex flex-col gap-6 w-full max-w-xs">
                <button 
                  onClick={() => { setSelectedHand('left'); setStep('shape_list'); }}
                  className="flex flex-col items-center justify-center gap-4 p-8 rounded-[40px] bg-msGray text-msText hover:bg-msOrangeLight hover:text-msOrange transition-all"
                >
                  <Hand size={64} className={isRTL ? "transform -scale-x-100" : ""} />
                  <span className="font-black text-lg">{t('test.left_hand')}</span>
                </button>
                <button 
                  onClick={() => { setSelectedHand('right'); setStep('shape_list'); }}
                  className="flex flex-col items-center justify-center gap-4 p-8 rounded-[40px] bg-msGray text-msText hover:bg-msOrangeLight hover:text-msOrange transition-all"
                >
                  <Hand size={64} className={isRTL ? "" : "transform -scale-x-100"} />
                  <span className="font-black text-lg">{t('test.right_hand')}</span>
                </button>
             </div>
          </div>
        )}

        {step === 'shape_list' && (
           <div className="flex flex-col gap-4">
             <h2 className="text-xl font-black text-msText mb-4">{t('dashboard.shape_tests')}</h2>
             <div className="grid grid-cols-1 gap-4">
               {SHAPES.map((s, idx) => {
                 const isCompleted = completedShapes[s.id];
                 const isLocked = !isCompleted && idx > currentShapeIndex;
                 const isNext = idx === currentShapeIndex;

                 return (
                   <button 
                     key={s.id} 
                     onClick={() => {
                       if (isNext) {
                         setActiveShape(s);
                         setAttempts(1);
                         setTimer(0);
                         setTimerActive(false);
                         setStep('canvas');
                       }
                     }}
                     disabled={isLocked || isCompleted}
                     className={`flex items-center justify-between p-5 rounded-3xl border-2 transition-all ${
                       isCompleted 
                         ? 'bg-green-50 border-green-200 text-green-700' 
                         : isLocked 
                           ? 'bg-msGray/10 border-msGray/30 text-msDarkGray/50' 
                           : 'bg-white border-msOrange shadow-lg shadow-msOrange/10 text-msText'
                     }`}
                   >
                     <span className="font-black">{t(s.token)}</span>
                     {isCompleted ? (
                       <Check size={24} className="text-green-500" />
                     ) : isLocked ? (
                       <Lock size={20} className="text-msDarkGray/40" />
                     ) : (
                       <div className="w-6 h-6 rounded-full border-2 border-msOrange animate-pulse"></div>
                     )}
                   </button>
                 );
               })}
             </div>

             {allCompleted && (
               <div className="mt-auto pt-12">
                 <Button onClick={() => setStep('summary')} className="w-full rounded-2xl py-4 shadow-lg shadow-msOrange/20">{t('test.completed')}</Button>
               </div>
             )}
           </div>
        )}

        {step === 'canvas' && (
          <div className="flex flex-col h-full animate-in zoom-in-95 duration-300">
             <div className="flex justify-between items-center mb-8">
               <div className={isRTL ? "text-right" : "text-left"}>
                  <h2 className="text-2xl font-black text-msText">{t('test.draw_instruct')} {t(activeShape.token)}</h2>
                  <p className="text-xs font-bold text-msDarkGray">{t('test.attempt')} {attempts} {t('test.of')} 3</p>
               </div>
               <div className="bg-msGray px-4 py-2 rounded-2xl font-black text-msOrange text-xl">
                 {Math.floor(timer / 60).toString().padStart(2, '0')}:{(timer % 60).toString().padStart(2, '0')}
               </div>
            </div>

            <div className="w-full aspect-square bg-msGray/20 border-4 border-dashed border-msGray rounded-[40px] overflow-hidden mb-8 relative touch-none">
              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawingTouch}
                onTouchMove={drawTouch}
                onTouchEnd={stopDrawing}
                className="w-full h-full touch-none"
              />
            </div>

            <div className="w-full mt-auto">
              <Button onClick={handleSubmitAttempt} className="w-full rounded-2xl font-black py-4">
                 {attempts < 3 ? t('common.next') : t('test.completed')}
              </Button>
            </div>
            {attempts < 3 && (
               <Button variant="secondary" onClick={handleCompleteShape} className="mt-4 rounded-2xl shadow-none border-none text-msDarkGray underline">
                 {t('test.finish_drawing')}
               </Button>
            )}
          </div>
        )}

        {step === 'summary' && (
          <div className="flex flex-col items-center justify-center flex-1 text-center">
            <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center text-white mb-8 shadow-xl">
              <Check size={48} strokeWidth={3} />
            </div>
            <h2 className="text-3xl font-black text-msText mb-4">{t('test.completed')} 🎉</h2>
            <p className="text-msDarkGray font-bold mb-12">{t('test.completed')}</p>
            
            <Button onClick={handleFinishAll} className="w-full rounded-2xl py-4 shadow-lg shadow-msOrange/20">{t('common.next')}</Button>
          </div>
        )}

      </div>
    </div>
  );
}
