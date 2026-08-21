import React, { useState } from 'react';
import { Users, Plus, Check } from 'lucide-react';

export function CreateGroup() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [created, setCreated] = useState(false);

  if (created) {
    return (
      <div className="w-full max-w-xl mx-auto p-8 bg-[#111] border border-[#39FF14] rounded-3xl text-center shadow-[0_0_30px_rgba(57,255,20,0.2)]">
        <div className="w-20 h-20 bg-[#39FF14]/20 rounded-full flex items-center justify-center mx-auto mb-6 text-[#39FF14]">
          <Check className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-white mb-2">Group Created!</h2>
        <p className="text-zinc-400 mb-8">Your private group "{name}" is ready.</p>
        <button onClick={() => setCreated(false)} className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition">Create Another</button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="bg-[#111] border border-[#FF007F]/30 rounded-3xl p-8 shadow-[0_0_30px_rgba(255,0,127,0.15)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#FF007F]/10 blur-[50px] rounded-full pointer-events-none"></div>
        
        <div className="flex items-center gap-4 mb-8 relative z-10">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF007F] to-[#6E00FF] flex items-center justify-center text-white shadow-[0_0_15px_#FF007F]">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase drop-shadow-[0_0_5px_#FF007F]">Create Private Group</h2>
            <p className="text-[10px] uppercase font-bold text-zinc-400 tracking-widest mt-1">Safe space for you and your friends</p>
          </div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); if(name) setCreated(true); }} className="space-y-6 relative z-10">
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Group Name</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g., College Besties"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF007F] focus:shadow-[0_0_15px_rgba(255,0,127,0.3)] transition"
            />
          </div>
          
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Description (Optional)</label>
            <textarea 
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="What is this group about?"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF007F] transition min-h-[100px] resize-y"
            />
          </div>

          <button type="submit" className="w-full py-4 bg-gradient-to-r from-[#FF007F] to-[#6E00FF] text-white font-black text-lg rounded-xl shadow-[0_0_20px_rgba(255,0,127,0.4)] hover:shadow-[0_0_30px_rgba(255,0,127,0.6)] transition transform hover:scale-[1.02] flex items-center justify-center gap-2">
            <Plus className="w-5 h-5" /> Initialize Group
          </button>
        </form>
      </div>
    </div>
  );
}
