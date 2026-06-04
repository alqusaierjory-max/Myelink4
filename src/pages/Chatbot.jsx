import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Button from '../components/Button';
import { Send, ShieldAlert } from 'lucide-react';
import { clearTestState } from '../utils/storage';
import { useLanguage } from '../contexts/LanguageContext';

export default function Chatbot() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode'); // 'pretest', 'posttest', or null/generic
  
  const { t, isRTL } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  // Pretest states
  const [currentQ, setCurrentQ] = useState(0);
  const [failed, setFailed] = useState(null);

  const messagesEndRef = useRef(null);
  const hasRun = useRef(false);

  // Pretest specific content
  const PRETEST_QUESTIONS = [
    { id: 'lighting', text: t('chatbot.q_lighting'), failTip: t('chatbot.tip_lighting') },
    { id: 'camera', text: t('chatbot.q_camera'), failTip: t('chatbot.tip_camera') },
    { id: 'hand', text: t('chatbot.q_hand'), failTip: t('chatbot.tip_hand') },
    { id: 'relapse', text: t('chatbot.q_relapse'), failTip: t('chatbot.tip_relapse') },
    { id: 'distraction', text: t('chatbot.q_distraction'), failTip: t('chatbot.tip_distraction') }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    if (mode === 'pretest') {
      clearTestState();
      setMessages([{ sender: 'bot', text: t('chatbot.pretest_greeting') }]);
      setTimeout(() => {
        askQuestion(0);
      }, 1500);
    } else if (mode === 'posttest') {
      const stability = "Stable";
      setMessages([
        { sender: 'bot', text: t('chatbot.posttest_greeting') + t('dashboard.good') + " (" + stability + ")." },
        { sender: 'bot', text: t('chatbot.ask_print') }
      ]);
    } else {
      // General FAQ bot
      setMessages([{ sender: 'bot', text: t('faq_bot.greeting') }]);
    }
  }, [mode, t]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // General Bot Logic
  const getBotResponse = (text) => {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('hi') || lowerText.includes('hello') || lowerText.includes('مرحبا') || lowerText.includes('هلا')) {
      return t('faq_bot.greeting_reply');
    }
    if (lowerText.includes('thanks') || lowerText.includes('thank') || lowerText.includes('شكرا') || lowerText.includes('يعطيك العافية')) {
      return t('faq_bot.thanks_reply');
    }
    if (lowerText.includes('app') || lowerText.includes('تطبيق') || lowerText.includes('myelink')) {
      return t('faq_bot.answer_app');
    }
    if (lowerText.includes('test') || lowerText.includes('اختبار') || lowerText.includes('start') || lowerText.includes('ابدأ')) {
      return t('faq_bot.answer_test');
    }
    if (lowerText.includes('edss')) {
      return t('faq_bot.answer_edss');
    }
    return t('faq_bot.answer_default');
  };

  const handleSendText = () => {
    if (!inputValue.trim()) return;
    
    const newMessage = { sender: 'user', text: inputValue };
    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const responseText = getBotResponse(newMessage.text);
      setMessages(prev => [...prev, { sender: 'bot', text: responseText }]);
      setIsTyping(false);
    }, 1200);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSendText();
  };

  // Pretest specific Logic
  const askQuestion = (idx) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, { sender: 'bot', text: PRETEST_QUESTIONS[idx].text }]);
    }, 1000);
  };

  const handlePretestAnswer = (answerStr, isYes) => {
    setMessages(prev => [...prev, { sender: 'user', text: answerStr }]);
    
    if (!isYes) {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setFailed(PRETEST_QUESTIONS[currentQ].failTip);
      }, 1000);
      return;
    }

    if (currentQ < PRETEST_QUESTIONS.length - 1) {
      setCurrentQ(prev => prev + 1);
      askQuestion(currentQ + 1);
    } else {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [...prev, { sender: 'bot', text: t('chatbot.pretest_done') }]);
        setTimeout(() => navigate('/select-tests'), 1500);
      }, 1000);
    }
  };

  const handlePostTestAction = (print) => {
    if (print) {
      setMessages(prev => [...prev, { sender: 'bot', text: "Printing report..." }]);
    }
    setTimeout(() => navigate('/dashboard'), 1500);
  };

  const resetChatbot = () => {
    setFailed(null);
    setCurrentQ(0);
    setMessages([{ sender: 'bot', text: t('chatbot.pretest_restart') }]);
    askQuestion(0);
  };

  return (
    <div className={`flex flex-col h-full bg-white relative ${isRTL ? 'rtl font-sans' : 'ltr font-sans'}`}>
      <TopBar title={t('dashboard.chatbot_button')} showBack={true} showNotification={false} />
      
      {/* Messages Area */}
      <div className={`flex-1 overflow-y-auto px-6 py-6 hide-scrollbar flex flex-col gap-6 ${(!mode || mode === 'general') ? 'pb-24' : 'pb-40'}`}>
        {messages.map((m, idx) => (
          <div 
            key={idx} 
            className={`flex flex-col max-w-[85%] ${m.sender === 'user' ? (isRTL ? 'self-start' : 'self-end') : (isRTL ? 'self-end' : 'self-start')}`}
          >
            <div className={`p-4 rounded-3xl text-sm font-bold leading-relaxed animate-in fade-in zoom-in-95 duration-300 ${
              m.sender === 'user' 
                ? `bg-msOrange text-white ${isRTL ? 'rounded-tl-none' : 'rounded-tr-none'}` 
                : `bg-msGray text-msText ${isRTL ? 'rounded-tr-none' : 'rounded-tl-none'} border border-msGray shadow-sm ${isRTL ? 'text-right' : 'text-left'}`
            }`}>
              {m.text}
            </div>
            {m.sender === 'bot' && (
              <span className={`text-[10px] font-black text-msDarkGray mt-2 uppercase tracking-widest ${isRTL ? 'ml-1' : 'mr-1'}`}>Myelink Assistant</span>
            )}
          </div>
        ))}

        {isTyping && (
          <div className={`${isRTL ? 'self-end' : 'self-start'} bg-msGray rounded-3xl ${isRTL ? 'rounded-tr-none' : 'rounded-tl-none'} p-4 flex items-center gap-1.5 animate-in fade-in duration-200`}>
            <div className="w-2 h-2 bg-msOrange rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-msOrange rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
            <div className="w-2 h-2 bg-msOrange rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
          </div>
        )}

        {failed && mode === 'pretest' && (
           <div className="bg-red-50 border-2 border-red-100 p-6 rounded-[32px] shadow-sm text-center animate-in slide-in-from-bottom-8 duration-500 mx-2 mt-4 flex-shrink-0">
              <ShieldAlert size={48} className="text-red-500 mx-auto mb-4" />
              <h3 className="font-black text-red-800 text-lg mb-2">{t('chatbot.not_ready')}</h3>
              <p className="text-red-700 font-bold text-sm mb-6 leading-relaxed">{failed}</p>
              <Button onClick={resetChatbot} className="w-full bg-red-500 rounded-2xl py-4 shadow-red-500/20">{t('chatbot.try_again')}</Button>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area (Generic Mode) */}
      {(!mode || mode === 'general') && (
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-msGray">
          <div className={`flex items-center bg-msGray rounded-full p-2 pr-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={t('faq_bot.placeholder')}
              className={`flex-1 bg-transparent border-none outline-none px-4 text-msText font-bold text-sm ${isRTL ? 'text-right' : 'text-left'}`}
            />
            <button
              onClick={handleSendText}
              disabled={!inputValue.trim() || isTyping}
              className={`w-10 h-10 rounded-full bg-msOrange text-white flex items-center justify-center shrink-0 disabled:opacity-50 transition-opacity ${isRTL ? 'mr-auto ml-0' : 'ml-auto mr-0'}`}
              title={t('faq_bot.send')}
            >
              <Send size={18} className={isRTL ? 'rotate-180 -ml-1' : 'ml-1'} />
            </button>
          </div>
        </div>
      )}

      {/* Button Wizard Area (Pretest) */}
      {!isTyping && !failed && messages.length > 0 && messages[messages.length - 1]?.sender === 'bot' && mode === 'pretest' && (
        <div className="absolute bottom-6 left-6 right-6">
           <div className="flex gap-4">
             <Button onClick={() => handlePretestAnswer(isRTL ? "لا" : "No", false)} variant="secondary" className="flex-1 rounded-2xl py-4 bg-msGray text-msText font-black border-none text-red-500">{isRTL ? "لا" : "No"}</Button>
             <Button onClick={() => handlePretestAnswer(isRTL ? "نعم" : "Yes", true)} className="flex-1 rounded-2xl py-4 font-black">{isRTL ? "نعم" : "Yes"}</Button>
           </div>
        </div>
      )}

      {/* Button Wizard Area (Posttest) */}
      {mode === 'posttest' && messages.length === 2 && (
        <div className="absolute bottom-6 left-6 right-6">
           <div className="flex gap-4">
             <Button onClick={() => handlePostTestAction(false)} variant="secondary" className="flex-1 rounded-2xl py-4 bg-msGray text-msText font-black border-none">{t('chatbot.no_print')}</Button>
             <Button onClick={() => handlePostTestAction(true)} className="flex-1 rounded-2xl py-4 font-black">{t('chatbot.yes_print')}</Button>
           </div>
        </div>
      )}
    </div>
  );
}
