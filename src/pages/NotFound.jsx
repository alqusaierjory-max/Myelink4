import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { AlertCircle } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center h-full bg-white p-6 text-center">
      <div className="w-24 h-24 bg-red-50 text-msRed rounded-full flex items-center justify-center mb-6">
        <AlertCircle size={48} />
      </div>
      <h1 className="text-3xl font-bold text-msBlue mb-3">Page Not Found</h1>
      <p className="text-msDarkGray mb-8">The page you are looking for doesn't exist or has been moved.</p>
      <Button onClick={() => navigate('/dashboard')} className="w-full">
        Return Home
      </Button>
    </div>
  );
}
