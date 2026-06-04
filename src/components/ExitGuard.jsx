import React from 'react';
import { useBlocker } from 'react-router-dom';
import Button from './Button';

export default function ExitGuard({ active, onConfirm }) {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      active && currentLocation.pathname !== nextLocation.pathname
  );

  if (blocker.state === 'blocked') {
    return (
       <div className="fixed inset-0 z-[9999] bg-black/60 flex flex-col justify-end animate-in fade-in duration-200">
         <div className="bg-white rounded-t-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-[100%] duration-300">
           <h3 className="text-xl font-bold text-msRed mb-2">Leave Test? ⚠️</h3>
           <p className="text-msDarkGray text-sm mb-6">Your progress will be lost if you leave now.</p>
           <div className="flex flex-col gap-3">
             <Button onClick={() => blocker.reset()} className="w-full">Continue Test</Button>
             <Button 
               onClick={() => { 
                 if(onConfirm) onConfirm(); 
                 blocker.proceed(); 
               }} 
               variant="outlineContainer" 
               className="w-full border-red-200 text-msRed bg-white hover:bg-red-50 min-h-[44px]"
             >
               Leave Anyway
             </Button>
           </div>
         </div>
       </div>
    );
  }

  return null;
}
