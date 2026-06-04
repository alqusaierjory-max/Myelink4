import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import { ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { addRegisteredUser } from '../utils/storage';
import { useLanguage } from '../contexts/LanguageContext';

export default function Register() {
  const { t, isRTL } = useLanguage();
  const [formData, setFormData] = useState({
    name: '', mobile: '', gender: 'female', country: 'KSA', email: '', password: '', confirmPassword: ''
  });
  const [agreed, setAgreed] = useState(false);
  
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleRegister = (e) => {
    e.preventDefault();
    if (!agreed) {
      showToast(t('register.error_terms'), "error");
      return;
    }
    if (!formData.name || !formData.email || !formData.password) {
      showToast(t('register.error_required'), "error");
      return;
    }
    if (formData.password.length < 8) {
      showToast(t('register.error_pwd_length'), "error");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      showToast(t('register.error_pwd_match'), "error");
      return;
    }
    const newUser = { ...formData, role: 'patient' };
    delete newUser.confirmPassword;
    const success = addRegisteredUser(newUser);
    
    if (!success) {
      showToast(t('register.error_exists'), "error");
      return;
    }

    localStorage.setItem('myelink_user', JSON.stringify(newUser));
    navigate('/verify', { state: { email: formData.email } });
  };

  return (
    <div className={`flex flex-col h-full bg-white p-6 overflow-y-auto hide-scrollbar ${isRTL ? 'rtl font-sans' : 'ltr font-sans'}`}>
      <button 
        onClick={() => navigate('/login')}
        className="w-10 h-10 flex items-center justify-center rounded-full border border-msGray text-msDarkGray mb-8"
      >
        {isRTL ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
      </button>

      <h1 className={`text-3xl font-black text-msText mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('register.title')}</h1>
      <p className={`text-msDarkGray mb-8 font-medium leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>{t('register.subtitle')}</p>

      <form onSubmit={handleRegister} className={`flex flex-col gap-6 flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
        <Input 
          label={t('register.fullname')}
          placeholder={t('register.fullname_placeholder')}
          value={formData.name} 
          onChange={e => setFormData({...formData, name: e.target.value})} 
        />
        
        <Input 
          label={t('register.phone')}
          placeholder={t('register.phone_placeholder')}
          type="tel"
          value={formData.mobile} 
          onChange={e => setFormData({...formData, mobile: e.target.value})} 
        />

        <Select 
          label={t('register.gender')}
          options={[{label: t('register.female'), value: 'female'}, {label: t('register.male'), value: 'male'}]}
          value={formData.gender} 
          onChange={e => setFormData({...formData, gender: e.target.value})} 
        />

        <Select 
          label={t('register.country')}
          options={[
            {label: t('register.country_ksa'), value: 'KSA'}, 
            {label: t('register.country_uae'), value: 'UAE'},
            {label: t('register.country_eg'), value: 'Egypt'},
            {label: t('register.country_other'), value: 'Other'}
          ]}
          value={formData.country} 
          onChange={e => setFormData({...formData, country: e.target.value})} 
        />

        <Input 
          label={t('register.email')}
          placeholder={t('register.email_placeholder')}
          type="email" 
          value={formData.email} 
          onChange={e => setFormData({...formData, email: e.target.value})} 
        />

        <Input 
          label={t('register.password')}
          placeholder={t('register.password_placeholder')}
          type="password" 
          value={formData.password} 
          onChange={e => setFormData({...formData, password: e.target.value})} 
        />

        <Input 
          label={t('register.confirm_password')}
          placeholder={t('register.confirm_password_placeholder')}
          type="password" 
          value={formData.confirmPassword} 
          onChange={e => setFormData({...formData, confirmPassword: e.target.value})} 
        />

        <div className={`flex items-start gap-3 mt-4 ${isRTL ? 'text-right' : 'text-left'}`}>
          <input 
            type="checkbox" 
            id="terms" 
            checked={agreed} 
            onChange={e => setAgreed(e.target.checked)} 
            className="mt-1 w-5 h-5 accent-msOrange rounded-full border-2 border-msGray" 
          />
          <label htmlFor="terms" className="text-sm text-msDarkGray font-medium leading-relaxed">
            {t('register.terms_agree')} <span className="text-msOrange font-bold">{t('register.user_agreement')}</span> {t('register.and')} <span className="text-msOrange font-bold">{t('register.privacy_policy')}</span>.
          </label>
        </div>

        <div className="mt-auto pb-4 pt-6">
          <Button type="submit" className="rounded-full py-4 text-xl">
            {t('register.submit')}
          </Button>
          <p className="text-center text-sm text-msDarkGray mt-6 font-medium">
            {t('register.already_have')}{' '}
            <Link to="/login" className="text-msOrange font-black">{t('register.login')}</Link>
          </p>
        </div>
      </form>
    </div>
  );
}
