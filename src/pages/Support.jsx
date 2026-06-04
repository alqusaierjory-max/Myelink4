import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Button from '../components/Button';
import { Mail, Image as ImageIcon, Send, X, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Support() {
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  
  const [message, setMessage] = useState('');
  const [files, setFiles] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFiles([...files, e.target.files[0].name]);
    }
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSend = () => {
    if (!message.trim()) return;
    
    setIsSending(true);
    
    // Simulate Preparing payload and sending email without blocking main thread
    setTimeout(() => {
      setIsSending(false);
      setIsSuccess(true);
      
      setTimeout(() => {
        navigate('/profile');
      }, 2000);
    }, 2500);
  };

  return (
    <div className={`flex flex-col h-full bg-white relative ${isRTL ? 'rtl font-sans text-right' : 'ltr font-sans text-left'}`}>
      <TopBar title={t('profile.support_title') || (isRTL ? 'الدعم الفني' : 'Technical Support')} showBack={true} showNotification={false} />
      
   <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-6 ">
        
        {isSuccess ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-green-100">
              <CheckCircle2 size={48} />
            </div>
            <h2 className="text-2xl font-black text-msText mb-4">{isRTL ? 'تم الإرسال بنجاح' : 'Sent Successfully'}</h2>
            <p className="text-msDarkGray font-bold leading-relaxed">
              {isRTL ? 'سيقوم فريق الدعم الفني بمراجعة رسالتك والرد عليك عبر البريد الإلكتروني قريباً.' : 'Our support team will review your message and reply via email soon.'}
            </p>
          </div>
        ) : (
          <>
            <div className="bg-msOrangeLight/30 p-6 rounded-[32px] border-2 border-msOrange/20 shadow-sm flex gap-4 items-center">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-msOrange shadow-sm shrink-0">
                <Mail size={24} />
              </div>
              <p className="text-msText font-bold text-sm leading-relaxed">
                {t('profile.support_desc') || (isRTL ? 'الرجاء وصف المشكلة. سنقوم بتجهيز رسالة بريد إلكتروني تلقائياً وإرسالها إلى الدعم.' : 'Please describe the issue. We will automatically prepare an email and send it to support.')}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-black text-msText text-sm px-1">{isRTL ? 'كيف يمكننا مساعدتك؟' : 'How can we help you?'}</label>
              <textarea 
                className="w-full bg-msGray/10 border-2 border-msGray focus:border-msOrange rounded-[24px] py-4 px-5 font-bold text-msText focus:outline-none focus:ring-4 focus:ring-msOrange/20 transition-all min-h-[160px]"
                placeholder={isRTL ? 'اكتب رسالتك هنا...' : 'Type your message here...'}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              ></textarea>
            </div>

            <div className="flex flex-col gap-3">
              <label className="font-black text-msText text-sm px-1">{isRTL ? 'المرفقات (اختياري)' : 'Attachments (Optional)'}</label>
              
              <div className="flex flex-wrap gap-3">
                {files.map((file, i) => (
                  <div key={i} className="flex items-center gap-2 bg-msGray/40 py-2 px-4 rounded-full border border-msGray/50 animate-in zoom-in-95 duration-200">
                    <ImageIcon size={14} className="text-msDarkGray" />
                    <span className="text-xs font-bold text-msText max-w-[100px] truncate">{file}</span>
                    <button onClick={() => removeFile(i)} className="text-red-500 hover:text-red-700 bg-white rounded-full p-0.5">
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>

              <label className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl border-2 border-dashed border-msGray text-msDarkGray font-black cursor-pointer hover:bg-msGray/10 hover:border-msOrange transition-all">
                <ImageIcon size={20} />
                <span>{isRTL ? 'إضافة صورة أو لقطة شاشة' : 'Add Image or Screenshot'}</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
              </label>
            </div>

            <div className="mt-auto pt-8">
              <Button 
                onClick={handleSend} 
                disabled={!message.trim() || isSending}
                className="w-full rounded-2xl py-4 shadow-lg flex items-center justify-center gap-3 font-black text-lg"
              >
                {isSending ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>{isRTL ? 'جاري الإرسال...' : 'Sending...'}</span>
                  </div>
                ) : (
                  <>
                    <span>{t('profile.send') || (isRTL ? 'إرسال الطلب' : 'Send Request')}</span>
                    <Send size={20} className={isRTL ? 'rotate-180' : ''} />
                  </>
                )}
              </Button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
