import { useState, useEffect } from "react";
import { LeftSidebar } from "./components/layout/LeftSidebar";
import { RightSidebar } from "./components/layout/RightSidebar";
import { Feed } from "./components/feed/Feed";
import { Profile } from "./components/profile/Profile";
import { ChatRoom } from "./components/chat/ChatRoom";
import { Contacts } from "./components/chat/Contacts";
import { CreateGroup } from "./components/chat/CreateGroup";
import { Search, Bell, Settings, Globe, ArrowLeft, Download } from "lucide-react";
import { auth } from "./lib/firebase";
import { getVolunteerHours, exportVolunteerLog } from "./lib/volunteerTracking";
import { DoctorLectures } from "./components/feed/DoctorLectures";

export default function App() {
  const [view, setView] = useState<"feed" | "profile" | "chat" | "contacts" | "create_group" | "lectures">("feed");
  const [activeGroupIndex, setActiveGroupIndex] = useState<number | null>(0);
  const [volHours, setVolHours] = useState("0.00");
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(setUser);
    return () => unsub();
  }, []);

  useEffect(() => {
    // Only fetch and update if it's the correct user
    if (user?.email === 'p4fxmedia@gmail.com') {
      const updateHours = () => setVolHours(getVolunteerHours());
      updateHours();
      window.addEventListener('volunteer_log_updated', updateHours);
      // Fallback polling like user requested
      const interval = setInterval(updateHours, 2000);
      return () => {
        window.removeEventListener('volunteer_log_updated', updateHours);
        clearInterval(interval);
      };
    }
  }, [user]);

  const handleFeatureSelect = (label: string) => {
    if (label === "Doctor Lectures") {
      setView("lectures");
    } else if (label === "Global News Feed") {
      setView("feed");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (label === "My Girlfriends") {
      setView("contacts");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-[#FF007F] selection:text-white pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-md border-b border-zinc-900 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div className="max-w-[1400px] mx-auto px-4 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('feed')}>
            {/* Logo */}
            <div className="w-12 h-12 rounded-full border-2 border-[#FF007F] flex items-center justify-center overflow-hidden shrink-0 shadow-[0_0_10px_#FF007F] bg-zinc-900">
              <img 
                src="https://i.postimg.cc/qtyWjYDL/Gemini-Generated-Image-q2mgbxq2mgbxq2mg.png" 
                onError={(e) => { e.currentTarget.src = "https://picsum.photos/seed/menopause/100/100" }}
                className="w-full h-full object-cover scale-110" 
                referrerPolicy="no-referrer" 
                alt="Men on Pause Logo" 
              />
            </div>
            <h1 className="text-3xl font-black italic tracking-tighter neon-text-fuchsia uppercase hidden sm:block">Men on Pause</h1>
          </div>

          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input 
                type="text" 
                placeholder="Search topics, symptoms, doctors..." 
                className="w-full bg-zinc-900 border border-zinc-800 rounded-full py-2 pl-10 pr-4 text-sm text-zinc-100 focus:outline-none focus:border-[#FF007F] transition-colors placeholder-zinc-500"
              />
            </div>
          </div>

          {/* Actions & Translation */}
          <div className="flex items-center gap-4 lg:gap-6">
            
            {user?.email === 'p4fxmedia@gmail.com' && (
              <div className="hidden sm:flex items-center gap-3 bg-zinc-900 border border-[#39FF14] rounded-full px-4 py-1 shadow-[0_0_10px_rgba(57,255,20,0.3)]">
                <span className="text-[10px] uppercase font-black tracking-widest text-[#39FF14]">
                  Volunteer Hours: <span className="text-white drop-shadow-[0_0_5px_white] text-xs">{volHours} hrs</span>
                </span>
                <button onClick={exportVolunteerLog} className="hover:text-white text-[#39FF14] transition" title="Export Log">
                  <Download className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Translation Widget Stub */}
            <div className="hidden md:flex items-center gap-2 border border-zinc-800 bg-zinc-900 rounded-full px-3 py-1 shadow-[0_0_5px_rgba(255,0,127,0.3)] cursor-pointer hover:border-[#FF007F] transition">
              <Globe className="w-4 h-4 text-[#FF007F]" />
              <select className="bg-transparent text-[10px] font-bold uppercase tracking-widest text-[#FF007F] outline-none cursor-pointer drop-shadow-[0_0_3px_#FF007F]">
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
                <option value="ja">日本語</option>
              </select>
            </div>

            <button className="relative p-2 text-zinc-400 hover:text-white transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-[#FF007F] rounded-full shadow-[0_0_5px_#FF007F]"></span>
            </button>
            <button className="hidden sm:flex text-zinc-400 hover:text-white p-2">
              <Settings className="w-5 h-5" />
            </button>
            <div onClick={() => setView('profile')} className="w-10 h-10 p-[2px] rounded-full bg-gradient-to-br from-[#FF007F] to-[#6E00FF] cursor-pointer hover:shadow-[0_0_15px_rgba(255,0,127,0.8)] transition">
              <div className="w-full h-full bg-[#0a0a0a] rounded-full flex items-center justify-center overflow-hidden">
                <img src={auth.currentUser?.photoURL || "https://picsum.photos/seed/sarah/50/50"} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout Grid */}
      <main className="max-w-[1400px] mx-auto px-4 pt-8">
        <div className={`grid grid-cols-1 ${view === 'feed' ? 'lg:grid-cols-[280px_minmax(0,1fr)_320px]' : 'lg:grid-cols-[280px_minmax(0,1fr)]'} gap-8`}>
          
          {/* Left Sidebar */}
          <div className="hidden lg:block">
            <LeftSidebar 
              activeGroup={activeGroupIndex} 
              onSelectGroup={(idx) => { setActiveGroupIndex(idx); setView('chat'); }} 
              onSelectFeature={handleFeatureSelect}
              onCreateGroup={() => setView('create_group')}
            />
          </div>

          {/* Main Content */}
          <div className="min-w-0">
            {view === 'feed' ? (
              <Feed />
            ) : view === 'chat' ? (
              <div className="flex flex-col gap-6">
                 <button onClick={() => setView('feed')} className="self-start flex items-center gap-2 text-zinc-400 hover:text-[#FF007F] transition font-bold text-sm">
                   <ArrowLeft className="w-4 h-4" /> Back to Feed
                 </button>
                 <ChatRoom activeGroupIndex={activeGroupIndex} />
              </div>
            ) : view === 'contacts' ? (
              <div className="flex flex-col gap-6">
                 <button onClick={() => setView('feed')} className="self-start flex items-center gap-2 text-zinc-400 hover:text-[#FF007F] transition font-bold text-sm">
                   <ArrowLeft className="w-4 h-4" /> Back to Feed
                 </button>
                 <Contacts />
              </div>
            ) : view === 'create_group' ? (
               <div className="flex flex-col gap-6 mt-10">
                 <button onClick={() => setView('feed')} className="self-start flex items-center gap-2 text-zinc-400 hover:text-[#FF007F] transition font-bold text-sm">
                   <ArrowLeft className="w-4 h-4" /> Back to Feed
                 </button>
                 <CreateGroup />
              </div>
            ) : view === 'lectures' ? (
               <div className="flex flex-col gap-6">
                 <button onClick={() => setView('feed')} className="self-start flex items-center gap-2 text-zinc-400 hover:text-[#FF007F] transition font-bold text-sm">
                   <ArrowLeft className="w-4 h-4" /> Back to Feed
                 </button>
                 <div className="max-w-xl mx-auto w-full bg-[#111] border border-zinc-800 rounded-3xl p-6 shadow-[0_0_30px_rgba(255,0,127,0.15)]">
                   <DoctorLectures />
                 </div>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                 <button onClick={() => setView('feed')} className="self-start flex items-center gap-2 text-zinc-400 hover:text-[#FF007F] transition font-bold text-sm">
                   <ArrowLeft className="w-4 h-4" /> Back to Feed
                 </button>
                 <Profile />
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          {view === 'feed' && (
            <div className="hidden lg:block">
              <RightSidebar />
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
