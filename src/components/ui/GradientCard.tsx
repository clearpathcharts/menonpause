import { ReactNode } from "react";

export function GradientCard({ children, className = "", noPadding = false }: { children: ReactNode, className?: string, noPadding?: boolean }) {
  return (
    <div className={`p-[2px] rounded-[16px] bg-gradient-to-br from-[#FF007F] to-[#6E00FF] flex flex-col shadow-[0_0_15px_rgba(255,0,127,0.8),0_0_40px_rgba(110,0,255,0.4)] ${className}`}>
      <div className={`w-full h-full bg-[#0a0a0a] rounded-[14px] ${noPadding ? "" : "p-4 text-white"} flex flex-col relative overflow-hidden`}>
        <div className="relative z-10 flex flex-col flex-grow h-full pt-[2px]">
          {children}
        </div>
      </div>
    </div>
  );
}

