import React, { useState } from 'react';
import { Search, UserPlus, Phone, Video, MessageCircle } from 'lucide-react';

const DUMMY_CONTACTS = [
  { id: 1, name: "Susan Walters", status: "Online", avatar: "https://picsum.photos/seed/face1/60/60" },
  { id: 2, name: "Becca (Highschool)", status: "Active 2h ago", avatar: "https://picsum.photos/seed/face2/60/60" },
  { id: 3, name: "Mom", status: "Offline", avatar: "https://picsum.photos/seed/face3/60/60" },
  { id: 4, name: "Dr. Elena Vance", status: "Verified", avatar: "https://picsum.photos/seed/vance/60/60" },
];

export function Contacts() {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = DUMMY_CONTACTS.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase drop-shadow-[0_0_8px_#FF007F]">My Girlfriends</h2>
          <p className="text-xs font-bold text-zinc-400 mt-1 uppercase tracking-widest">Connect with your private circle</p>
        </div>
      </div>

      <div className="relative">
        <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input 
          type="text" 
          placeholder="Search contacts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-2xl py-4 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-[#FF007F] focus:shadow-[0_0_15px_rgba(255,0,127,0.4)] transition"
        />
      </div>

      <div className="bg-[#111] border border-zinc-800 rounded-3xl overflow-hidden shadow-lg p-2 flex flex-col gap-2">
         {filtered.length === 0 && (
           <p className="text-zinc-500 text-sm p-4 text-center">No contacts found.</p>
         )}
         {filtered.map(contact => (
           <div key={contact.id} className="flex items-center justify-between p-4 bg-zinc-900 hover:bg-zinc-800/80 rounded-2xl transition border border-transparent hover:border-zinc-700">
             <div className="flex items-center gap-4">
               <div className="w-12 h-12 rounded-full border border-zinc-600 p-[2px]">
                 <img src={contact.avatar} className="w-full h-full rounded-full object-cover" alt={contact.name} />
               </div>
               <div>
                 <h4 className="text-sm font-bold text-white">{contact.name}</h4>
                 <p className={`text-[10px] font-bold uppercase tracking-widest mt-0.5 ${contact.status === 'Online' ? 'text-[#39FF14] drop-shadow-[0_0_5px_#39FF14]' : contact.status === 'Verified' ? 'text-[#FF007F]' : 'text-zinc-500'}`}>
                   {contact.status}
                 </p>
               </div>
             </div>
             <div className="flex items-center gap-2">
               <button className="w-10 h-10 rounded-full bg-[#111] border border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-[#00FFFF] hover:border-[#00FFFF] transition" title="Message">
                 <MessageCircle className="w-4 h-4" />
               </button>
               <button className="w-10 h-10 rounded-full bg-[#111] border border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-[#39FF14] hover:border-[#39FF14] transition" title="Call">
                 <Phone className="w-4 h-4" />
               </button>
               <button className="w-10 h-10 rounded-full bg-[#111] border border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-[#FF007F] hover:border-[#FF007F] transition" title="Video">
                 <Video className="w-4 h-4" />
               </button>
             </div>
           </div>
         ))}
      </div>
    </div>
  );
}
