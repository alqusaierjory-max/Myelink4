import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import { LogOut, Users, Activity, ShieldAlert, Edit2, Trash2, Plus, Mail, User, Search, Filter, ChevronLeft, Bell } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { getAdminPatients, setAdminPatients, getSystemAlerts, clearAll } from '../utils/storage';
import { useLanguage } from '../contexts/LanguageContext';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t, isRTL } = useLanguage();
  
  const [patients, setPatients] = useState([]);
  const [alerts, setAlerts] = useState([]);
  
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [editingPatient, setEditingPatient] = useState(null);
  const [showConfirmDelete, setShowConfirmDelete] = useState(null);

  const [formData, setFormData] = useState({ name: '', email: '', status: 'Active' });

  useEffect(() => {
    let storedPatients = getAdminPatients();
    if (storedPatients.length === 0) {
      storedPatients = [
        { id: 1, name: isRTL ? "سارة أحمد" : "Sarah Ahmed", email: "sarah@example.com", status: "Active" },
        { id: 2, name: isRTL ? "محمد خالد" : "Mohamed Khaled", email: "john@example.com", status: "Inactive" },
      ];
      setAdminPatients(storedPatients);
    }
    setPatients(storedPatients);
    setAlerts(getSystemAlerts());
  }, [isRTL]);

  const handleLogout = () => {
    clearAll();
    navigate('/login');
  };

  const handleSavePatient = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      showToast(t('admin.error_required'), "error");
      return;
    }

    let pList;
    if (editingPatient) {
      pList = patients.map(p => p.id === editingPatient.id ? { ...p, ...formData } : p);
      showToast(t('admin.success_update'), "success");
    } else {
      pList = [...patients, { id: Date.now(), ...formData }];
      showToast(t('admin.success_add'), "success");
    }
    
    setPatients(pList);
    setAdminPatients(pList);
    setShowPatientModal(false);
  };

  const handleDeletePatient = () => {
    const pList = patients.filter(p => p.id !== showConfirmDelete);
    setPatients(pList);
    setAdminPatients(pList);
    setShowConfirmDelete(null);
    showToast(t('admin.success_delete'), "info");
  };

  const openAddModal = () => {
    setEditingPatient(null);
    setFormData({ name: '', email: '', status: 'Active' });
    setShowPatientModal(true);
  };

  const openEditModal = (p) => {
    setEditingPatient(p);
    setFormData({ name: p.name, email: p.email, status: p.status });
    setShowPatientModal(true);
  };

  return (
    <div className={`flex flex-col h-full bg-white relative ${isRTL ? 'rtl text-right' : 'ltr text-left'}`}>
      <TopBar title={t('dashboard.title')} showBack={false} showNotification={false} />
      
      <div className={`flex-1 overflow-y-auto px-6 py-8 pb-32 hide-scrollbar animate-in slide-in-from-${isRTL ? 'left' : 'right'}-8 duration-500`}>
        
        {/* Admin Header Card */}
        <div className="bg-msText rounded-[40px] p-8 mb-8 text-white relative overflow-hidden shadow-2xl shadow-msText/20">
           <div className={`absolute -top-12 ${isRTL ? '-right-12' : '-left-12'} w-48 h-48 bg-white/10 rounded-full blur-3xl`}></div>
           <div className="relative z-10">
              <h2 className="text-3xl font-black mb-2">{t('admin.welcome')}</h2>
              <p className="text-white/70 font-bold mb-8">
                {t('admin.new_alerts').replace('{count}', alerts.length)}
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-white/10 backdrop-blur-md rounded-3xl p-4 border border-white/20">
                    <div className="flex items-center gap-3 mb-2">
                       <Users size={18} className="text-msOrange" />
                       <span className="text-[10px] font-black uppercase tracking-widest text-white/50">{t('admin.total_patients')}</span>
                    </div>
                    <p className="text-3xl font-black">{patients.length}</p>
                 </div>
                 <div className="bg-white/10 backdrop-blur-md rounded-3xl p-4 border border-white/20">
                    <div className="flex items-center gap-3 mb-2">
                       <ShieldAlert size={18} className="text-red-400" />
                       <span className="text-[10px] font-black uppercase tracking-widest text-white/50">{t('common.notifications')}</span>
                    </div>
                    <p className="text-3xl font-black">{alerts.length}</p>
                 </div>
              </div>
           </div>
        </div>

        {/* Search & Filter */}
        <div className="flex gap-3 mb-8">
           <div className="flex-1 relative">
              <Search className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-msDarkGray`} size={20} />
              <input 
                type="text" 
                placeholder={t('admin.search_patient')} 
                className={`w-full bg-msGray/40 border-2 border-msGray rounded-2xl py-4 ${isRTL ? 'pr-12 pl-4' : 'pl-12 pr-4'} focus:outline-none focus:border-msOrange transition-all font-bold text-sm`}
              />
           </div>
           <button className="w-14 h-14 bg-msGray rounded-2xl flex items-center justify-center text-msText border-2 border-msGray">
              <Filter size={20} />
           </button>
        </div>

        {/* Patient List */}
        <div className="flex justify-between items-center mb-6 px-2">
          <h3 className="text-xl font-black text-msText">{t('admin.patient_list')}</h3>
          <button onClick={openAddModal} className="text-msOrange font-black text-sm flex items-center gap-2">
             <Plus size={18} />
             <span>{t('admin.add_new')}</span>
          </button>
        </div>
        
        <div className="flex flex-col gap-4 mb-10">
          {patients.map(p => (
            <div key={p.id} className="bg-white p-5 rounded-[32px] shadow-sm border-2 border-msGray flex justify-between items-center group hover:border-msOrange/30 transition-all">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-msOrangeLight rounded-2xl flex items-center justify-center text-msOrange font-black">
                    {p.name.charAt(0)}
                 </div>
                 <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-black text-msText text-base">{p.name}</h4>
                      <span className={`text-[9px] font-black tracking-widest px-2 py-0.5 rounded-full ${p.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-msGray text-msDarkGray'}`}>
                        {p.status === 'Active' ? t('admin.active') : t('admin.inactive')}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-msDarkGray">{p.email}</p>
                 </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => { setSelectedPatient(p); setShowDetailsModal(true); }}
                  className="w-10 h-10 rounded-xl bg-msOrangeLight flex items-center justify-center text-msOrange hover:bg-msOrange hover:text-white transition-all"
                  title={isRTL ? 'التفاصيل السريرية' : 'Clinical Details'}
                >
                  <Activity size={16} />
                </button>
                <button 
                  onClick={() => openEditModal(p)}
                  className="w-10 h-10 rounded-xl bg-msGray flex items-center justify-center text-msText hover:bg-msOrange hover:text-white transition-all"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => setShowConfirmDelete(p.id)}
                  className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          {patients.length === 0 && (
            <div className="text-center py-10 bg-msGray/20 border-2 border-dashed border-msGray rounded-[32px]">
               <p className="text-msDarkGray font-bold">{t('admin.no_patients')}</p>
            </div>
          )}
        </div>

        {/* System Alerts */}
        <h3 className="text-xl font-black text-msText mb-6 px-2">{t('admin.system_alerts')}</h3>
        <div className="flex flex-col gap-4 mb-8">
          {alerts.length === 0 ? (
            <div className="bg-msGray/20 border-2 border-msGray rounded-[32px] p-8 text-center">
               <Bell size={32} className="mx-auto mb-3 text-msDarkGray/50" />
               <p className="text-msDarkGray font-bold">{t('admin.no_alerts')}</p>
            </div>
          ) : alerts.map(a => (
            <div key={a.id} className={`p-5 rounded-[32px] border-2 shadow-sm flex gap-4 items-start animate-in slide-in-from-${isRTL ? 'right' : 'left'}-4 duration-300 ${
               a.severity === 'Critical' ? 'bg-red-50 border-red-100' : a.severity === 'Warning' ? 'bg-amber-50 border-amber-100' : 'bg-blue-50 border-blue-100'
            }`}>
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                 a.severity === 'Critical' ? 'bg-white text-red-600' : a.severity === 'Warning' ? 'bg-white text-amber-500' : 'bg-white text-blue-500'
              }`}>
                <ShieldAlert size={20} />
              </div>
              <div className="flex-1">
                <p className={`text-sm text-msText mb-2 font-black leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>{a.message}</p>
                <div className={`flex items-center gap-2 text-[10px] font-black text-msDarkGray/60 uppercase ${isRTL ? 'flex-row' : 'flex-row-reverse justify-end'}`}>
                   <Activity size={12} />
                   <span>{new Date(a.timestamp).toLocaleString(isRTL ? 'ar-SA' : 'en-US')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t-2 border-msGray mb-8">
           <button 
             onClick={handleLogout} 
             className="w-full flex items-center justify-center gap-3 bg-red-50 text-red-600 font-black py-5 rounded-[24px] hover:bg-red-100 transition-all"
           >
              <LogOut size={20} className={isRTL ? "" : "rotate-180"} />
              <span>{t('admin.admin_logout')}</span>
           </button>
        </div>

      </div>

      {/* Patient Form Modal */}
      {showPatientModal && (
        <div className="fixed inset-0 z-[9999] bg-msText/60 backdrop-blur-sm flex flex-col justify-end">
          <div className="bg-white rounded-t-[48px] p-8 shadow-2xl animate-in slide-in-from-bottom-full duration-500 max-w-lg mx-auto w-full">
            <div className="w-12 h-1.5 bg-msGray rounded-full mx-auto mb-8"></div>
            <h3 className={`text-2xl font-black text-msText mb-8 ${isRTL ? 'text-right' : 'text-left'}`}>
              {editingPatient ? t('admin.edit_patient') : t('admin.add_patient')}
            </h3>
            <form onSubmit={handleSavePatient} className="flex flex-col gap-6">
              <Input 
                label={t('admin.patient_name')} 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                icon={<User size={18} />} 
                autoFocus 
              />
              <Input 
                label={t('login.email')} 
                type="email" 
                value={formData.email} 
                onChange={e => setFormData({...formData, email: e.target.value})} 
                icon={<Mail size={18} />} 
              />
              <Select 
                label={t('admin.status')} 
                options={[{label: t('admin.active'), value: 'Active'}, {label: t('admin.inactive'), value: 'Inactive'}]} 
                value={formData.status} 
                onChange={e => setFormData({...formData, status: e.target.value})} 
              />
              
              <div className="flex gap-4 mt-6">
                <Button type="submit" className="flex-1 h-14 rounded-2xl font-black">{t('admin.save_profile')}</Button>
                <button type="button" onClick={() => setShowPatientModal(false)} className="flex-1 h-14 rounded-2xl bg-msGray text-msText font-black border-2 border-msGray">{t('common.cancel')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showConfirmDelete && (
        <div className="fixed inset-0 z-[9999] bg-msText/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white rounded-[40px] p-10 text-center shadow-2xl max-w-sm w-full animate-in zoom-in-95 duration-300">
             <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 size={40} />
             </div>
             <h3 className="text-2xl font-black text-msText mb-4">{t('admin.delete_patient_q')}</h3>
             <p className="text-msDarkGray font-bold mb-10 leading-relaxed px-2">{t('admin.delete_confirm')}</p>
             <div className="flex flex-col gap-3">
               <Button onClick={handleDeletePatient} variant="danger" className="w-full h-14 rounded-2xl bg-red-600 font-black">{t('admin.yes_delete')}</Button>
               <button onClick={() => setShowConfirmDelete(null)} className="w-full py-4 font-black text-msDarkGray">{t('common.cancel')}</button>
             </div>
          </div>
        </div>
      )}
      {/* Clinical Details Modal */}
      {showDetailsModal && selectedPatient && (
        <div className="fixed inset-0 z-[9999] bg-msText/60 backdrop-blur-sm flex flex-col justify-end">
           <div className="bg-white rounded-t-[48px] p-8 shadow-2xl animate-in slide-in-from-bottom-full duration-500 max-w-lg mx-auto w-full max-h-[90vh] overflow-y-auto hide-scrollbar">
              <div className="w-12 h-1.5 bg-msGray rounded-full mx-auto mb-8"></div>
              
              <div className="flex items-center gap-4 mb-8">
                 <div className="w-16 h-16 bg-msOrangeLight rounded-3xl flex items-center justify-center text-msOrange text-2xl font-black">
                    {selectedPatient.name.charAt(0)}
                 </div>
                 <div>
                    <h3 className="text-2xl font-black text-msText">{selectedPatient.name}</h3>
                    <p className="text-msDarkGray font-bold">{selectedPatient.email}</p>
                 </div>
              </div>

              <div className="space-y-6">
                 <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-msDarkGray mb-4 px-1">{t('profile.clinical_status')}</h4>
                    <div className="grid grid-cols-3 gap-3">
                       {[
                         { id: 'EDSS', label: 'EDSS', value: 3.5, color: 'text-msOrange' }, // Mocking for overview
                         { id: 'Motor', label: isRTL ? 'حركي' : 'Motor', value: 2, color: 'text-blue-500' },
                         { id: 'Sens', label: isRTL ? 'حسي' : 'Sensory', value: 1, color: 'text-green-500' }
                       ].map(stat => (
                         <div key={stat.id} className="bg-msGray/40 p-4 rounded-3xl text-center border-2 border-msGray">
                            <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
                            <p className="text-[10px] font-bold text-msDarkGray uppercase tracking-widest">{stat.label}</p>
                         </div>
                       ))}
                    </div>
                 </div>

                 <div className="bg-msGray/20 p-6 rounded-[32px] border-2 border-msGray">
                    <h4 className="text-sm font-black text-msText mb-4">{t('profile.medical_info')}</h4>
                    <div className="space-y-4">
                       <div className="flex justify-between text-sm">
                          <span className="text-msDarkGray font-bold">{t('profile.ms_type_label')}</span>
                          <span className="text-msText font-black">RRMS</span>
                       </div>
                       <div className="flex justify-between text-sm">
                          <span className="text-msDarkGray font-bold">{t('profile.diagnosis_date_label')}</span>
                          <span className="text-msText font-black">2021-05-12</span>
                       </div>
                       <div className="pt-2">
                          <p className="text-[10px] font-black uppercase text-msDarkGray mb-2">{t('profile.current_meds_label')}</p>
                          <p className="text-xs font-bold text-msText leading-relaxed">Ocrevus (600mg), Vitamin D3</p>
                       </div>
                    </div>
                 </div>
                 
                 <Button onClick={() => setShowDetailsModal(false)} className="w-full h-14 rounded-2xl font-black">{t('common.back')}</Button>
              </div>
           </div>
        </div>
      )}

    </div>
  );
}
