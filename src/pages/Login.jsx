import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../components/Button';
import Input from '../components/Input';
import { Mail, Lock, Eye, EyeOff, Apple, Globe, ArrowLeft, ArrowRight } from 'lucide-react';
import { setUser, getRegisteredUsers } from '../utils/storage';
import { useToast } from '../contexts/ToastContext';
import { useLanguage } from '../contexts/LanguageContext';

export default function Login() {
  const [showForm, setShowForm] = useState(false);
  const [tab, setTab] = useState('patient');
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { showToast } = useToast();
  const { t, isRTL } = useLanguage();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    if (!email || !password) {
      showToast(t('login.error_missing'), "error");
      return;
    }
    const users = getRegisteredUsers();
    const user = users.find(u => u.email === email && u.password === password && u.role === tab);

    if (user) {
      setUser(user);
      showToast(t('login.success_login'), "success");
      navigate(tab === 'admin' ? '/admin' : '/dashboard');
    } else {
      showToast(t('login.invalid_credentials') || "Invalid Credentials", "error");
    }
  };

  if (!showForm) {
    return (
   <div className="flex flex-col h-full bg-white p-8 ">
        <div className="flex-1 flex flex-col items-center justify-center text-center pt-8">
           <div className="relative mb-12">
             <div className="absolute -top-12 -left-12 w-24 h-24 bg-msOrangeLight rounded-full opacity-50 blur-xl"></div>
             <div className="absolute -bottom-8 -right-8 w-20 h-20 bg-msOrange/10 rounded-full blur-lg"></div>
             <img src="/logo.png" alt="Logo" className="w-48 relative z-10" />
           </div>

           <h1 className="text-3xl font-black text-msText mb-2">{t('login.welcome_back')}</h1>
           <p className="text-msDarkGray font-medium mb-12">{t('login.subtitle')}</p>

           <div className="w-full flex flex-col gap-4">
              <button className="flex items-center justify-center gap-4 w-full py-4 px-6 border-2 border-msGray rounded-full font-bold text-msText hover:bg-msGray transition-all">
                <Apple size={24} className="fill-current" />
                <span>{t('login.apple_login')}</span>
              </button>
              <button className="flex items-center justify-center gap-4 w-full py-4 px-6 bg-msOrange text-white rounded-full font-bold shadow-lg shadow-msOrange/30 hover:opacity-90 transition-all">
                <Globe size={24} />
                <span>{t('login.google_login')}</span>
              </button>
              <button 
                onClick={() => setShowForm(true)}
                className="flex items-center justify-center gap-4 w-full py-4 px-6 border-2 border-msOrange text-msOrange rounded-full font-bold hover:bg-msOrangeLight transition-all"
              >
                <Mail size={24} />
                <span>{t('login.email_login')}</span>
              </button>
           </div>
        </div>

        <div className="mt-auto pt-8 text-center">
          <p className="text-msDarkGray font-medium">
            {t('login.new_user')}{' '}
            <Link to="/register" className="text-msOrange font-black border-b-2 border-msOrange">
              {t('login.create_account')}
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
  <div className={`flex flex-col h-full bg-white p-6 `}>
      <button 
        onClick={() => setShowForm(false)}
        className="w-10 h-10 flex items-center justify-center rounded-full border border-msGray text-msDarkGray mb-8"
      >
        {isRTL ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
      </button>

      <h1 className={`text-3xl font-black text-msText mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('login.title')}</h1>
      <p className={`text-msDarkGray mb-8 font-medium ${isRTL ? 'text-right' : 'text-left'}`}>{t('login.enter_data')}</p>

      <div className="flex p-1 bg-msGray rounded-full mb-8">
        <button 
          className={`flex-1 py-3 rounded-full text-sm font-black transition-all ${tab === 'patient' ? 'bg-msOrange text-white shadow-md' : 'text-msDarkGray'}`}
          onClick={() => setTab('patient')}
        >
          {t('login.patient')}
        </button>
        <button 
          className={`flex-1 py-3 rounded-full text-sm font-black transition-all ${tab === 'admin' ? 'bg-msOrange text-white shadow-md' : 'text-msDarkGray'}`}
          onClick={() => setTab('admin')}
        >
          {t('login.admin')}
        </button>
      </div>

      <form onSubmit={handleLogin} className="flex flex-col gap-6 flex-1">
        <Input 
          label={t('login.email')} 
          placeholder="example@mail.com" 
          type="email" 
          icon={<Mail size={20} />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        
        <Input 
          label={t('login.password')} 
          placeholder="********" 
          type={showPassword ? "text" : "password"} 
          icon={<Lock size={20} />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          action={
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)}
              className="text-msDarkGray hover:text-msOrange transition-colors"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          }
        />

        <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'}`}>
          <Link to="/forgot-password" virtual className="text-sm font-bold text-msDarkGray hover:text-msOrange">
            {t('login.forgot_password')}
          </Link>
        </div>

        <div className="mt-auto pb-4">
          <Button type="submit" className="rounded-full py-4 text-xl">
            {t('login.title')}
          </Button>
        </div>
      </form>
    </div>
  );
}
