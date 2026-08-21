import { ReactNode } from "react";

export function Button({ 
  children, 
  onClick, 
  className = "", 
  variant = "primary" 
}: { 
  children: ReactNode; 
  onClick?: () => void; 
  className?: string;
  variant?: "primary" | "secondary" | "outline" | "ghost" 
}) {
  const baseStyles = "px-6 py-2 rounded-full font-black uppercase text-xs transition-all duration-300 flex items-center justify-center gap-2";
  
  const variants = {
    primary: "bg-gradient-to-r from-[#FF007F] to-[#FF6600] text-white shadow-[0_0_10px_#FF0066,0_0_20px_#FF0066,0_0_40px_#FF0066,0_0_80px_rgba(255,0,102,0.6)] border border-[#FF007F]/30",
    secondary: "bg-zinc-800 text-white hover:bg-zinc-700",
    outline: "border-2 border-dashed border-zinc-700 text-zinc-500 hover:border-[#FF007F] hover:text-[#FF007F]",
    ghost: "text-zinc-400 hover:text-white hover:bg-zinc-900 font-bold tracking-widest"
  };

  return (
    <button onClick={onClick} className={`${baseStyles} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}
