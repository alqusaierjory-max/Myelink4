import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Button from '../components/Button';
import Input from '../components/Input';
import { Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, MessageSquare, Key } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { updateUserPassword } from '../utils/storage';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otpInputs, setOtpInputs] = useState(Array(6).fill(''));
  const [demoCode, setDemoCode] = useState('');
  const [passwords, setPasswords] = useState({ new: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const inputRefs = useRef([]);

  const handleSendCode = (e) => {
    if (e) e.preventDefault();
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      showToast("يرجى إدخال بريد إلكتروني صحيح", "error");
      return;
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    localStorage.setItem('myelink_otp', JSON.stringify({ code, expiry: Date.now() + 10 * 60 * 1000 }));
    setDemoCode(code);
    showToast("تم إرسال الرمز! تحقق من بريدك الإلكتروني.", "success");
    setStep(2);
  };

  const handleOtpChange = (index, value) => {
    if (!/^[0-9]*$/.test(value)) return;
    const newOtp = [...otpInputs];
    newOtp[index] = value;
    setOtpInputs(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();
    const entered = otpInputs.join('');
    if (entered.length < 6) return;
    
    const stored = JSON.parse(localStorage.getItem('myelink_otp'));
    if (!stored) {
      showToast("لم يتم طلب رمز. ابدأ من جديد.", "error");
      return;
    }
    if (Date.now() > stored.expiry) {
      showToast("انتهت صلاحية الرمز. اطلب رمزاً جديداً.", "error");
      return;
    }
    if (entered !== stored.code) {
      showToast("الرمز غير صحيح. حاول مرة أخرى.", "error");
      return;
    }
    setStep(3);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (passwords.new.length < 8) {
      showToast("يجب أن تكون كلمة المرور ٨ أحرف على الأقل", "error");
      return;
    }
    if (passwords.new !== passwords.confirm) {
      showToast("كلمات المرور غير متطابقة", "error");
      return;
    }
    updateUserPassword(email, passwords.new);
    localStorage.removeItem('myelink_otp');
    showToast("تم تحديث كلمة المرور!", "success");
    setTimeout(() => {
      navigate('/login');
    }, 1500);
  };

  return (
    <div className="flex flex-col h-full bg-white relative rtl text-right">
      <TopBar title="إعادة تعيين كلمة المرور" showBack={true} showNotification={false} />
      
      <div className="p-8 flex-1 flex flex-col pt-12 max-w-lg mx-auto w-full">
        {step === 1 && (
     <form onSubmit={handleSendCode} className="flex flex-col gap-8 ">
            <div className="flex flex-col items-center text-center mb-4">
              <div className="w-20 h-20 bg-msOrangeLight rounded-[30px] flex items-center justify-center text-msOrange mb-6 shadow-lg shadow-msOrange/10">
                 <Key size={36} strokeWidth={1.5} />
              </div>
              <h2 className="text-3xl font-black text-msText mb-3">هل نسيت كلمة المرور؟</h2>
              <p className="text-msDarkGray font-bold leading-relaxed px-4">أدخل بريدك الإلكتروني المسجل وسنرسل لك رمز تحقق مكوناً من ٦ أرقام.</p>
            </div>
            <Input 
              label="عنوان البريد الإلكتروني" 
              type="email" 
              placeholder="example@mail.com" 
              icon={<Mail size={20} />}
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <Button type="submit" className="h-16 rounded-3xl text-lg font-black shadow-xl shadow-msOrange/20">إرسال رمز التحقق</Button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyCode} className="flex flex-col gap-8 animate-in slide-in-from-left-8 duration-500">
            <div className="flex flex-col items-center text-center mb-4">
              <div className="w-20 h-20 bg-msOrangeLight rounded-[30px] flex items-center justify-center text-msOrange mb-6 shadow-lg shadow-msOrange/10">
                 <ShieldCheck size={36} strokeWidth={1.5} />
              </div>
              <h2 className="text-3xl font-black text-msText mb-3">تحقق من هويتك</h2>
              <p className="text-msDarkGray font-bold leading-relaxed px-4">لقد أرسلنا رمز المكون من ٦ أرقام إلى بريدك <span className="text-msText">{email}</span></p>
            </div>
            
            <div className="bg-msGray/40 p-5 rounded-[30px] text-center border-2 border-msGray relative overflow-hidden">
               <div className="absolute top-0 right-0 p-2 opacity-5 scale-150">
                  <MessageSquare size={100} />
               </div>
               <span className="text-xs text-msDarkGray font-black uppercase tracking-widest block mb-2 relative z-10">وضع التجربة: كود التحقق</span>
               <span className="text-3xl font-mono text-msOrange tracking-[1rem] pl-[1rem] font-black relative z-10">{demoCode}</span>
            </div>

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
                  className="w-full h-16 bg-white border-2 border-msGray rounded-2xl text-center text-2xl font-black text-msText focus:border-msOrange focus:ring-4 focus:ring-msOrangeLight outline-none transition-all"
                />
              ))}
            </div>
            <Button type="submit" className="h-16 rounded-3xl text-lg font-black shadow-xl shadow-msOrange/20">تحقق من الرمز</Button>
            <p className="text-center text-sm font-bold text-msDarkGray">
              لم تستلم الرمز؟ <button type="button" onClick={handleSendCode} className="text-msOrange font-black border-b-2 border-msOrange">إعادة الإرسال</button>
            </p>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} className="flex flex-col gap-8 animate-in slide-in-from-left-8 duration-500">
            <div className="flex flex-col items-center text-center mb-4">
              <div className="w-20 h-20 bg-msOrangeLight rounded-[30px] flex items-center justify-center text-msOrange mb-6 shadow-lg shadow-msOrange/10">
                 <Lock size={36} strokeWidth={1.5} />
              </div>
              <h2 className="text-3xl font-black text-msText mb-3">كلمة مرور جديدة</h2>
              <p className="text-msDarkGray font-bold leading-relaxed px-4">أنشئ كلمة مرور جديدة قوية مكونة من ٨ أحرف على الأقل.</p>
            </div>
            
            <div className="flex flex-col gap-6">
              <div className="relative">
                <Input 
                  label="كلمة المرور الجديدة" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="********" 
                  icon={<Lock size={20} />} 
                  value={passwords.new}
                  onChange={e => setPasswords({...passwords, new: e.target.value})}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-4 top-[42px] text-msDarkGray hover:text-msOrange transition-colors">
                  {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
                </button>
              </div>
              <Input 
                label="تأكيد كلمة المرور" 
                type={showPassword ? "text" : "password"} 
                placeholder="********" 
                icon={<Lock size={20} />} 
                value={passwords.confirm}
                onChange={e => setPasswords({...passwords, confirm: e.target.value})}
              />
            </div>
            <Button type="submit" className="h-16 rounded-3xl text-lg font-black shadow-xl shadow-msOrange/20">تعيين كلمة المرور</Button>
          </form>
        )}
      </div>
    </div>
  );
}
