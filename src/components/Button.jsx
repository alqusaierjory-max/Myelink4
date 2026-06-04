import React from 'react';

export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const baseStyle = "w-full py-3 px-4 rounded-xl font-semibold text-lg transition-all active:scale-95 duration-200 flex justify-center items-center gap-2";
  const variants = {
    primary: "bg-msOrange text-white shadow-lg shadow-msOrange/30",
    secondary: "bg-msGray text-msText shadow-sm",
    outline: "bg-transparent border-2 border-msOrange text-msOrange",
    outlineGray: "bg-transparent border-2 border-msGray text-msDarkGray",
    danger: "bg-msRed text-white shadow-lg shadow-msRed/20",
    outlineDanger: "bg-transparent border-2 border-msRed text-msRed",
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
