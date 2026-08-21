import React, { useState, useEffect, useRef } from 'react';
import { Image as ImageIcon, ExternalLink, Play, Quote } from 'lucide-react';

export function DoctorLectures() {
  const [lectureInput, setLectureInput] = useState("");
  const [quoteInput, setQuoteInput] = useState("");
  
  const [lecturesFeed, setLecturesFeed] = useState<{id: string, url: string, added: number}[]>([]);
  const [quotesFeed, setQuotesFeed] = useState<{id: string, url: string, added: number}[]>([]);

  const lectureFileRef = useRef<HTMLInputElement>(null);
  const quoteFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Load Lectures
    try {
      const storedQueue = JSON.parse(localStorage.getItem("video_queue") || "[]");
      const storedFeed = JSON.parse(localStorage.getItem("video_feed") || "[]");
      
      let processedFeed = [...storedFeed];
      let newAdded = false;

      storedQueue.forEach((url: string) => {
        let videoId = url;
        const match = url.match(/video\/(\d+)/);
        if (match) videoId = match[1];
        
        if (!processedFeed.find(v => v.id === videoId)) {
          processedFeed.push({ id: videoId, url: url, added: Date.now() });
          newAdded = true;
        }
      });
      
      if (newAdded) {
        localStorage.setItem("video_feed", JSON.stringify(processedFeed));
      }
      setLecturesFeed(processedFeed);
    } catch(e) {}

    // Load Quotes
    try {
      const storedQuotes = JSON.parse(localStorage.getItem("quotes_feed") || "[]");
      setQuotesFeed(storedQuotes);
    } catch(e) {}
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'lectures' | 'quotes') => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      const newEntry = { id: Date.now().toString(), url: url, added: Date.now() };
      
      if (type === 'lectures') {
        let currentFeed = JSON.parse(localStorage.getItem("video_feed") || "[]");
        currentFeed.push(newEntry);
        localStorage.setItem("video_feed", JSON.stringify(currentFeed));
        setLecturesFeed(currentFeed);
      } else {
        let currentFeed = JSON.parse(localStorage.getItem("quotes_feed") || "[]");
        currentFeed.push(newEntry);
        localStorage.setItem("quotes_feed", JSON.stringify(currentFeed));
        setQuotesFeed(currentFeed);
      }
    }
  };

  const addMedia = (type: 'lectures' | 'quotes') => {
    const inputVal = type === 'lectures' ? lectureInput.trim() : quoteInput.trim();
    if (!inputVal) return;

    let videoId = inputVal;
    try {
      videoId = btoa(encodeURIComponent(inputVal)).substring(0, 20);
    } catch (e) {
      videoId = Date.now().toString();
    }

    const newEntry = { id: videoId, url: inputVal, added: Date.now() };

    if (type === 'lectures') {
      let currentFeed = JSON.parse(localStorage.getItem("video_feed") || "[]");
      if (!currentFeed.find((v:any) => v.url === inputVal)) {
         currentFeed.push(newEntry);
         localStorage.setItem("video_feed", JSON.stringify(currentFeed));
         setLecturesFeed(currentFeed);
      }
      setLectureInput("");
    } else {
      let currentFeed = JSON.parse(localStorage.getItem("quotes_feed") || "[]");
      if (!currentFeed.find((v:any) => v.url === inputVal)) {
         currentFeed.push(newEntry);
         localStorage.setItem("quotes_feed", JSON.stringify(currentFeed));
         setQuotesFeed(currentFeed);
      }
      setQuoteInput("");
    }
  };

  const renderEmbed = (video: {id: string, url: string}) => {
     const url = video.url;
     
     // Handle Image Uploads
     if (url.startsWith('blob:') || url.startsWith('data:')) {
       return (
         <img src={url} alt="Uploaded" className="w-full h-auto max-h-[500px] object-cover rounded-xl" />
       );
     }

     // Generic Link Card for any external URL (solves iframe white-screen blockages)
     let platform = "External Link";
     let icon = <ExternalLink className="w-6 h-6 text-zinc-400" />;
     let btnColor = "bg-zinc-800 hover:bg-zinc-700";
     
     if (url.includes('tiktok.com')) {
       platform = "TikTok Video";
       icon = <Play className="w-6 h-6 text-white" />;
       btnColor = "bg-[#FF007F] hover:bg-[#e60073] shadow-[0_0_15px_rgba(255,0,127,0.4)]";
     } else if (url.includes('instagram.com')) {
       platform = "Instagram Post";
       icon = <ImageIcon className="w-6 h-6 text-white" />;
       btnColor = "bg-gradient-to-tr from-[#f09433] via-[#e6683c] to-[#bc1888] shadow-[0_0_15px_rgba(188,24,136,0.4)]";
     } else if (url.includes('facebook.com')) {
       platform = "Facebook Post";
       icon = <Quote className="w-6 h-6 text-white" />;
       btnColor = "bg-[#1877F2] hover:bg-[#166fe5] shadow-[0_0_15px_rgba(24,119,242,0.4)]";
     }

     return (
        <div className="p-8 bg-zinc-900 border border-zinc-800 flex flex-col items-center justify-center gap-4 w-full h-full rounded-xl group transition hover:border-zinc-600">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center ${btnColor}`}>
             {icon}
          </div>
          <div className="text-center">
            <h4 className="text-white font-bold mb-1">{platform}</h4>
            <p className="text-xs text-zinc-500 max-w-xs truncate mx-auto mb-4">{url}</p>
          </div>
          <a 
            href={url} 
            target="_blank" 
            rel="noopener noreferrer" 
            className={`px-6 py-3 rounded-xl text-white font-bold text-sm flex items-center gap-2 transition transform hover:scale-105 ${btnColor}`}
          >
            Open in App <ExternalLink className="w-4 h-4" />
          </a>
        </div>
     );
  };

  return (
    <div className="flex flex-col gap-10">
      
      {/* Section 1: Doctor Lectures */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-bold text-[#FF007F] uppercase tracking-widest text-shadow-sm shadow-[#FF007F]/40 cursor-default">Doctor Lectures</span>
          <span className="bg-[#cc0000] shadow-[0_0_8px_#cc0000] text-[9px] px-2 py-0.5 rounded-full font-bold uppercase text-white tracking-widest animate-pulse">Live</span>
        </div>

        {/* Tool */}
        <div className="flex gap-2 mb-4 bg-zinc-900 border border-zinc-800 p-2 rounded-xl focus-within:border-[#FF007F] transition-all">
          <button 
            onClick={() => lectureFileRef.current?.click()}
            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white px-3 py-2 rounded-lg transition border border-transparent hover:border-zinc-600 flex items-center justify-center shrink-0"
            title="Upload Photo"
          >
             <ImageIcon className="w-4 h-4" />
          </button>
          <input 
             type="file" 
             accept="image/*" 
             className="hidden" 
             ref={lectureFileRef}
             onChange={(e) => handleFileUpload(e, 'lectures')}
          />
          <input 
            type="text" 
            value={lectureInput}
            onChange={(e) => setLectureInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addMedia('lectures')}
            placeholder="Paste TikTok, IG, FB link..." 
            className="flex-1 bg-zinc-800 border-none rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
          <button 
            onClick={() => addMedia('lectures')}
            className="bg-[#FF007F] hover:bg-[#ff0096] text-white px-3 py-2 rounded-lg text-xs font-bold transition shadow-[0_0_10px_rgba(255,0,127,0.4)]"
          >
            Add
          </button>
        </div>

        {/* Feed */}
        <div className="flex flex-col gap-4 max-h-[500px] overflow-y-auto overflow-x-hidden custom-scrollbar pr-1">
          {lecturesFeed.length === 0 ? (
            <div className="text-zinc-500 text-xs italic text-center p-4">No lectures added yet. Add a link above!</div>
          ) : (
            [...lecturesFeed].slice(-10).reverse().map((video, idx) => (
              <div key={video.id + idx} className="rounded-xl overflow-hidden border border-[#FF007F]/30 shadow-[0_0_12px_rgba(255,0,150,0.3)] bg-black w-full flex flex-col justify-center items-center relative">
                {renderEmbed(video)}
              </div>
            ))
          )}
        </div>
      </div>


      {/* Separator / Decoration */}
      <div className="w-full flex justify-center items-center">
         <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#FF007F]/30 to-transparent"></div>
         <div className="px-4 flex gap-1">
             <span className="w-1.5 h-1.5 rounded-full bg-[#FF007F]/50"></span>
             <span className="w-1.5 h-1.5 rounded-full bg-[#00FFFF]/50"></span>
             <span className="w-1.5 h-1.5 rounded-full bg-[#FF007F]/50"></span>
         </div>
         <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#FF007F]/30 to-transparent"></div>
      </div>


      {/* Section 2: Favorite Quotes */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-bold text-[#00FFFF] uppercase tracking-widest drop-shadow-[0_0_5px_#00FFFF]">Favorite Quotes</span>
          <span className="text-zinc-500 text-[9px] uppercase tracking-widest">Daily Inspiration</span>
        </div>

        {/* Tool */}
        <div className="flex gap-2 mb-4 bg-zinc-900 border border-[#00FFFF]/30 p-2 rounded-xl shadow-[0_0_10px_rgba(0,255,255,0.1)] focus-within:border-[#00FFFF] transition-all">
          <button 
            onClick={() => quoteFileRef.current?.click()}
            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white px-3 py-2 rounded-lg transition border border-transparent hover:border-zinc-600 flex items-center justify-center shrink-0"
            title="Upload Photo"
          >
             <ImageIcon className="w-4 h-4" />
          </button>
          <input 
             type="file" 
             accept="image/*" 
             className="hidden" 
             ref={quoteFileRef}
             onChange={(e) => handleFileUpload(e, 'quotes')}
          />
          <input 
            type="text" 
            value={quoteInput}
            onChange={(e) => setQuoteInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addMedia('quotes')}
            placeholder="Paste quote from TikTok, IG, FB, other..." 
            className="flex-1 bg-zinc-800 border-none rounded-lg px-3 py-2 text-xs text-white outline-none"
          />
          <button 
            onClick={() => addMedia('quotes')}
            className="bg-[#00FFFF] hover:bg-[#00e6e6] text-black px-3 py-2 rounded-lg text-xs font-bold transition shadow-[0_0_10px_rgba(0,255,255,0.4)]"
          >
            Post
          </button>
        </div>

        {/* Quotes Feed */}
        <div className="flex flex-col gap-4 max-h-[500px] overflow-y-auto overflow-x-hidden custom-scrollbar pr-1">
          {quotesFeed.length === 0 ? (
            <div className="text-zinc-500 text-xs italic text-center p-4">No quotes shared yet. Be the first!</div>
          ) : (
            [...quotesFeed].slice(-10).reverse().map((video, idx) => (
              <div key={video.id + idx} className="rounded-xl overflow-hidden border border-[#00FFFF]/30 shadow-[0_0_12px_rgba(0,255,255,0.2)] bg-black w-full flex flex-col justify-center items-center relative">
                {renderEmbed(video)}
              </div>
            ))
          )}
        </div>
      </div>
      
    </div>
  );
}
