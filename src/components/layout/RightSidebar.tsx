import { GradientCard } from "../ui/GradientCard";
import { Button } from "../ui/Button";
import { DoctorLectures } from "../feed/DoctorLectures";

export function RightSidebar() {
  return (
    <div className="flex flex-col gap-4 sticky top-24">
      {/* Global Buzz */}
      <GradientCard>
        <div className="flex flex-col">
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4">Global Viral Buzz</p>
          <div className="space-y-4 overflow-hidden">
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded bg-pink-500 shrink-0 flex items-center justify-center text-xs font-bold text-white">TT</div>
              <p className="text-[11px] leading-tight text-zinc-300"><span className="text-blue-400 font-bold">@PeriQueen</span>: This cooling blanket is a life saver! #MenopauseTips</p>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded bg-indigo-500 shrink-0 flex items-center justify-center text-xs font-bold text-white">IG</div>
              <p className="text-[11px] leading-tight font-bold text-zinc-300">Health Trends Japan: The Rise of Hormone Balancing Teas</p>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded bg-blue-600 shrink-0 flex items-center justify-center text-xs font-bold text-white">FB</div>
              <p className="text-[11px] leading-tight text-zinc-300">Community Spotlight: How one UK village is supporting Perimenopausal women.</p>
            </div>
          </div>
        </div>
      </GradientCard>

      {/* Doctor Lectures TikTok */}
      <GradientCard>
        <DoctorLectures />
      </GradientCard>

      {/* Suggested Friend Groups */}
      <GradientCard>
          <div className="flex flex-col gap-4">
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">My Private Circle</p>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-[#FF007F] p-[2px]">
                  <img src="https://picsum.photos/seed/face1/40/40" className="w-full h-full rounded-full" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-100">Susan Walters</p>
                  <p className="text-[9px] text-[#FF007F] uppercase tracking-widest font-bold mt-0.5">Online</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-zinc-700 p-[2px]">
                  <img src="https://picsum.photos/seed/face2/40/40" className="w-full h-full rounded-full" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-100">Becca From Highschool</p>
                  <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mt-0.5">Active 2h ago</p>
                </div>
              </div>

               <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-zinc-700 p-[2px]">
                  <img src="https://picsum.photos/seed/face3/40/40" className="w-full h-full rounded-full" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-100">Mom</p>
                  <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mt-0.5">Offline</p>
                </div>
              </div>

            </div>
         </div>
      </GradientCard>
    </div>
  );
}
