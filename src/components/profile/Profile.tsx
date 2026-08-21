import React, { useState, useRef } from 'react';
import { Share2, Settings, MapPin, Phone, Instagram, Facebook, Twitter, Linkedin, X, ChevronLeft, ChevronRight, Camera, Edit2, Check, Upload, Link as LinkIcon, Shield } from 'lucide-react';
import { auth } from '../../lib/firebase';

const availableRoles = [
  "Personal Account",
  "Medical Professional",
  "Grandmother",
  "Granddaughter",
  "Verified",
  "Friend-only chat"
];

export function Profile() {
  const user = auth.currentUser;
  
  // States
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.displayName || "Jane Doe");
  const [bio, setBio] = useState("Grace, focus and peace. I am sharing a few moments from my day here. If we are already connected, you can chat directly with me. If not, you can still reach me through the private contact form below.");
  const [profilePic, setProfilePic] = useState(user?.photoURL || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80");
  const [coverPic, setCoverPic] = useState("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80"); // Abstract neon/dark bg
  const [selectedRoles, setSelectedRoles] = useState<string[]>(["Personal Account", "Verified"]);
  const [gallery, setGallery] = useState<string[]>([]);
  const [requestSent, setRequestSent] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // File Inputs
  const profileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setter(url);
    }
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newPhotos = Array.from(e.target.files).map(file => URL.createObjectURL(file));
      setGallery([...newPhotos, ...gallery]);
    }
  };

  const toggleRole = (role: string) => {
    if (selectedRoles.includes(role)) {
      setSelectedRoles(selectedRoles.filter(r => r !== role));
    } else {
      setSelectedRoles([...selectedRoles, role]);
    }
  };

  // Gallery Navigation
  const openGallery = (index: number) => {
    if (gallery.length === 0) return;
    setCurrentIndex((index + gallery.length) % gallery.length);
    setModalOpen(true);
  };
  const closeGallery = () => setModalOpen(false);
  const prevPhoto = () => setCurrentIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  const nextPhoto = () => setCurrentIndex((prev) => (prev + 1) % gallery.length);

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto pb-12 animate-in fade-in duration-500">
      
      {/* Edit Toggle */}
      <div className="flex justify-end box-border">
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-[#FF007F]/40 hover:border-[#FF007F] rounded-lg text-sm font-bold text-white transition shadow-[0_0_10px_rgba(255,0,127,0.2)]"
        >
          {isEditing ? <><Check className="w-4 h-4 text-[#39FF14]" /> Save Profile</> : <><Edit2 className="w-4 h-4 text-[#FF007F]" /> Edit Profile</>}
        </button>
      </div>

      {/* Main Profile Card */}
      <section className="bg-[#111] border border-[#FF007F]/20 rounded-[28px] shadow-[0_20px_60px_rgba(0,0,0,0.42),0_0_0_1px_rgba(255,0,127,0.15)] relative overflow-hidden">
        
        {/* Cover Photo area */}
        <div className="relative h-48 sm:h-64 w-full bg-zinc-900 group">
          <img src={coverPic} alt="Cover" className="w-full h-full object-cover opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#111]/90 pointer-events-none"></div>
          
          {isEditing && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => coverInputRef.current?.click()} className="flex items-center gap-2 bg-black/80 box-border border-2 border-[#FF007F] px-4 py-2 rounded-full text-white font-bold hover:bg-[#FF007F] hover:shadow-[0_0_15px_rgba(255,0,127,0.6)] transition">
                <Camera className="w-4 h-4" /> Change Cover
              </button>
              <input type="file" ref={coverInputRef} hidden accept="image/*" onChange={(e) => handleImageUpload(e, setCoverPic)} />
            </div>
          )}

          {/* Top Bar overlay */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-white/20 bg-black/40 backdrop-blur-md text-[11px] font-black tracking-widest uppercase text-white">
              <span className="w-2 h-2 rounded-full bg-[#FF007F] shadow-[0_0_10px_rgba(255,0,127,1)] animate-pulse" />
              Profile
            </div>
            
            <div className="flex items-center gap-2.5">
              <button onClick={() => alert("Copied profile link! " + window.location.href )} className="w-10 h-10 rounded-full border border-white/20 bg-black/40 backdrop-blur-md flex items-center justify-center text-white transition hover:scale-110 hover:border-[#FF007F] hover:shadow-[0_0_15px_rgba(255,0,127,0.5)]">
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="relative z-10 px-8 pb-8 sm:px-10 -mt-20 sm:-mt-24">
          
          {/* Profile Picture */}
          <div className="relative inline-block group">
            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full p-2 bg-[#111] shadow-[0_0_20px_rgba(0,0,0,0.8)] relative z-10">
              <div className="w-full h-full rounded-full overflow-hidden border-4 border-[#FF007F] shadow-[0_0_20px_rgba(255,0,127,0.3)]">
                <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
              </div>
            </div>
            
            {isEditing && (
              <div className="absolute inset-2 z-20 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border-4 border-transparent" onClick={() => profileInputRef.current?.click()}>
                <Camera className="w-6 h-6 text-white" />
                <input type="file" ref={profileInputRef} hidden accept="image/*" onChange={(e) => handleImageUpload(e, setProfilePic)} />
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-6">
            
            {/* Identity Info */}
            <div>
              {isEditing ? (
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3 text-white bg-transparent border-b-2 border-[#FF007F] outline-none"
                />
              ) : (
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3 text-white flex items-center gap-3">
                  {name}
                  {selectedRoles.includes("Verified") && <Shield className="w-6 h-6 text-[#39FF14] drop-shadow-[0_0_8px_#39FF14]" />}
                </h1>
              )}
              
              {/* Roles / Tags */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {isEditing ? (
                  availableRoles.map(role => (
                    <button 
                      key={role}
                      onClick={() => toggleRole(role)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition border ${selectedRoles.includes(role) ? 'bg-[#FF007F] border-[#FF007F] text-white shadow-[0_0_10px_rgba(255,0,127,0.4)]' : 'bg-transparent border-zinc-700 text-zinc-400 hover:border-white'}`}
                    >
                      {role === "Verified" ? "Verified Badge" : role}
                    </button>
                  ))
                ) : (
                  selectedRoles.map(role => (
                     role !== "Verified" && (
                      <span key={role} className="px-3 py-1 rounded-full text-xs font-bold bg-[#FF007F]/10 border border-[#FF007F]/40 text-[#FF007F]">
                        {role}
                      </span>
                     )
                  ))
                )}
              </div>
              
              {isEditing ? (
                <textarea 
                  value={bio} 
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={50000}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-4 text-zinc-300 outline-none focus:border-[#FF007F] min-h-[150px] resize-y"
                  placeholder="Write an expansive bio... (up to 50k characters limit)"
                />
              ) : (
                <div className="text-zinc-300 leading-relaxed max-w-2xl whitespace-pre-wrap">
                  {bio}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-3 w-full border-t border-zinc-800/50 pt-6">
              <button 
                onClick={() => setRequestSent(!requestSent)}
                className={`px-6 py-3 rounded-xl bg-zinc-900 border ${requestSent ? 'border-[#39FF14] text-[#39FF14]' : 'border-zinc-700 hover:border-[#FF007F] text-white'} font-bold transition hover:scale-105`}
              >
                {requestSent ? '✅ Friend Request Sent' : 'Add Friend'}
              </button>
            </div>
            
          </div>
        </div>
      </section>

      {/* Invite Girlfriends Block inside Profile */}
      <div className="bg-[#111] border border-[#ff007f]/40 rounded-2xl p-6 shadow-[0_0_15px_rgba(255,0,127,0.15)] relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-[#ff007f]/10 blur-[50px] rounded-full pointer-events-none"></div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[#ff007f] font-black uppercase tracking-wider flex items-center gap-2 text-lg">
            💌 Invite Girlfriends
          </h3>
        </div>
        <p className="text-sm text-zinc-400 mb-5 max-w-lg">Invite your closest girlfriends to join the platform. Share the link below to bring them into your private support circle.</p>
        <button onClick={() => {
          const inviteLink = window.location.origin + "?ref=invite_" + Math.random().toString(36).substring(2,8);
          navigator.clipboard.writeText(inviteLink).then(() => {
            const btn = document.getElementById("copyLinkBtn");
            if (btn) {
              const oldText = btn.innerHTML;
              btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!`;
              btn.classList.add("text-[#39FF14]", "border-[#39FF14]");
              setTimeout(() => {
                btn.innerHTML = oldText;
                btn.classList.remove("text-[#39FF14]", "border-[#39FF14]");
              }, 2000);
            }
          });
        }} id="copyLinkBtn" className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 rounded-xl text-sm font-bold text-white transition flex items-center justify-center gap-2 max-w-sm">
          <LinkIcon className="w-4 h-4" /> Copy Invite Link
        </button>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-[1fr_300px] gap-8 items-start">
        
        {/* Left Column - Gallery */}
        <div className="flex flex-col gap-6">
          <div className="bg-[#111] border border-zinc-800 rounded-3xl p-6 shadow-lg">
             <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-black text-white">Profile Gallery</h3>
                  <p className="text-sm text-zinc-400">Load as many photos as you want into your unlimited vault.</p>
                </div>
                {isEditing && (
                  <button onClick={() => galleryInputRef.current?.click()} className="px-4 py-2 bg-[#FF007F]/20 text-[#FF007F] border border-[#FF007F]/40 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-[#FF007F] hover:text-white transition">
                    <Upload className="w-4 h-4" /> Upload Photos
                  </button>
                )}
                <input type="file" ref={galleryInputRef} hidden multiple accept="image/*" onChange={handleGalleryUpload} />
             </div>

             {gallery.length > 0 ? (
               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                 {gallery.map((imgUrl, idx) => (
                   <div 
                     key={idx} 
                     onClick={() => openGallery(idx)}
                     className="aspect-square bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden cursor-pointer hover:border-[#FF007F] hover:shadow-[0_0_15px_rgba(255,0,127,0.3)] transition transform hover:scale-[1.02]"
                   >
                     <img src={imgUrl} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                   </div>
                 ))}
               </div>
             ) : (
               <div className="w-full py-12 border-2 border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mb-3">
                    <Camera className="w-8 h-8 text-zinc-600" />
                  </div>
                  <h4 className="text-zinc-300 font-bold mb-1">No photos yet</h4>
                  <p className="text-sm text-zinc-500 mb-4">{isEditing ? "Click upload to start building your gallery." : "Check back later for updates."}</p>
                  {isEditing && (
                    <button onClick={() => galleryInputRef.current?.click()} className="text-[#FF007F] font-bold text-sm hover:underline">
                      Upload now
                    </button>
                  )}
               </div>
             )}
          </div>
        </div>

        {/* Right Column - Contact/Info */}
        <div className="flex flex-col gap-6">
          <div className="bg-[#111] border border-zinc-800 rounded-3xl p-6">
            <h3 className="text-base font-black text-white mb-2">Private Contact</h3>
            <p className="text-xs text-zinc-400 mb-5">Direct messages go to priority inbox.</p>
            
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert("Message sent securely!"); setContactForm({name:'', email:'', message:''}) }}>
              <input 
                type="text" 
                placeholder="Your name" 
                required
                value={contactForm.name}
                onChange={e => setContactForm({...contactForm, name: e.target.value})}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#FF007F] transition" 
              />
              <input 
                type="email" 
                placeholder="Email or phone" 
                required
                value={contactForm.email}
                onChange={e => setContactForm({...contactForm, email: e.target.value})}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#FF007F] transition" 
              />
              <textarea 
                placeholder="Write your message here..." 
                required
                value={contactForm.message}
                onChange={e => setContactForm({...contactForm, message: e.target.value})}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#FF007F] transition min-h-[100px] resize-y" 
              />
              <button type="submit" className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-[#FF007F] text-white font-bold transition hover:shadow-[0_0_15px_rgba(255,0,127,0.4)]">
                Send securely
              </button>
            </form>
          </div>

          <div className="bg-[#111] border border-zinc-800 rounded-3xl p-6">
            <h3 className="text-base font-black text-white mb-4">Links & Details</h3>
            
            <div className="space-y-3 mb-5">
              <div className="flex items-center gap-3 p-3 bg-zinc-900 border border-zinc-800 rounded-xl">
                <Shield className="w-5 h-5 text-[#39FF14]" />
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Membership Status</div>
                  <div className="text-sm font-semibold text-white">90 Day Trial <span className="text-[#39FF14] drop-shadow-[0_0_5px_#39FF14]">• Active</span></div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-zinc-900 border border-zinc-800 rounded-xl">
                <MapPin className="w-5 h-5 text-[#FF007F]" />
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Location</div>
                  <div className="text-sm font-semibold text-white">Global Access</div>
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {[Instagram, Facebook, Twitter, Linkedin].map((Icon, i) => (
                <button key={i} onClick={() => alert("Social link clicked")} className="w-10 h-10 rounded-xl border border-zinc-700 hover:border-[#FF007F] bg-zinc-900 flex items-center justify-center text-zinc-400 hover:text-[#FF007F] hover:shadow-[0_0_10px_rgba(255,0,127,0.3)] transition">
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

      </section>

      {/* Lightbox / Gallery Modal */}
      {modalOpen && gallery.length > 0 && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-xl z-[1000] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200" onClick={(e) => { if (e.target === e.currentTarget) closeGallery(); }}>
          <button onClick={closeGallery} className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-[#FF007F] hover:border-[#FF007F] transition z-50 shadow-lg">
            <X className="w-6 h-6" />
          </button>

          <div className="relative w-full max-w-5xl h-[80vh] flex items-center justify-center">
             <img src={gallery[currentIndex]} alt="Gallery Full" className="max-w-full max-h-full object-contain drop-shadow-2xl rounded-lg" />
             
             {gallery.length > 1 && (
               <>
                 <button onClick={prevPhoto} className="absolute left-0 sm:left-4 top-1/2 -translate-y-1/2 w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center border border-white/20 hover:bg-[#FF007F] hover:border-[#FF007F] hover:shadow-[0_0_20px_rgba(255,0,127,0.6)] transition shadow-lg">
                   <ChevronLeft className="w-6 h-6 sm:w-8 sm:h-8" />
                 </button>
                 <button onClick={nextPhoto} className="absolute right-0 sm:right-4 top-1/2 -translate-y-1/2 w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center border border-white/20 hover:bg-[#FF007F] hover:border-[#FF007F] hover:shadow-[0_0_20px_rgba(255,0,127,0.6)] transition shadow-lg">
                   <ChevronRight className="w-6 h-6 sm:w-8 sm:h-8" />
                 </button>
               </>
             )}
          </div>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 backdrop-blur-md text-white text-sm font-bold tracking-widest rounded-full border border-white/10">
            {currentIndex + 1} / {gallery.length}
          </div>
        </div>
      )}

    </div>
  );
}
