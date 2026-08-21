import { GradientCard } from "../ui/GradientCard";
import { Button } from "../ui/Button";
import { Post, PostProps } from "./Post";
import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { Bluetooth, Headphones, Search, Pizza, MapPin, Globe, Disc3 } from "lucide-react";
import { searchEverywhere } from "../../lib/search";
import { searchYouTubeVideo } from "../../lib/youtube";
import { logVolunteerAction } from "../../lib/volunteerTracking";
import { CommunityPulse } from "./CommunityPulse";

export function Feed({ activeGroupIndex }: { activeGroupIndex?: number | null }) {
  const [posts, setPosts] = useState<PostProps[]>([]);

  const [user, setUser] = useState(auth.currentUser);
  const [postContent, setPostContent] = useState("");
  const [rssFeed, setRssFeed] = useState<PostProps[]>([]);
  const [bluetooth, setBluetooth] = useState(false);
  const [playingJukebox, setPlayingJukebox] = useState(false);
  const [jukeboxTrack, setJukeboxTrack] = useState("");
  const [currentVideoId, setCurrentVideoId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged(setUser);
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    fetch("https://api.rss2json.com/v1/api.json?rss_url=https://www.medicalnewstoday.com/feed/menopause")
      .then(res => res.json())
      .then(data => {
          if (data.items) {
             const articles = data.items.slice(0, 2).map((item: any) => ({
               id: item.guid || item.link,
               author: { name: "", handle: "", avatar: "" },
               isNews: true,
               newsSource: "Medical News Today",
               content: item.title,
               timeAgo: "Recent",
               likes: Math.floor(Math.random() * 500),
               comments: Math.floor(Math.random() * 100),
               tags: ["health", "news"],
               imageUrl: item.thumbnail || "https://picsum.photos/seed/menopause/300/150"
             }));
             setRssFeed(articles);
          }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as PostProps[];
      
      setPosts(postsData);
    });

    return () => unsubscribe();
  }, []);

  const handlePost = async () => {
    if (!user) {
      try {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      } catch (e: any) {
        if (e.code === 'auth/popup-closed-by-user') {
          return; 
        }
        console.error("Login failed:", e);
      }
      return;
    }
    
    if (!postContent.trim()) return;

    try {
      await addDoc(collection(db, "posts"), {
        userId: user.uid,
        content: postContent,
        createdAt: Date.now(), 
        likesCount: 0,
        commentsCount: 0,
        author: {
           name: user.displayName || "Unknown",
           handle: user.email?.split("@")[0] || "",
           avatar: user.photoURL || ""
        }
      });
      setPostContent("");
      // Volunteer logic
      logVolunteerAction("post", 10);
    } catch (e) {
      console.error(e);
      alert("Error sharing post. Check permissions.");
    }
  };

  const dummyDefaults = [
    {
      id: "news1",
      author: { name: "", handle: "", avatar: "" },
      isNews: true,
      newsSource: "TikTok",
      content: "@PeriQueen: This cooling blanket is a life saver! #MenopauseTips",
      timeAgo: "2 hours ago",
      likes: 432,
      comments: 89,
      tags: ["perimenopause", "advocacy", "globalnews"],
      imageUrl: "https://picsum.photos/seed/news1/800/400"
    },
    {
      id: "static2",
      author: { name: "Sarah G.", handle: "@sarah_g", avatar: "lisa" },
      content: "The night sweats are real. Third night this week...",
      timeAgo: "4 hours ago",
      likes: 124,
      comments: 42,
      tags: ["NightSweats", "RealTalk", "Help"]
    }
  ];

  const allPosts = [
    ...rssFeed,
    ...posts,
    ...dummyDefaults
  ];

  const handlePlayJukebox = async (title: string, query: string) => {
    setPlayingJukebox(true);
    setJukeboxTrack(title + " (Loading...)");
    setCurrentVideoId(null);
    const videoId = await searchYouTubeVideo(query);
    if (videoId) {
      setCurrentVideoId(videoId);
      setJukeboxTrack(title);
    } else {
      setJukeboxTrack("Error finding track.");
      setPlayingJukebox(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto z-10 relative">
      <div className="bg-zinc-900 border-l-4 border-l-[#FF007F] rounded box-border p-3 flex flex-col gap-2 shadow-[0_0_15px_rgba(255,0,127,0.2)]">
        <h3 className="text-[10px] font-black uppercase text-[#FF007F] tracking-widest flex items-center gap-2 drop-shadow-[0_0_5px_#FF007F]">
           <Globe className="w-3 h-3" /> Global & Local Headlines
        </h3>
        <div className="text-xs font-bold text-zinc-300 flex flex-wrap items-center leading-snug">
           <span className="text-[#39FF14] mr-2">State:</span> New holistic centers opening for health in local districts. <span className="mx-2 text-zinc-700">|</span> 
           <span className="text-[#00FFFF] mr-2">Int'l:</span> French researchers map thermal relief zones for severe hot flashes.
        </div>
      </div>

      <GradientCard>
        <div className="flex gap-4 items-center mb-2">
          <div className="w-10 h-10 rounded-full border border-[#FF007F] p-[2px] shrink-0 shadow-[0_0_5px_#FF007F]">
             <img src={user?.photoURL || "https://picsum.photos/seed/sarah/50/50"} alt="Profile" className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <div className="flex-grow flex flex-col justify-center">
             <input type="text" value={postContent} onChange={(e) => setPostContent(e.target.value)} placeholder={user ? "Waking up covered in water again? Talk about it here..." : "Login to post..."} className="w-full bg-transparent border-b border-zinc-800 focus:border-[#FF007F] py-2 mb-2 outline-none text-zinc-100 text-sm placeholder-zinc-500 transition" />
             {/* Emotional Filters */}
             <div className="flex gap-2 pb-1 overflow-x-auto custom-scrollbar">
               <button onClick={() => searchEverywhere('menopause depression lonely')} className="shrink-0 text-[10px] font-bold uppercase tracking-widest bg-zinc-900 border border-zinc-700 rounded-full px-3 py-1 hover:border-[#6E00FF] hover:text-[#6E00FF] transition">😔 Low</button>
               <button onClick={() => searchEverywhere('women empowerment over 40')} className="shrink-0 text-[10px] font-bold uppercase tracking-widest bg-zinc-900 border border-zinc-700 rounded-full px-3 py-1 hover:border-[#FF6600] hover:text-[#FF6600] transition">🔥 Strong</button>
               <button onClick={() => searchEverywhere('healing journey women')} className="shrink-0 text-[10px] font-bold uppercase tracking-widest bg-zinc-900 border border-zinc-700 rounded-full px-3 py-1 hover:border-[#39FF14] hover:text-[#39FF14] transition">🌱 Healing</button>
             </div>
          </div>
          <Button variant="primary" onClick={handlePost} className="shrink-0 shadow-[0_0_10px_rgba(255,0,127,0.5)]">{user ? "Post" : "Login"}</Button>
        </div>
        
        <div className="pt-3 mt-1 border-t border-zinc-800/50 flex flex-wrap items-center gap-3">
           <span className="text-[9px] uppercase tracking-widest font-black text-zinc-500">Cross-Post To:</span>
           <a href="https://www.reddit.com" target="_blank" rel="noreferrer" className="text-[#FF3366] drop-shadow-[0_0_5px_#FF3366] hover:text-white text-[11px] font-black uppercase tracking-widest transition">Reddit</a>
           <a href="https://www.blogger.com" target="_blank" rel="noreferrer" className="text-[#FF3366] drop-shadow-[0_0_5px_#FF3366] hover:text-white text-[11px] font-black uppercase tracking-widest transition">Blogger</a>
           <a href="https://www.facebook.com" target="_blank" rel="noreferrer" className="text-[#FF3366] drop-shadow-[0_0_5px_#FF3366] hover:text-white text-[11px] font-black uppercase tracking-widest transition">Facebook</a>
           <a href="https://www.instagram.com" target="_blank" rel="noreferrer" className="text-[#FF3366] drop-shadow-[0_0_5px_#FF3366] hover:text-white text-[11px] font-black uppercase tracking-widest transition">Instagram</a>
           <a href="https://www.tiktok.com" target="_blank" rel="noreferrer" className="text-[#FF3366] drop-shadow-[0_0_5px_#FF3366] hover:text-white text-[11px] font-black uppercase tracking-widest transition">TikTok</a>
           <a href="https://vk.com" target="_blank" rel="noreferrer" className="text-[#FF3366] drop-shadow-[0_0_5px_#FF3366] hover:text-white text-[11px] font-black uppercase tracking-widest transition">VK</a>
           <a href="https://www.lemon8-app.com" target="_blank" rel="noreferrer" className="text-[#FF3366] drop-shadow-[0_0_5px_#FF3366] hover:text-white text-[11px] font-black uppercase tracking-widest transition">Lemon8</a>
        </div>
      </GradientCard>

      <CommunityPulse />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Ruby's Diner Interactive Jukebox */}
        <GradientCard>
          <div className="flex flex-col h-full bg-black/50 p-1 rounded border-2 border-[#FF007F] relative overflow-hidden" style={{ boxShadow: 'inset 0 0 20px rgba(255,0,127,0.3)' }}>
            {/* Jukebox Header / Arch */}
            <div className="bg-gradient-to-r from-[#FF007F] via-[#6E00FF] to-[#FF007F] pb-1 rounded-t border-b-2 border-[#FF007F] text-center relative shadow-[0_0_10px_#FF007F]">
              <h3 className="font-black text-[10px] uppercase text-white drop-shadow-[0_0_5px_white] tracking-widest pt-1">The Nostalgic Jukebox</h3>
              {playingJukebox && <div className="absolute top-1/2 -translate-y-1/2 left-2 w-1.5 h-1.5 rounded-full bg-[#39FF14] shadow-[0_0_10px_#39FF14] animate-pulse"></div>}
            </div>

            <div className="flex items-center justify-between p-2 mt-1 gap-2">
              <div className="flex-1">
                <p className="text-[8px] text-[#00FFFF] font-bold uppercase tracking-widest mb-1 drop-shadow-[0_0_3px_#00FFFF]">Now Playing:</p>
                <div className="bg-zinc-900 border border-zinc-700 h-8 rounded shrink-0 flex items-center px-2 text-[10px] font-bold text-white overflow-hidden relative">
                   <div className={`${playingJukebox ? 'animate-[marquee_5s_linear_infinite] whitespace-nowrap' : 'truncate'}`}>
                     {jukeboxTrack || "INSERT COIN / SELECT TRACK"}
                   </div>
                </div>
              </div>
              <button 
                onClick={() => setBluetooth(!bluetooth)}
                className={`p-1.5 rounded bg-zinc-900 border-2 ${bluetooth ? 'border-[#39FF14] shadow-[0_0_10px_#39FF14]' : 'border-zinc-700 text-zinc-500'} transition flex items-center justify-center shrink-0 h-8 w-8`}
                title="Connect Bluetooth"
              >
                <Bluetooth className={`w-4 h-4 ${bluetooth ? 'text-[#39FF14]' : ''}`} />
              </button>
            </div>

            {/* Simulated Record / Disc */}
            <div className="flex justify-center my-1 relative">
              <div className={`rounded-full flex items-center justify-center p-1 ${playingJukebox ? 'animate-pulse shadow-[0_0_20px_#00FFFF] bg-[#00FFFF]/20' : ''} transition-all duration-500`}>
                <Disc3 className={`w-10 h-10 ${playingJukebox ? 'animate-spin text-[#00FFFF] drop-shadow-[0_0_10px_#00FFFF]' : 'text-zinc-600'} transition-all duration-500`} />
              </div>
            </div>

            {/* Selection Buttons */}
            <div className="grid grid-cols-3 gap-1 px-2 pb-2 mt-auto">
              <button onClick={() => handlePlayJukebox("A1 - 70s Grooves", "70s music hits playlist youtube")} className="bg-zinc-800 border border-zinc-600 hover:border-[#FF007F] rounded text-[8px] font-black uppercase text-zinc-300 py-1 hover:text-[#FF007F] hover:shadow-[0_0_5px_#FF007F] truncate px-1">A1 - 70s</button>
              <button onClick={() => handlePlayJukebox("B2 - 80s Nostalgia Mix", "80s nostalgic hits youtube")} className="bg-zinc-800 border border-zinc-600 hover:border-[#39FF14] rounded text-[8px] font-black uppercase text-zinc-300 py-1 hover:text-[#39FF14] hover:shadow-[0_0_5px_#39FF14] truncate px-1">B2 - 80s</button>
              <button onClick={() => handlePlayJukebox("C3 - 90s Jams", "90s music hits playlist youtube")} className="bg-zinc-800 border border-zinc-600 hover:border-[#00FFFF] rounded text-[8px] font-black uppercase text-zinc-300 py-1 hover:text-[#00FFFF] hover:shadow-[0_0_5px_#00FFFF] truncate px-1">C3 - 90s</button>
              <button onClick={() => handlePlayJukebox("D4 - 2000s Anthems", "2000s music hits youtube")} className="bg-zinc-800 border border-zinc-600 hover:border-[#FF6600] rounded text-[8px] font-black uppercase text-zinc-300 py-1 hover:text-[#FF6600] hover:shadow-[0_0_5px_#FF6600] truncate px-1">D4 - 00s</button>
              <button onClick={() => handlePlayJukebox("E5 - Meditation Sounds", "podcast meditation peri menopause")} className="bg-zinc-800 border border-zinc-600 hover:border-[#6E00FF] rounded text-[8px] font-black uppercase text-zinc-300 py-1 hover:text-[#6E00FF] hover:shadow-[0_0_5px_#6E00FF] truncate px-1">E5 - Zen</button>
              <button onClick={() => { setPlayingJukebox(false); setJukeboxTrack(""); setCurrentVideoId(null); }} className="bg-[#FF007F]/20 border border-[#FF007F] rounded text-[8px] font-black uppercase text-[#FF007F] py-1 shadow-[0_0_5px_rgba(255,0,127,0.5)] truncate px-1">🛑 Stop</button>
            </div>

            {/* Dropdown Menus */}
            <div className="grid grid-cols-3 gap-1 px-2 pb-2">
              <select 
                onChange={(e) => { if(e.target.value) { handlePlayJukebox("Radio: " + e.target.value, e.target.value + " music"); e.target.value = ""; } }}
                className="bg-black border border-zinc-700 text-[8px] uppercase font-bold text-zinc-400 p-1 outline-none text-center rounded appearance-none hover:border-zinc-500 transition cursor-pointer"
              >
                <option value="">Music ▾</option>
                <option value="50s classic rock and roll hit songs">50s Rock</option>
                <option value="60s motown soul music hits">60s Soul</option>
                <option value="70s disco mix">70s Disco</option>
                <option value="80s classic pop hits">80s Pop</option>
                <option value="90s grunge rock">90s Rock</option>
                <option value="2000s rnb hits">2000s R&B</option>
                <option value="jazz lounge background music">Jazz Lounge</option>
                <option value="classical piano focus music">Classical</option>
              </select>

              <select 
                onChange={(e) => { if(e.target.value) { handlePlayJukebox("Pod: " + e.target.value, "podcast " + e.target.value); e.target.value = ""; } }}
                className="bg-black border border-zinc-700 text-[8px] uppercase font-bold text-zinc-400 p-1 outline-none text-center rounded appearance-none hover:border-zinc-500 transition cursor-pointer"
              >
                <option value="">Podcasts ▾</option>
                <option value="perimenopause expert advice">Perimenopause</option>
                <option value="women empowerment over 40">Empowerment</option>
                <option value="holistic health for women">Holistic Health</option>
                <option value="mental health healing journey">Mental Health</option>
                <option value="fitness over 40 women">Fitness & Aging</option>
                <option value="hormone replacement therapy facts">HRT Science</option>
                <option value="navigating midlife crisis women">Midlife Journey</option>
                <option value="sleep hacks for insomnia">Sleep Secrets</option>
              </select>

              <select 
                onChange={(e) => { if(e.target.value) { handlePlayJukebox("Zen: " + e.target.value, "soundscape " + e.target.value); e.target.value = ""; } }}
                className="bg-black border border-zinc-700 text-[8px] uppercase font-bold text-zinc-400 p-1 outline-none text-center rounded appearance-none hover:border-zinc-500 transition cursor-pointer"
              >
                <option value="">Healing ▾</option>
                <option value="rain and thunderstorm sleep">Rainfall</option>
                <option value="ocean waves relaxing">Ocean Waves</option>
                <option value="forest nature sounds bird">Forest</option>
                <option value="tibetan singing bowls 432hz">Singing Bowls</option>
                <option value="brown noise focus sleep">Brown Noise</option>
                <option value="binaural beats relaxation">Binaural Beats</option>
                <option value="guided morning meditation">Guided Mornings</option>
                <option value="deep sleep hypnosis">Deep Sleep</option>
              </select>
            </div>
            
            {currentVideoId && (
              <div className="px-2 pb-2">
                <iframe 
                  width="100%" 
                  height="100" 
                  src={currentVideoId.startsWith("playlist:") ? `https://www.youtube.com/embed/videoseries?list=${currentVideoId.split(":")[1]}&autoplay=1` : `https://www.youtube.com/embed/${currentVideoId}?autoplay=1`} 
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                  className="rounded border border-zinc-700"
                ></iframe>
              </div>
            )}
          </div>
        </GradientCard>

        <GradientCard>
          <div className="flex flex-col h-full gap-3">
            <h3 className="font-black text-sm uppercase text-white drop-shadow-[0_0_5px_#FF007F]">24/7 Cravings</h3>
            <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest">Powered by Google Maps</p>
            <div className="flex gap-2">
              <a href="https://grubhub.com" target="_blank" rel="noreferrer" className="flex-1 bg-zinc-900 border border-zinc-700 hover:border-[#FF007F] hover:shadow-[0_0_10px_rgba(255,0,127,0.5)] rounded py-2 flex flex-col items-center justify-center gap-1 transition group">
                <Pizza className="w-5 h-5 text-[#FF007F] group-hover:scale-110 transition" />
                <span className="text-[9px] font-bold text-zinc-300">GrubHub</span>
              </a>
              <a href="https://ubereats.com" target="_blank" rel="noreferrer" className="flex-1 bg-zinc-900 border border-zinc-700 hover:border-[#39FF14] hover:shadow-[0_0_10px_rgba(57,255,20,0.5)] rounded py-2 flex flex-col items-center justify-center gap-1 transition group">
                <MapPin className="w-5 h-5 text-[#39FF14] group-hover:scale-110 transition" />
                <span className="text-[9px] font-bold text-zinc-300">UberEats</span>
              </a>
            </div>
            
            <div className="flex-grow flex flex-col justify-end pt-2 border-t border-zinc-800/50 mt-1">
              <div className="relative">
                 <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                 <input 
                   type="text" 
                   placeholder="Google Search Nearby..." 
                   onKeyDown={(e: any) => {
                     if (e.key === 'Enter' && e.target.value) {
                       window.open('https://www.google.com/search?q=' + encodeURIComponent(e.target.value + ' near me delivery'), '_blank');
                       e.target.value = '';
                     }
                   }}
                   className="w-full bg-zinc-900 border border-zinc-700 rounded-full py-2 pl-9 pr-4 text-[10px] uppercase font-bold tracking-wide focus:outline-none focus:border-[#FF007F] focus:shadow-[0_0_10px_rgba(255,0,127,0.3)] text-white transition-all placeholder:text-zinc-600" 
                 />
              </div>
            </div>
          </div>
        </GradientCard>
      </div>

      <div className="flex items-center gap-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest my-2 mt-4">
        <div className="flex-1 h-px bg-zinc-800"></div>
        <span>Home Feed</span>
        <div className="flex-1 h-px bg-zinc-800"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allPosts.map(post => (
          <Post key={post.id} post={post as any} />
        ))}
      </div>
    </div>
  );
}
