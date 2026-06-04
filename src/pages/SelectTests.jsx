import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import Button from '../components/Button';
import { PenTool, Footprints, Hand, X, Info, Play, CheckCircle2, Lock } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { getTestState } from '../utils/storage';

export default function SelectTests() {
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const [selectedInstructions, setSelectedInstructions] = useState(null);
  const [testState, setTestState] = useState({});

  useEffect(() => {
    setTestState(getTestState() || {});
  }, []);

  const tests = [
    {
      id: 'shape',
      title: t('dashboard.shape_tests'),
      icon: <PenTool size={32} />,
      description: t('profile.shape_desc'),
      instructions: t('profile.shape_instr'),
      isLocked: false,
      isCompleted: testState.shapeCompleted
    },
    {
      id: 'mobility',
      title: t('dashboard.mobility_tests'),
      icon: <Footprints size={32} />,
      description: t('profile.mobility_desc'),
      instructions: t('profile.mobility_instr'),
      isLocked: !testState.shapeCompleted,
      isCompleted: testState.mobilityCompleted
    },
    {
      id: 'pinching',
      title: t('dashboard.pinching_tests'),
      icon: <Hand size={32} />,
      description: t('profile.pinching_desc'),
      instructions: t('profile.pinching_instr'),
      isLocked: !testState.mobilityCompleted,
      isCompleted: testState.pinchingCompleted
    }
  ];

  const allCompleted = tests.every(t => t.isCompleted);

  return (
    <div className={`flex flex-col h-full bg-white relative ${isRTL ? 'rtl font-sans' : 'ltr font-sans'}`}>
      <TopBar title={t('dashboard.test_type')} showBack={true} showNotification={false} />
      
      <div className="flex-1 overflow-y-auto px-6 py-8 pb-32 hide-scrollbar flex flex-col gap-6">
        <p className={`text-msDarkGray font-black text-sm leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>
          {t('test.mandatory_sequence')}
        </p>

        {allCompleted && (
          <div className="bg-msBlue/10 p-5 rounded-3xl border-2 border-msBlue text-center animate-in fade-in zoom-in mb-2">
             <h3 className="font-black text-msBlue text-lg mb-2">{t('profile.all_completed')}</h3>
             <Button onClick={() => navigate('/analysis')} className="w-full rounded-2xl py-3 shadow-lg shadow-msBlue/20 bg-msBlue hover:bg-msBlue/90">{t('profile.view_analysis')}</Button>
          </div>
        )}
        
    <div className="flex flex-col gap-6 ">
          {tests.map((test, index) => (
            <div key={test.id} className={`rounded-[40px] p-6 border-2 transition-all group flex flex-col items-center text-center relative ${
              test.isCompleted 
                ? 'bg-green-50 border-green-200' 
                : test.isLocked 
                  ? 'bg-msGray/10 border-msGray/40 opacity-70' 
                  : 'bg-white border-msOrange/30 shadow-md hover:border-msOrange shadow-msOrange/5'
            }`}>
              
              {test.isCompleted && (
                <div className={`absolute top-6 ${isRTL ? 'right-6' : 'left-6'} text-green-500`}>
                  <CheckCircle2 size={24} />
                </div>
              )}

              {test.isLocked && (
                <div className={`absolute top-6 ${isRTL ? 'right-6' : 'left-6'} text-msDarkGray`}>
                  <Lock size={20} />
                </div>
              )}

              <div className={`w-20 h-20 rounded-[30px] flex items-center justify-center mb-5 transition-transform ${
                test.isCompleted ? 'bg-green-100 text-green-600' : test.isLocked ? 'bg-msGray text-msDarkGray' : 'bg-msOrangeLight text-msOrange group-hover:scale-110 shadow-lg shadow-msOrange/10'
              }`}>
                {test.icon}
              </div>
              <h3 className="text-xl font-black text-msText mb-2">{test.title}</h3>
              <p className="text-msDarkGray font-bold text-sm mb-6 px-2 leading-relaxed">{test.description}</p>
              
              <div className="flex gap-4 w-full mt-auto">
                <button 
                  onClick={() => setSelectedInstructions(test)} 
                  disabled={test.isLocked && !test.isCompleted}
                  className={`flex-1 h-14 rounded-3xl border-2 font-black text-sm flex items-center justify-center gap-2 transition-colors ${
                    (test.isLocked && !test.isCompleted) ? 'border-msGray/50 text-msDarkGray/50' : 'border-msGray bg-white text-msText hover:bg-msGray'
                  }`}
                >
                  <Info size={18} />
                  <span>{t('test.instructions')}</span>
                </button>
                <Button 
                  onClick={() => {
                    if (test.isCompleted) return; // Can't retake immediately in this flow
                    navigate(`/test/${test.id}`);
                  }} 
                  disabled={test.isLocked || test.isCompleted}
                  className={`flex-1 h-14 rounded-3xl font-black text-sm flex items-center justify-center gap-2 ${
                    test.isCompleted ? 'bg-green-500 text-white shadow-green-500/20 shadow-lg' : ''
                  }`}
                >
                  {test.isCompleted ? (
                    <>
                      <CheckCircle2 size={18} />
                      <span>{t('test.completed')}</span>
                    </>
                  ) : test.isLocked ? (
                    <>
                      <Lock size={18} />
                      <span>{t('test.locked')}</span>
                    </>
                  ) : (
                    <>
                      <Play size={18} fill="currentColor" />
                      <span>{t('test.start_test')}</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <BottomNav />

      {/* Instructions Bottom Sheet */}
      {selectedInstructions && (
        <div className="fixed inset-0 bg-msText/40 backdrop-blur-md z-[9999] flex items-end animate-in fade-in duration-300 px-4">
          <div className="bg-white w-full rounded-t-[48px] p-8 pb-10 shadow-2xl animate-in slide-in-from-bottom-full duration-500 max-w-lg mx-auto">
            <div className="w-12 h-1.5 bg-msGray rounded-full mx-auto mb-8"></div>
            
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-3xl font-black text-msText">{selectedInstructions.title}</h3>
              <button 
                onClick={() => setSelectedInstructions(null)}
                className="w-12 h-12 bg-msGray rounded-full flex items-center justify-center text-msText hover:bg-msGray/80 transition-all border border-msGray"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="bg-msOrangeLight/30 p-8 rounded-[40px] border-2 border-msOrange/20 mb-10 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                 <Info size={120} />
              </div>
              <h4 className="font-black text-msText text-lg mb-4 flex items-center gap-3 relative z-10">
                <div className="w-8 h-8 rounded-lg bg-msOrange text-white flex items-center justify-center">
                   <Info size={18} />
                </div>
                <span>{t('test.instructions')}</span>
              </h4>
              <p className={`text-msText font-bold leading-relaxed relative z-10 ${isRTL ? 'text-right' : 'text-left'}`}>
                {selectedInstructions.instructions}
              </p>
            </div>

            {!selectedInstructions.isCompleted && !selectedInstructions.isLocked && (
              <Button 
                onClick={() => {
                  const id = selectedInstructions.id;
                  setSelectedInstructions(null);
                  navigate(`/test/${id}`);
                }}
                className="w-full h-16 rounded-3xl text-lg font-black shadow-xl shadow-msOrange/20"
              >
                {t('test.got_it_start')}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
