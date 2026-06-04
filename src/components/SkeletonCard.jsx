import React from 'react';

export default function SkeletonCard({ width = 'w-full', height = 'h-32', lines = 0 }) {
  return (
    <div className={`bg-white p-4 rounded-3xl border border-msGray shadow-sm flex flex-col gap-3 ${width} ${lines === 0 ? height : ''}`}>
      {lines > 0 ? (
        <>
          <div className="w-1/3 h-6 bg-msGray/50 rounded-full animate-pulse"></div>
          {Array.from({ length: lines }).map((_, i) => (
             <div key={i} className={`h-4 bg-msGray/40 rounded-full animate-pulse ${i === lines - 1 ? 'w-2/3' : 'w-full'}`}></div>
          ))}
        </>
      ) : (
        <div className="w-full h-full bg-msGray/40 rounded-xl animate-pulse"></div>
      )}
    </div>
  );
}
