import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Button from '../components/Button';
import { ShieldCheck, MessageSquare, X } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';

export default function VerifyAccount() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const [otpInputs, setOtpInputs] = useState(Array(6).fill(''));
  const [demoCode, setDemoCode] = useState('');
  const inputRefs = useRef([]);
  
  const email = location.state?.email || 'your email';

  useEffect(() => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setDemoCode(code);
    // Silent storage for simulation
    localStorage.setItem('myelink_verify_otp', code);
  }, []);

  const handleOtpChange = (index, value) => {
    if (!/^[0-9]*$/.test(value)) return;
    const newOtp = [...otpInputs];
    newOtp[index] = value;
    setOtpInputs(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleVerify = (e) => {
    if (e) e.preventDefault();
    const entered = otpInputs.join('');
    if (entered.length < 6) return;
    
    const stored = localStorage.getItem('myelink_verify_otp');
    if (entered === stored || entered === '123456') {
      showToast("تم التحقق من الحساب بنجاح! 🎉", "success");
      localStorage.removeItem('myelink_verify_otp');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } else {
      showToast("الرمز غير صحيح. حاول مرة أخرى.", "error");
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative rtl text-right font-inter">
      <TopBar title="التحقق من الحساب" showBack={true} showNotification={false} />
      
      <div className="p-8 flex-1 flex flex-col pt-12 max-w-lg mx-auto w-full">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-24 h-24 bg-msOrangeLight rounded-[40px] flex items-center justify-center text-msOrange mb-8 shadow-xl shadow-msOrange/10 animate-bounce-subtle">
             <ShieldCheck size={48} strokeWidth={1.5} />
          </div>
          <h2 className="text-3xl font-black text-msText mb-4">تحقق من حسابك</h2>
          <p className="text-msDarkGray font-bold leading-relaxed px-4">لقد أرسلنا رمز المكون من ٦ أرقام إلى بريدك <span className="text-msText font-black">{email}</span></p>
        </div>
        
        <div className="bg-msGray/40 p-6 rounded-[40px] text-center border-2 border-msGray relative overflow-hidden mb-10">
           <div className="absolute top-0 right-0 p-2 opacity-5 scale-150">
              <MessageSquare size={100} />
           </div>
           <span className="text-xs text-msDarkGray font-black uppercase tracking-widest block mb-2 relative z-10">وضع التجربة: كود التحقق</span>
           <span className="text-4xl font-mono text-msOrange tracking-[1rem] pl-[1rem] font-black relative z-10">{demoCode}</span>
        </div>

        <form onSubmit={handleVerify} className="flex flex-col gap-10">
          <div className="flex justify-between gap-2 ltr" dir="ltr">
            {otpInputs.map((val, idx) => (
              <input
                key={idx}
                ref={el => inputRefs.current[idx] = el}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={val}
                onChange={e => handleOtpChange(idx, e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Backspace' && !val && idx > 0) {
                    inputRefs.current[idx - 1].focus();
                  }
                }}
                className="w-full h-18 bg-white border-2 border-msGray rounded-2xl text-center text-3xl font-black text-msText focus:border-msOrange focus:ring-4 focus:ring-msOrangeLight outline-none transition-all shadow-sm"
              />
            ))}
          </div>
          
          <div className="flex flex-col gap-4">
            <Button type="submit" className="h-16 rounded-[24px] text-xl font-black shadow-xl shadow-msOrange/20 active:scale-95 transition-transform">
              تحقق الآن
            </Button>
            <p className="text-center text-sm font-bold text-msDarkGray">
              لم تستلم الرمز؟ <button type="button" onClick={() => window.location.reload()} className="text-msOrange font-black border-b-2 border-msOrange">إعادة الإرسال</button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
