import { Flame, Droplets, Moon, Video, Users, Rss, Settings, Plus, Sparkles, LogIn, LogOut } from "lucide-react";
import { GradientCard } from "../ui/GradientCard";
import { useState, useEffect } from "react";
import { auth } from "../../lib/firebase";
import { signInWithPopup, GoogleAuthProvider, signOut } from "firebase/auth";
import { searchEverywhere } from "../../lib/search";

export function LeftSidebar({ 
  activeGroup, 
  onSelectGroup,
  onSelectFeature,
  onCreateGroup
}: { 
  activeGroup: number | null, 
  onSelectGroup: (idx: number) => void,
  onSelectFeature: (label: string) => void,
  onCreateGroup: () => void
}) {
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged(setUser);
    return () => unsubscribeAuth();
  }, []);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (e: any) {
      if (e.code !== 'auth/popup-closed-by-user') {
        console.error("Login failed:", e);
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const groups = [
    { label: "Real Talk: No one told me this", message: "Unfiltered truth. No judgment.", icon: "💬", search: 'perimenopause unfiltered real talk' },
    { label: "Hot Flashes & Sweats", message: "Cooling tips + survival hacks", icon: "🔥", search: 'menopause hot flashes relief' },
    { label: "Skin & Hair Changes", message: "What's happening + what helps", icon: "✨", search: 'menopause skin mapping dry hair loss' },
    { label: "3 AM Wide Awake Club", message: "Late night support circle", icon: "🌙", search: 'menopause insomnia 3am sleep relief' },
  ];

  const features = [
    { label: "Doctor Lectures", action: "lectures" },
    { label: "My Girlfriends", action: "contacts" },
    { label: "Global News Feed", action: "news" },
  ];

  return (
    <div className="sticky top-24 h-[calc(100vh-8rem)] flex flex-col">
      <GradientCard className="h-full">
        <div className="flex flex-col gap-6 h-full">
          {/* Profile Summary */}
          {user ? (
            <div className="flex items-center justify-between mb-2 group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF007F] to-[#6E00FF] p-[2px]">
                  <div className="w-full h-full bg-[#0a0a0a] rounded-full overflow-hidden">
                    <img src={user.photoURL || "https://picsum.photos/seed/sarah/100/100"} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                </div>
                <div className="overflow-hidden">
                  <p className="font-bold text-sm text-white truncate max-w-[120px]">{user.displayName || "Unknown User"}</p>
                  <p className="text-[10px] uppercase tracking-widest text-[#FF007F] font-bold truncate max-w-[120px]">
                    {user.email ? `@${user.email.split("@")[0]}` : "@user"}
                  </p>
                </div>
              </div>
              <button onClick={handleLogout} className="text-zinc-500 hover:text-[#FF007F] transition opacity-0 group-hover:opacity-100 p-2" title="Logout">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button onClick={handleLogin} className="flex items-center gap-3 mb-2 p-2 hover:bg-zinc-800/50 rounded-xl transition text-left">
               <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center border border-dashed border-zinc-600 shrink-0">
                  <LogIn className="w-4 h-4 text-zinc-400" />
               </div>
               <div>
                  <p className="font-bold text-sm text-white">Login Required</p>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Connect via Google</p>
               </div>
            </button>
          )}

          <div className="flex-1 overflow-y-auto pr-1">
            <p className="text-[10px] font-black text-[#39FF14] drop-shadow-[0_0_8px_#39FF14] uppercase tracking-widest mb-4">Your Groups</p>
            <div className="flex flex-col">
              {groups.map((item, idx) => (
                <div 
                  key={idx} 
                  onClick={() => onSelectGroup(idx)} 
                  className={`flex items-center gap-3 p-2 cursor-pointer transition-all duration-300 border-b border-[#ff0096]/20 bg-[#0b0b0f] ${activeGroup === idx ? 'bg-gradient-to-r from-[#ff0096]/40 to-black/80 shadow-[0_0_12px_rgba(255,0,150,0.8)]' : 'hover:bg-[#ff0096]/10 hover:shadow-[inset_0_0_10px_rgba(255,0,150,0.4)]'}`}
                >
                  <div className="w-[45px] h-[45px] shrink-0 rounded-full flex items-center justify-center text-xl text-white shadow-[0_0_10px_#ff007a]" style={{ background: 'radial-gradient(circle, #ff007a, #0b0b0f)' }}>
                    {item.icon}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <p className="font-bold text-[12px] text-white truncate leading-tight">{item.label}</p>
                    <p className="text-[10px] text-[#aaa] truncate">{item.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4 mt-2">Explore</p>
            <ul className="space-y-4 text-sm font-bold">
              {features.map((item, idx) => (
                <li key={idx} onClick={() => onSelectFeature(item.label)} className="flex items-center gap-2 hover:text-[#FF007F] cursor-pointer text-zinc-300 transition hover:drop-shadow-[0_0_5px_#FF007F]">
                  <span className="text-zinc-600 text-[10px]">○</span> {item.label}
                </li>
              ))}
            </ul>
          </div>
          
          <div className="mt-auto pt-2">
             <button onClick={onCreateGroup} className="flex items-center justify-center gap-2 w-full p-2 text-[10px] font-bold uppercase tracking-widest text-[#FF007F] border-2 border-dashed border-zinc-700 rounded-lg hover:border-[#FF007F] hover:shadow-[0_0_10px_rgba(255,0,127,0.4)] transition-colors">
              <Plus className="w-3 h-3" /> Create Private Group
            </button>
          </div>
        </div>
      </GradientCard>
    </div>
  );
}
