import { GradientCard } from "../ui/GradientCard";
import { FC, useState } from "react";
import { translateText } from "../../lib/translator";
import { Languages, MessageSquare, Shield } from "lucide-react";
import { logVolunteerAction } from "../../lib/volunteerTracking";

export interface PostProps {
  id: string;
  author?: {
    name: string;
    handle: string;
    avatar: string;
  };
  content: string;
  timeAgo: string;
  likes: number;
  comments: number;
  tags?: string[];
  isNews?: boolean;
  newsSource?: string;
  imageUrl?: string;
}

export const Post: FC<{ post: PostProps }> = ({ post }) => {
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  
  const targetLanguage = "es"; // Mock user language preference (Spanish, replace dynamically)

  const handleTranslate = async () => {
    if (showTranslation) {
      setShowTranslation(false);
      return;
    }
    if (!translatedText) {
      setIsTranslating(true);
      const res = await translateText(post.content, targetLanguage);
      setTranslatedText(res);
      setIsTranslating(false);
    }
    setShowTranslation(true);
  };

  const handleReply = () => {
    if (replyText.trim()) {
      logVolunteerAction("reply", 3);
      setReplyText("");
      setReplyOpen(false);
      alert("Reply posted!");
    }
  };

  const handleModerate = () => {
    logVolunteerAction("moderation", 5);
    alert("Post flagged for moderation review.");
  };

  if (post.isNews) {
    return (
      <GradientCard noPadding className="h-full">
        <div className="p-4 flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-black text-[#6E00FF] drop-shadow-[0_0_8px_rgba(110,0,255,1)] uppercase tracking-widest">World Feed</span>
                <div className="w-6 h-6 rounded bg-[#6E00FF] flex items-center justify-center font-bold text-white text-[10px]">
                    {post.newsSource?.charAt(0)}
                </div>
            </div>
            
            {post.imageUrl && (
                <div className="mb-4 rounded-lg overflow-hidden border border-zinc-800 opacity-80">
                  <img src={post.imageUrl} alt="News feature" className="w-full object-cover max-h-[120px]" referrerPolicy="no-referrer" />
                </div>
            )}
            
            <h4 className="font-bold text-zinc-100 text-sm mb-1">{post.newsSource}</h4>
            
            <p className="text-xs text-zinc-400 mb-2 leading-snug">
               {post.content}
            </p>
            {showTranslation && translatedText && (
               <div className="text-[11px] text-[#00FFFF] mb-2 leading-snug p-2 bg-zinc-900 border border-[#00FFFF]/30 rounded">
                 <strong>Translated ({targetLanguage}):</strong> {translatedText}
               </div>
            )}

            <div className="mt-auto flex items-center justify-between pt-2">
               <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{post.timeAgo}</p>
               <button onClick={handleTranslate} className="text-[10px] uppercase font-bold text-zinc-400 hover:text-[#00FFFF] transition flex items-center gap-1">
                 <Languages className="w-3 h-3" /> {isTranslating ? "..." : showTranslation ? "Original" : "Translate"}
               </button>
            </div>
        </div>
      </GradientCard>
    );
  }

  return (
    <GradientCard className="h-full">
      <div className="flex flex-col w-full h-full">
         <div className="flex items-center justify-between mb-3">
           <div className="flex items-center gap-2">
             <div className="w-5 h-5 rounded bg-[#FF007F] flex items-center justify-center text-white text-[9px] font-bold">
               {post.author?.name?.charAt(0)}
             </div>
             <span className="text-[10px] font-black uppercase tracking-widest text-[#FF007F]">
               Real Talk
             </span>
           </div>
           <button onClick={handleModerate} className="text-zinc-600 hover:text-red-500 transition" title="Moderate Post">
             <Shield className="w-3 h-3" />
           </button>
         </div>
         <div className="border-l-2 border-[#FF007F] pl-3 py-1 flex-grow mb-2">
           <p className="text-xs font-bold text-zinc-300 italic leading-snug mb-1">
             "{post.content}"
           </p>
           {showTranslation && translatedText && (
             <div className="text-[11px] text-[#00FFFF] mb-2 leading-snug p-2 bg-zinc-900 border border-[#00FFFF]/30 rounded mt-2">
               <strong>Translated ({targetLanguage}):</strong> "{translatedText}"
             </div>
           )}
           <p className="text-[9px] text-zinc-500 mt-2 uppercase tracking-widest">
             {post.author?.name} • {post.timeAgo}
           </p>
         </div>

         {replyOpen && (
           <div className="mb-3 flex flex-col gap-2">
             <input type="text" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Type a supportive reply..." className="w-full bg-zinc-900 border border-zinc-700 py-1.5 px-3 rounded text-[10px] font-bold text-white outline-none focus:border-[#FF007F] transition" />
             <div className="flex gap-2">
               <button onClick={handleReply} className="bg-[#39FF14]/20 border border-[#39FF14] text-[#39FF14] text-[9px] font-black uppercase tracking-wider py-1 px-3 rounded shadow-[0_0_5px_rgba(57,255,20,0.4)]">Send Reply</button>
               <button onClick={() => setReplyOpen(false)} className="text-[9px] font-bold text-zinc-500 hover:text-white uppercase tracking-wider">Cancel</button>
             </div>
           </div>
         )}

         <div className="mt-auto flex items-center justify-between border-t border-zinc-800/50 pt-3">
            <button onClick={() => setReplyOpen(!replyOpen)} className="text-[10px] uppercase font-bold text-[#FF007F] tracking-widest flex items-center gap-1 hover:text-white transition">
               <MessageSquare className="w-3 h-3" /> Reply
            </button>
            <button onClick={handleTranslate} className="text-[10px] uppercase font-bold text-zinc-400 hover:text-[#00FFFF] transition flex items-center gap-1">
               <Languages className="w-3 h-3" /> {isTranslating ? "..." : showTranslation ? "Original" : "Translate"}
            </button>
         </div>
      </div>
    </GradientCard>
  );
}
