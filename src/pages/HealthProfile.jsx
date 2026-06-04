import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import Button from '../components/Button';
import Input from '../components/Input';
import { User, Lock, Mail, ChevronDown, ChevronUp, LogOut, Trash2, Eye, EyeOff, ShieldCheck, Heart, Settings, HelpCircle, AlertTriangle, Activity } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { getUser, setUser, getMedical, setMedical, clearAll, getTestState, updateUserPassword } from '../utils/storage';
import { computeFSScore } from '../utils/scoring';
import { useLanguage } from '../contexts/LanguageContext';

export default function HealthProfile() {
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const { showToast } = useToast();
  const [openSection, setOpenSection] = useState('personal');
  
  const [user, setUserData] = useState({ name: '', email: '', gender: '', country: '', handDominance: '' });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [medical, setMedicalData] = useState({ currentEDSS: 0, medications: '', symptoms: [], msType: '', diagnosisDate: '', firstSymptoms: '' });
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  useEffect(() => {
    const u = getUser() || {};
    setUserData({ name: u.name || '', email: u.email || '', gender: u.gender || '', country: u.country || 'KSA', handDominance: u.handDominance || '' });
    
    const m = getMedical();
    setMedicalData({ ...m, msType: m.msType || '' });
  }, []);

  const toggleSymptom = (sym) => {
    setMedicalData(prev => ({
      ...prev,
      symptoms: prev.symptoms?.includes(sym) ? prev.symptoms.filter(s => s !== sym) : [...(prev.symptoms || []), sym]
    }));
  };

  const handleUpdatePersonal = () => {
    const u = getUser();
    const updated = { ...u, name: user.name, gender: user.gender, country: user.country, handDominance: user.handDominance };
    if (password) {
      updated.password = password;
      updateUserPassword(u.email, password);
    }
    setUser(updated);
    showToast(isRTL ? "تم حفظ المعلومات الشخصية بنجاح ✅" : "Personal information saved successfully ✅", "success");
    setPassword('');
  };

  const handleUpdateMedical = () => {
    setMedical(medical);
    showToast(isRTL ? "تم حفظ المعلومات الطبية بنجاح ✅" : "Medical information saved successfully ✅", "success");
  };

  const handleLogout = () => {
    clearAll();
    navigate('/login');
  };

  const handleDeleteAccount = () => {
    clearAll();
    navigate('/');
  };

  const SectionHeader = ({ id, title, icon: Icon }) => (
    <button 
      onClick={() => setOpenSection(openSection === id ? null : id)}
      className={`flex justify-between items-center w-full p-5 rounded-[32px] transition-all border-2 ${
        openSection === id ? 'bg-msOrangeLight border-msOrange' : 'bg-white border-msGray'
      }`}
    >
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          openSection === id ? 'bg-white text-msOrange' : 'bg-msGray text-msDarkGray'
        }`}>
          <Icon size={20} />
        </div>
        <span className="font-black text-msText text-sm">{title}</span>
      </div>
      {openSection === id ? <ChevronUp size={20} className="text-msOrange" /> : <ChevronDown size={20} className="text-msDarkGray" />}
    </button>
  );

  return (
    <div className={`flex flex-col h-full bg-white relative ${isRTL ? 'rtl text-right font-sans' : 'ltr text-left font-sans'}`}>
      <TopBar title={t('common.profile')} showBack={true} showNotification={false} />
      
      <div className="flex-1 overflow-y-auto px-6 py-8 pb-32 hide-scrollbar flex flex-col gap-4 animate-in fade-in duration-500">
        
        <div className="flex flex-col items-center mb-8">
           <div className="w-24 h-24 bg-msOrangeLight rounded-full flex items-center justify-center text-msOrange border-4 border-white shadow-xl mb-4">
              <User size={48} strokeWidth={1.5} />
           </div>
           <h2 className="text-2xl font-black text-msText">{user.name || (isRTL ? 'المستخدم' : 'User')}</h2>
           <p className="text-sm font-bold text-msDarkGray">{user.email}</p>
        </div>

        {/* Personal Info */}
        <div className="flex flex-col gap-2">
          <SectionHeader id="personal" title={t('profile.personal_info')} icon={User} />
          {openSection === 'personal' && (
            <div className="bg-msGray/30 p-6 rounded-[32px] border-2 border-msGray shadow-sm flex flex-col gap-5 animate-in slide-in-from-top-4 duration-300">
              <Input label={t('profile.name')} value={user.name} onChange={(e) => setUserData({...user, name: e.target.value})} icon={<User size={18} />} />
              
              <div className="flex flex-col gap-1.5">
                <label className={`text-sm font-bold text-msText ${isRTL ? 'text-right' : 'text-left'} px-1`}>{t('profile.gender')}</label>
                <select className={`w-full bg-msGray/10 border-2 border-msGray focus:border-msOrange rounded-2xl py-4 px-4 font-medium text-msText focus:outline-none focus:ring-4 focus:ring-msOrange/20 transition-all ${isRTL ? 'text-right' : 'text-left'}`} value={user.gender} onChange={e => setUserData({...user, gender: e.target.value})}>
                  <option value="">{isRTL ? 'اختر...' : 'Select...'}</option>
                  <option value="Male">{isRTL ? 'ذكر' : 'Male'}</option>
                  <option value="Female">{isRTL ? 'أنثى' : 'Female'}</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={`text-sm font-bold text-msText ${isRTL ? 'text-right' : 'text-left'} px-1`}>{isRTL ? 'الدولة' : 'Country'}</label>
                <select className={`w-full bg-msGray/10 border-2 border-msGray focus:border-msOrange rounded-2xl py-4 px-4 font-medium text-msText focus:outline-none focus:ring-4 focus:ring-msOrange/20 transition-all ${isRTL ? 'text-right' : 'text-left'}`} value={user.country} onChange={e => setUserData({...user, country: e.target.value})}>
                   <option value="KSA">{isRTL ? 'المملكة العربية السعودية' : 'KSA'}</option>
                   <option value="UAE">{isRTL ? 'الإمارات العربية المتحدة' : 'UAE'}</option>
                   <option value="Egypt">{isRTL ? 'مصر' : 'Egypt'}</option>
                   <option value="Other">{isRTL ? 'أخرى' : 'Other'}</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={`text-sm font-bold text-msText ${isRTL ? 'text-right' : 'text-left'} px-1`}>{t('profile.hand_dominance')}</label>
                <select className={`w-full bg-msGray/10 border-2 border-msGray focus:border-msOrange rounded-2xl py-4 px-4 font-medium text-msText focus:outline-none focus:ring-4 focus:ring-msOrange/20 transition-all ${isRTL ? 'text-right' : 'text-left'}`} value={user.handDominance} onChange={e => setUserData({...user, handDominance: e.target.value})}>
                  <option value="">{isRTL ? 'اختر...' : 'Select...'}</option>
                  <option value="Right">{isRTL ? 'اليمنى' : 'Right'}</option>
                  <option value="Left">{isRTL ? 'اليسرى' : 'Left'}</option>
                </select>
              </div>

              <div className="relative">
                <Input label={t('login.password')} type={showPassword ? "text" : "password"} placeholder={isRTL ? "اتركه فارغاً للاحتفاظ بالحالية" : "Leave blank to keep current"} value={password} onChange={(e) => setPassword(e.target.value)} icon={<Lock size={18} />} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className={`absolute ${isRTL ? 'left-4' : 'right-4'} top-[42px] text-msDarkGray`} aria-label="Toggle password visibility">
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <Button onClick={handleUpdatePersonal} className="rounded-2xl py-4 shadow-lg shadow-msOrange/20 font-black">{t('profile.update_info')}</Button>
            </div>
          )}
        </div>

        {/* Medical Info */}
        <div className="flex flex-col gap-2">
          <SectionHeader id="medical" title={t('profile.health_info')} icon={ShieldCheck} />
          {openSection === 'medical' && (
            <div className="bg-msGray/30 p-6 rounded-[32px] border-2 border-msGray shadow-sm flex flex-col gap-5 animate-in slide-in-from-top-4 duration-300">
              
              <div className="flex flex-col gap-1.5">
                <label className={`text-sm font-bold text-msText ${isRTL ? 'text-right' : 'text-left'} px-1`}>{t('profile.ms_type')}</label>
                <select className={`w-full bg-msGray/10 border-2 border-msGray focus:border-msOrange rounded-2xl py-4 px-4 font-medium text-msText focus:outline-none focus:ring-4 focus:ring-msOrange/20 transition-all ${isRTL ? 'text-right' : 'text-left'}`} value={medical.msType} onChange={e => setMedicalData({...medical, msType: e.target.value})}>
                  <option value="">{isRTL ? 'اختر نوع التصلب...' : 'Select MS Type...'}</option>
                  <option value="RRMS">RRMS (Relapsing-Remitting)</option>
                  <option value="SPMS">SPMS (Secondary Progressive)</option>
                  <option value="PPMS">PPMS (Primary Progressive)</option>
                  <option value="PRMS">PRMS (Progressive-Relapsing)</option>
                </select>
              </div>
              <Input label={t('profile.current_edss')} type="number" step="0.5" min="0" max="10" value={medical.currentEDSS} onChange={e => setMedicalData({...medical, currentEDSS: parseFloat(e.target.value)})} />
              
              <div className="flex flex-col gap-2">
                <label className="text-sm font-black text-msText px-1">{t('profile.medications')}</label>
                <textarea 
                  className={`w-full bg-msGray/10 border-2 border-msGray focus:border-msOrange rounded-2xl py-4 px-4 font-medium text-msText focus:outline-none focus:ring-4 focus:ring-msOrange/20 transition-all min-h-[120px] ${isRTL ? 'text-right' : 'text-left'}`}
                  placeholder="..."
                  value={medical.medications}
                  onChange={e => setMedicalData({...medical, medications: e.target.value})}
                ></textarea>
              </div>

              <div className="flex flex-col gap-3">
                <label className="text-sm font-black text-msText px-1">{t('profile.symptoms')}</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'Fatigue', label: isRTL ? 'التعب' : 'Fatigue' },
                    { id: 'Weakness', label: isRTL ? 'الضعف' : 'Weakness' },
                    { id: 'Balance', label: isRTL ? 'التوازن' : 'Balance' },
                    { id: 'Coordination', label: isRTL ? 'التنسيق' : 'Coordination' },
                    { id: 'Vision', label: isRTL ? 'الرؤية' : 'Vision Issues' },
                    { id: 'Pain', label: isRTL ? 'الألم' : 'Pain' }
                  ].map(sym => (
                    <button 
                      key={sym.id}
                      onClick={() => toggleSymptom(sym.id)}
                      className={`px-5 py-2.5 rounded-full text-xs font-black transition-all border-2 ${
                        medical.symptoms?.includes(sym.id) 
                          ? 'bg-msOrange border-msOrange text-white shadow-md shadow-msOrange/20' 
                          : 'bg-white border-msGray text-msDarkGray hover:border-msOrange/50'
                      }`}
                    >
                      {sym.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={`text-sm font-bold text-msText ${isRTL ? 'text-right' : 'text-left'} px-1`}>{isRTL ? 'تاريخ التشخيص' : 'Date of Diagnosis'}</label>
                <Input type="date" value={medical.diagnosisDate} onChange={e => setMedicalData({...medical, diagnosisDate: e.target.value})} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={`text-sm font-bold text-msText ${isRTL ? 'text-right' : 'text-left'} px-1`}>{isRTL ? 'الأعراض الأولية' : 'First Symptoms'}</label>
                <textarea 
                  className={`w-full bg-msGray/10 border-2 border-msGray focus:border-msOrange rounded-2xl py-4 px-4 font-medium text-msText focus:outline-none focus:ring-4 focus:ring-msOrange/20 transition-all min-h-[80px] ${isRTL ? 'text-right' : 'text-left'}`}
                  value={medical.firstSymptoms}
                  onChange={e => setMedicalData({...medical, firstSymptoms: e.target.value})}
                ></textarea>
              </div>

              <Button onClick={handleUpdateMedical} className="rounded-2xl py-4 shadow-lg shadow-msOrange/20 font-black">{t('profile.update_info')}</Button>
            </div>
          )}
        </div>

        {/* Clinical Assessment FS */}
        <div className="flex flex-col gap-2">
          <SectionHeader id="clinical" title={t('profile.clinical_fs')} icon={Activity} />
          {openSection === 'clinical' && (
            <div className="bg-msText rounded-[32px] p-6 text-white shadow-xl relative overflow-hidden animate-in slide-in-from-top-4 duration-300 shrink-0">
               <div className={`absolute top-0 ${isRTL ? 'left-0' : 'right-0'} p-4 opacity-10`}>
                  <ShieldCheck size={80} />
               </div>

               <div className="flex flex-col gap-4 relative z-10">
                  {[
                    { id: 'FS6', name: isRTL ? 'التنسيق الحركي (FS6)' : 'Cerebellar (Coordination)', score: computeFSScore(getTestState().drawingAccuracy) },
                    { id: 'FS7', name: isRTL ? 'الوظيفة الحركية (FS7)' : 'Pyramidal (Motor)', score: computeFSScore(getTestState().mobilityScore) },
                    { id: 'FS5', name: isRTL ? 'الوظيفة الحسية (FS5)' : 'Sensory (Dexterity)', score: computeFSScore(getTestState().pinchingScore) }
                  ].map(fs => (
                    <div key={fs.id} className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex justify-between items-center border border-white/10">
                       <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-white/50 mb-1">{fs.id}</p>
                          <h4 className="font-bold text-sm">{fs.name}</h4>
                       </div>
                       <div className="flex flex-col items-center">
                          <span className="text-xl font-black text-msOrange">{fs.score}</span>
                          <span className="text-[8px] font-bold uppercase text-white/40 leading-none">Grade</span>
                       </div>
                    </div>
                  ))}
               </div>
               <p className="mt-6 text-[10px] font-bold text-white/60 leading-relaxed italic relative z-10">
                  {isRTL ? '* تعتمد درجات FS على آخر نتائج اختبار متوفرة.' : '* FS grades are based on your most recent test results.'}
               </p>
            </div>
          )}
        </div>

        {/* Support */}
        <div className="flex flex-col gap-2">
          <SectionHeader id="support" title={t('profile.support_title')} icon={HelpCircle} />
          {openSection === 'support' && (
            <div className="bg-msGray/30 p-6 rounded-[32px] border-2 border-msGray shadow-sm flex flex-col gap-5 animate-in slide-in-from-top-4 duration-300 items-center text-center">
              <p className="text-msDarkGray font-bold text-sm leading-relaxed">{t('profile.support_desc')}</p>
              <Button variant="secondary" onClick={() => navigate('/support')} className="w-full rounded-2xl py-4 bg-white text-msText border-2 border-msGray flex items-center justify-center gap-3 hover:bg-msGray">
                <Mail size={20} />
                <span>{t('profile.contact_support')}</span>
              </Button>
            </div>
          )}
        </div>

        {/* Account Management */}
        <div className="flex flex-col gap-2">
          <SectionHeader id="account" title={t('profile.personal_info').replace(isRTL ? 'المعلومات' : 'Information', isRTL ? 'إدارة' : 'Settings')} icon={Settings} />
          {openSection === 'account' && (
            <div className="bg-msGray/30 p-6 rounded-[32px] border-2 border-msGray shadow-sm flex flex-col gap-3 animate-in slide-in-from-top-4 duration-300">
              <button 
                onClick={handleLogout} 
                className={`w-full flex items-center gap-4 bg-white p-5 rounded-2xl border-2 border-msGray font-black text-msText hover:bg-msGray/50 transition-all ${isRTL ? 'text-right' : 'text-left'}`}
              >
                <LogOut size={20} className="text-msDarkGray" />
                <span>{t('common.logout')}</span>
              </button>
              <button 
                onClick={() => setShowConfirmDelete(true)} 
                className={`w-full flex items-center gap-4 bg-white p-5 rounded-2xl border-2 border-red-100 font-black text-red-600 hover:bg-red-50 transition-all ${isRTL ? 'text-right' : 'text-left'}`}
              >
                <Trash2 size={20} />
                <span>{isRTL ? 'حذف الحساب' : 'Delete Account'}</span>
              </button>
            </div>
          )}
        </div>

      </div>
      <BottomNav />

      {showConfirmDelete && (
        <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white rounded-[40px] p-8 text-center shadow-2xl max-w-sm w-full animate-in zoom-in-95 duration-300">
             <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
               <AlertTriangle size={40} />
             </div>
             <h3 className="text-2xl font-black text-msText mb-3">{isRTL ? 'حذف الحساب؟' : 'Delete Account?'}</h3>
             <p className="text-sm font-bold text-msDarkGray mb-8 leading-relaxed">{isRTL ? 'هل أنت متأكد؟ هذا الإجراء لا يمكن التراجع عنه وسوف تفقد جميع بياناتك الطبية بشكل دائم.' : 'Are you sure? This action cannot be undone and you will lose all medical data.'}</p>
             <div className="flex flex-col gap-3">
               <Button onClick={handleDeleteAccount} variant="danger" className="w-full rounded-2xl py-4 bg-red-600 font-black">{isRTL ? 'نعم، حذف الحساب' : 'Yes, Delete'}</Button>
               <button onClick={() => setShowConfirmDelete(false)} className="w-full py-4 font-black text-msDarkGray hover:text-msText">{t('common.cancel')}</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
