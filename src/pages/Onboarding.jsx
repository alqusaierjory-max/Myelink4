import React, { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import Button from '../components/Button';
import { Activity, ShieldCheck, HeartPulse } from 'lucide-react';
import { getOnboardingDone, setOnboardingDone, getUser } from '../utils/storage';
import { useLanguage } from '../contexts/LanguageContext';

export default function Onboarding() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const { t, isRTL } = useLanguage();
  const navigate = useNavigate();

  const slides = [
    {
      id: 1,
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center px-8 bg-[#FFF9F5]">
          <img src="/logo.png" alt="Myelink Logo" className="w-64 mb-8 animate-in fade-in zoom-in duration-1000" />
        </div>
      )
    },
    {
      id: 2,
      content: (
        <div className="flex flex-col items-center gap-10 text-center px-8">
          <div className="w-48 h-48 bg-msOrangeLight rounded-full flex items-center justify-center text-msOrange mb-4">
            <HeartPulse size={120} strokeWidth={1} />
          </div>
          <h2 className="text-2xl font-black text-msText leading-tight">{t('onboarding.slide1_title')}</h2>
        </div>
      )
    },
    {
      id: 3,
      content: (
        <div className="flex flex-col items-center gap-10 text-center px-8">
          <div className="w-48 h-48 bg-msOrangeLight rounded-full flex items-center justify-center text-msOrange mb-4">
            <Activity size={120} strokeWidth={1} />
          </div>
          <h2 className="text-2xl font-black text-msText leading-tight">{t('onboarding.slide2_title')}</h2>
        </div>
      )
    },
    {
      id: 4,
      content: (
        <div className="flex flex-col items-center gap-10 text-center px-8">
          <div className="w-48 h-48 bg-msOrangeLight rounded-full flex items-center justify-center text-msOrange mb-4">
            <ShieldCheck size={120} strokeWidth={1} />
          </div>
          <h2 className="text-2xl font-black text-msText leading-tight">{t('onboarding.slide3_title')}</h2>
        </div>
      )
    }
  ];

  useEffect(() => {
    if (getUser()) {
      navigate('/dashboard', { replace: true });
    } else if (getOnboardingDone()) {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  const handleTouchStart = (e) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    if (!touchStart) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;

    // Flip skip direction for RTL swiping if necessary, but usually swipe left is "next"
    if (diff > 50) nextSlide();
    if (diff < -50) prevSlide();
    setTouchStart(null);
  };

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    setOnboardingDone();
    navigate('/login');
  };

  return (
    <div 
      className={`flex flex-col h-full bg-white relative overflow-hidden ${isRTL ? 'rtl' : 'ltr'}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {currentSlide < slides.length - 1 && (
        <button 
          onClick={handleComplete}
          className={`absolute top-6 ${isRTL ? 'left-6' : 'right-6'} z-20 text-msDarkGray font-bold text-sm tracking-wider uppercase hover:text-msOrange`}
        >
          {t('onboarding.skip')}
        </button>
      )}

      <div className="flex-1 relative">
        {slides.map((slide, index) => (
          <div 
            key={slide.id}
            className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ease-in-out ${
              index === currentSlide ? 'translate-x-0 opacity-100' : 
              index < currentSlide ? (isRTL ? '-translate-x-full' : 'translate-x-full') + ' opacity-0' : 
              (isRTL ? 'translate-x-full' : '-translate-x-full') + ' opacity-0'
            }`}
          >
            {slide.content}
          </div>
        ))}
      </div>

      <div className="px-8 pb-12 flex flex-col gap-8 justify-center items-center">
        
        {/* Pagination Dots */}
        <div className="flex gap-2">
          {slides.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-2 rounded-full transition-all duration-300 ${
                currentSlide === idx ? 'w-8 bg-msOrange' : 'w-2 bg-msGray'
              }`}
            />
          ))}
        </div>

        <div className="w-full">
          {currentSlide < slides.length - 1 ? (
             <Button variant="secondary" onClick={nextSlide} className="w-full text-msText font-bold rounded-full py-4 uppercase tracking-widest">
               {t('common.next')}
             </Button>
          ) : (
            <Button onClick={handleComplete} className="w-full shadow-lg shadow-msOrange/30 animate-in fade-in zoom-in-95 duration-300 rounded-full py-4 uppercase tracking-widest">
              {t('onboarding.start')}
            </Button>
          )}
        </div>
        
      </div>
    </div>
  );
}
