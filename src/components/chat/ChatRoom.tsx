import React, { useState } from 'react';
import { logVolunteerAction } from "../../lib/volunteerTracking";

const GROUP_KEYS = ["realtalk", "hotflash", "skinhair", "awake"];

const DEFAULT_MESSAGES = {
  realtalk: [
    { user: "Lori", text: "No one told me it would hit this hard.", time: Date.now() },
    { user: "Sarah", text: "Same here. I thought I was losing my mind.", time: Date.now() },
    { user: "Jen", text: "You’re not alone. This is real.", time: Date.now() }
  ],
  hotflash: [
    { user: "Lori", text: "Anyone else sweating at night like crazy?", time: Date.now() },
    { user: "Jen", text: "Cooling blankets help a LOT.", time: Date.now() },
    { user: "Sarah", text: "Ice packs are my best friend right now.", time: Date.now() }
  ],
  skinhair: [
    { user: "Lori", text: "My hair texture completely changed.", time: Date.now() },
    { user: "Sarah", text: "Skin dryness is unreal lately.", time: Date.now() },
    { user: "Jen", text: "Collagen supplements helped me a bit.", time: Date.now() }
  ],
  awake: [
    { user: "Lori", text: "Why am I awake at 3AM again?", time: Date.now() },
    { user: "Jen", text: "Same. Every night like clockwork.", time: Date.now() },
    { user: "Sarah", text: "Late night club is open again 🌙", time: Date.now() }
  ]
};

const getChatData = () => {
  try {
    const data = localStorage.getItem("chat_data");
    if (data) return JSON.parse(data);
  } catch(e) {}
  localStorage.setItem("chat_data", JSON.stringify(DEFAULT_MESSAGES));
  return DEFAULT_MESSAGES;
};

export function ChatRoom({ activeGroupIndex }: { activeGroupIndex?: number | null }) {
  const [chatData, setChatData] = useState<Record<string, any[]>>(getChatData());
  const [chatInput, setChatInput] = useState("");

  const activeGroupKey = activeGroupIndex !== null && activeGroupIndex !== undefined ? GROUP_KEYS[activeGroupIndex] : GROUP_KEYS[0];
  const activeGroupMessages = chatData[activeGroupKey] || [];

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    
    const newMessage = {
      user: "You",
      text: chatInput.trim(),
      time: Date.now()
    };

    const newData = { ...chatData, [activeGroupKey]: [...activeGroupMessages, newMessage] };
    setChatData(newData);
    localStorage.setItem("chat_data", JSON.stringify(newData));
    setChatInput("");
    logVolunteerAction("reply", 3);
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0");
  };

  return (
    <div className="w-full h-[80vh] bg-[#0a0a0a] border border-[#ff0096]/20 rounded-2xl overflow-hidden shadow-[0_0_20px_rgba(255,0,150,0.2)] flex flex-col">
      {/* Header */}
      <div className="bg-[#fff]/5 px-6 py-4 border-b border-[#fff]/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl text-white shadow-[0_0_10px_#ff007a]" style={{ background: 'radial-gradient(circle, #ff007a, #0b0b0f)' }}>
             {activeGroupKey === 'realtalk' ? '💬' : activeGroupKey === 'hotflash' ? '🔥' : activeGroupKey === 'skinhair' ? '✨' : '🌙'}
          </div>
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">{
               activeGroupKey === 'realtalk' ? 'Real Talk: No one told me this' :
               activeGroupKey === 'hotflash' ? 'Hot Flashes & Sweats' :
               activeGroupKey === 'skinhair' ? 'Skin & Hair Changes' : '3 AM Wide Awake Club'
            }</h2>
            <p className="text-[#aaa] text-[10px]">{activeGroupMessages.length} messages</p>
          </div>
        </div>
        <span className="text-[#39FF14] text-[10px] uppercase font-black tracking-widest drop-shadow-[0_0_5px_#39FF14] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#39FF14] animate-pulse"></span>
          Live
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 p-6 flex flex-col gap-4 overflow-y-auto custom-scrollbar">
        {activeGroupMessages.map((msg, i) => (
          <div key={i} className={`rounded-xl p-4 text-sm text-zinc-200 w-[75%] shadow-md ${msg.user === 'You' ? 'bg-[#ff0096]/20 border-r-4 border-[#ff0096] self-end' : 'bg-zinc-800/80 border-l-4 border-[#ff0096] self-start'}`}>
            <div className="flex items-center justify-between mb-2 opacity-80">
              <strong className="text-[13px] text-[#ff0096] drop-shadow-[0_0_2px_#ff0096]">{msg.user}</strong>
              <span className="text-[10px] font-mono text-zinc-400">{formatTime(msg.time)}</span>
            </div>
            <div className="leading-[1.5] text-[15px]">{msg.text}</div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="p-4 bg-[#111] border-t border-[#fff]/10 flex items-center gap-3 shrink-0">
        <input 
          type="text" 
          value={chatInput} 
          onChange={(e) => setChatInput(e.target.value)} 
          onKeyDown={(e) => e.key === 'Enter' && handleSendChat()} 
          placeholder="Message the group..." 
          className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#ff0096] focus:shadow-[0_0_10px_rgba(255,0,150,0.3)] transition"
        />
        <button 
          onClick={handleSendChat} 
          className="bg-gradient-to-r from-[#ff0096] to-[#6e00ff] text-white px-6 py-3 rounded-xl text-sm font-bold shadow-[0_0_10px_rgba(255,0,150,0.4)] hover:shadow-[0_0_20px_rgba(255,0,150,0.6)] transition"
        >
          Send
        </button>
      </div>
    </div>
  );
}
