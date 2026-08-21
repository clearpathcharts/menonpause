'use client';
import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import NeonCard, { NeuroProfile } from '@/components/NeonCard';
import { auth, db, storage } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, collection, query, orderBy, limit, onSnapshot, addDoc, getDocFromServer } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import ChatRoom from './ChatRoom';

const defaultProfile: NeuroProfile = {
  ui: {
    bgTop: '#1a1a1a',
    bgBottom: '#111111',
    text: '#ffffff',
    borderA: 'rgb(255, 2, 101)',
    borderB: 'rgb(255, 43, 0)',
    borderC: '#4b0082',
  },
  physics: {
    glow: 'Medium',
  },
};

type Event = {
  id: string;
  title: string;
  date: string;
  time: string;
  description: string;
  location: string;
  start: Date;
  end: Date;
};

const eventsList: Event[] = [
  {
    id: '1',
    title: 'Virtual Support Circle: Navigating Brain Fog',
    date: 'April 15, 2026',
    time: '7:00 PM EST',
    description: 'Join us for a virtual support circle where we discuss strategies for managing menopause-related brain fog. Share your experiences and learn from others in a safe, supportive environment.',
    location: 'Virtual (Zoom link provided upon registration)',
    start: new Date('2026-04-15T19:00:00-04:00'),
    end: new Date('2026-04-15T20:30:00-04:00'),
  },
  {
    id: '2',
    title: 'Expert Q&A: Hormone Replacement Therapy',
    date: 'April 22, 2026',
    time: '6:00 PM EST',
    description: 'Dr. Reynolds will be answering all your questions about HRT. Submit your questions in advance or ask them live during the session.',
    location: 'Virtual (Zoom link provided upon registration)',
    start: new Date('2026-04-22T18:00:00-04:00'),
    end: new Date('2026-04-22T19:00:00-04:00'),
  },
  {
    id: '3',
    title: 'Mother-Daughter Legacy Workshop',
    date: 'May 5, 2026',
    time: '2:00 PM EST',
    description: 'A special workshop for mothers and daughters to discuss the transition of womanhood, sharing wisdom and preparing for the changes ahead.',
    location: 'Virtual (Zoom link provided upon registration)',
    start: new Date('2026-05-05T14:00:00-04:00'),
    end: new Date('2026-05-05T16:00:00-04:00'),
  }
];

export default function Dashboard({ user }: { user: User }) {
  const [leftSide, setLeftSide] = useState(false);
  const [rightSide, setRightSide] = useState(false);
  const [profilePic, setProfilePic] = useState<string | null>(user.photoURL);
  const [bannerImg, setBannerImg] = useState<string | null>(null);
  const [activeSecondaryScreen, setActiveSecondaryScreen] = useState<string | null>('Community Feed');
  const [postText, setPostText] = useState('');
  const [posts, setPosts] = useState<any[]>([]);
  const [isPosting, setIsPosting] = useState(false);
  const [userName, setUserName] = useState(`${user.displayName || 'User'}'s Profile`);

  // Listen for posts
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. The client is offline.");
        }
      }
    }
    testConnection();

    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPosts(postsData);
    }, (error) => {
      console.error("Error fetching posts:", error);
    });
    return () => unsubscribe();
  }, []);

  const handleCreateCircle = async () => {
    // Placeholder for circle creation
    alert("Circle creation logic will be implemented here. For now, this is a prototype.");
    setActiveSecondaryScreen(null);
  };

  const handleLogEpisode = async () => {
    // Placeholder for episode logging
    alert("Night sweat episode logged! (Prototype)");
  };

  const handlePost = async () => {
    if (!postText.trim() || !user) return;
    setIsPosting(true);
    try {
      await addDoc(collection(db, 'posts'), {
        text: postText,
        authorId: user.uid,
        authorName: user.displayName || 'Anonymous',
        authorPhoto: profilePic || user.photoURL || '',
        createdAt: serverTimestamp()
      });
      setPostText('');
    } catch (error) {
      console.error("Error posting:", error);
      alert("Failed to share post. Please try again.");
    } finally {
      setIsPosting(false);
    }
  };
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (user) {
        setUserName(`${user.displayName || 'User'}'s Profile`);
        try {
          const userRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            const data = userDoc.data();
            if (data.photoURL) setProfilePic(data.photoURL);
            if (data.bannerURL) setBannerImg(data.bannerURL);
            if (data.displayName) setUserName(`${data.displayName}'s Profile`);
          } else {
            // Create user doc if it doesn't exist
            await setDoc(userRef, {
              id: user.uid,
              displayName: user.displayName || 'Anonymous',
              email: user.email,
              role: 'member',
              anonymousMode: false,
              ageRange: 'unknown',
              createdAt: serverTimestamp()
            });
          }
        } catch (err) {
          console.error("Error fetching user profile:", err);
        }
      }
    };
    fetchUserProfile();
  }, [user]);

  useEffect(() => {
    // Bootstrap default circles if they don't exist
    const bootstrapCircles = async () => {
      const circles = [
        { id: 'community-feed', name: 'Community Feed', visibility: 'public', description: 'Real-time updates and global chat for all members.' },
        { id: 'medical-opinions', name: 'Medical Opinions Q. & A', visibility: 'public', description: 'Expert-led discussions and member inquiries.' },
        { id: 'the-swamp', name: 'The Swamp (Raunchy)', visibility: 'public', description: 'Unfiltered, raw conversations about the reality of the transition.' },
        { id: 'legacy', name: 'LEGACY (WISDOM TO THOSE WHO NEED IT)', visibility: 'public', description: 'Passing down knowledge to the next generation.' }
      ];

      for (const circle of circles) {
        const circleRef = doc(db, 'support_circles', circle.id);
        const circleDoc = await getDoc(circleRef);
        if (!circleDoc.exists()) {
          await setDoc(circleRef, {
            ...circle,
            memberCount: 0,
            memberIds: [],
            createdAt: serverTimestamp()
          });
        }
      }
    };

    bootstrapCircles();
  }, []);

  const handleProfilePicChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!user) return;

      try {
        setUploadError(null);
        if (!storage) {
          console.error("Storage service is missing!");
          throw new Error("Storage service is not initialized.");
        }
        setUploading(true);
        console.log("Starting profile pic upload for user:", user.uid);
        // 1. Upload to Storage
        const storageRef = ref(storage, `users/${user.uid}/profilePic`);
        console.log("Storage ref created:", storageRef.fullPath);
        
        const uploadTask = uploadBytesResumable(storageRef, file);

        await new Promise((resolve, reject) => {
          uploadTask.on('state_changed', 
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              console.log('Upload is ' + progress + '% done');
            }, 
            (error) => {
              console.error("Upload task failed:", error);
              if (error.code === 'storage/retry-limit-exceeded') {
                setUploadError("Upload timed out. Please verify that Firebase Storage is enabled in your console and the bucket name is correct.");
              } else {
                setUploadError(`Upload failed: ${error.message}`);
              }
              reject(error);
            }, 
            async () => {
              console.log("Upload successful, getting download URL...");
              try {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                console.log("Download URL obtained:", downloadURL);

                // 2. Update Firestore
                const userRef = doc(db, 'users', user.uid);
                const userDoc = await getDoc(userRef);
                
                if (userDoc.exists()) {
                  await updateDoc(userRef, { photoURL: downloadURL });
                } else {
                  await setDoc(userRef, {
                    id: user.uid,
                    displayName: user.displayName || 'Anonymous',
                    email: user.email,
                    role: 'member',
                    anonymousMode: false,
                    ageRange: 'unknown',
                    createdAt: serverTimestamp(),
                    photoURL: downloadURL
                  });
                }

                setProfilePic(downloadURL);
                resolve(downloadURL);
              } catch (err) {
                console.error("Error finalizing profile pic upload:", err);
                reject(err);
              }
            }
          );
        });
      } catch (error) {
        console.error("Error in handleProfilePicChange:", error);
        setUploadError("Failed to upload profile picture. Please check your connection.");
      } finally {
        setUploading(false);
      }
    }
  };

  const handleBannerChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!user) return;

      try {
        setUploadError(null);
        if (!storage) {
          console.error("Storage service is missing!");
          throw new Error("Storage service is not initialized.");
        }
        setUploading(true);
        console.log("Starting banner upload for user:", user.uid);
        // 1. Upload to Storage
        const storageRef = ref(storage, `users/${user.uid}/bannerImg`);
        console.log("Storage ref created:", storageRef.fullPath);
        
        const uploadTask = uploadBytesResumable(storageRef, file);

        await new Promise((resolve, reject) => {
          uploadTask.on('state_changed', 
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              console.log('Banner upload is ' + progress + '% done');
            }, 
            (error) => {
              console.error("Banner upload task failed:", error);
              if (error.code === 'storage/retry-limit-exceeded') {
                setUploadError("Banner upload timed out. Please verify that Firebase Storage is enabled in your console.");
              } else {
                setUploadError(`Banner upload failed: ${error.message}`);
              }
              reject(error);
            }, 
            async () => {
              console.log("Banner upload successful, getting download URL...");
              try {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                console.log("Download URL obtained:", downloadURL);

                // 2. Update Firestore
                const userRef = doc(db, 'users', user.uid);
                const userDoc = await getDoc(userRef);

                if (userDoc.exists()) {
                  await updateDoc(userRef, { bannerURL: downloadURL });
                } else {
                  await setDoc(userRef, {
                    id: user.uid,
                    displayName: user.displayName || 'Anonymous',
                    email: user.email,
                    role: 'member',
                    anonymousMode: false,
                    ageRange: 'unknown',
                    createdAt: serverTimestamp(),
                    bannerURL: downloadURL
                  });
                }

                setBannerImg(downloadURL);
                resolve(downloadURL);
              } catch (err) {
                console.error("Error finalizing banner upload:", err);
                reject(err);
              }
            }
          );
        });
      } catch (error) {
        console.error("Error in handleBannerChange:", error);
        setUploadError("Failed to upload banner image. Please check your connection.");
      } finally {
        setUploading(false);
      }
    }
  };

  useEffect(() => {
    document.title = "Dashboard | MEN•ON•PAUSE";
  }, []);

  return (
    <div className={`container ${leftSide ? 'left-active' : ''} ${rightSide ? 'right-active' : ''}`}>
      <div className={`left-side ${leftSide ? 'active' : ''}`}>
        <div className="left-side-button" onClick={() => setLeftSide(!leftSide)}>
          <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          <svg stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </div>
        <div className="logo" style={{ 
          background: 'linear-gradient(90deg, #4f46e5, #ff007f)', 
          WebkitBackgroundClip: 'text', 
          WebkitTextFillColor: 'transparent',
          fontWeight: 900,
          fontSize: '22px',
          letterSpacing: '1px'
        }}>MEN•ON•PAUSE</div>
        
        <div className="side-wrapper">
          <div className="side-title" style={{ fontWeight: 800 }}>COMMUNITY</div>
          <div className="side-menu">
            <button 
              onClick={() => setActiveSecondaryScreen('Community Feed')}
              className="btn-no-box"
              style={{ display: 'flex', alignItems: 'center', color: activeSecondaryScreen === 'Community Feed' ? '#FF00FF' : '#9ca3af', gap: '16px', fontSize: '15px', marginBottom: '16px', fontWeight: 700 }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" style={{ width: '20px' }}>
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <path d="M9 22V12h6v10" />
              </svg>
              Home Feed
            </button>
            <button 
              onClick={() => setActiveSecondaryScreen('Events')}
              className="btn-no-box"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                marginBottom: '16px', 
                gap: '16px', 
                fontSize: '15px',
                fontWeight: 800,
                color: activeSecondaryScreen === 'Events' ? '#fff' : '#9ca3af'
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="url(#swamp-grad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <span style={{ 
                background: 'linear-gradient(90deg, #4f46e5, #ff007f)', 
                WebkitBackgroundClip: 'text', 
                WebkitTextFillColor: 'transparent',
                fontSize: '16px'
              }}>
                Events
              </span>
            </button>
            <button 
              onClick={() => setActiveSecondaryScreen('The Swamp')}
              className="btn-no-box"
              style={{ display: 'flex', alignItems: 'center', marginBottom: '16px', gap: '16px', fontSize: '15px', fontWeight: 800, color: activeSecondaryScreen === 'The Swamp' ? '#fff' : '#9ca3af' }}
            >
              <svg stroke="url(#swamp-grad)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" style={{ width: '20px' }}>
                <defs>
                  <linearGradient id="swamp-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="100%" stopColor="#ff007f" />
                  </linearGradient>
                </defs>
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
              </svg>
              <span style={{ 
                background: 'linear-gradient(90deg, #4f46e5, #ff007f)', 
                WebkitBackgroundClip: 'text', 
                WebkitTextFillColor: 'transparent',
                fontSize: '16px'
              }}>
                The Swamp (Raunchy)
              </span>
            </button>
            <button 
              onClick={() => setActiveSecondaryScreen('Medical Opinions')}
              className="btn-no-box"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                marginBottom: '16px', 
                gap: '16px', 
                fontSize: '15px',
                fontWeight: 800,
                color: activeSecondaryScreen === 'Medical Opinions' ? '#fff' : '#9ca3af'
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="url(#swamp-grad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" style={{ width: '20px', flexShrink: 0 }}>
                <path d="M12 2v20m10-10H2" />
              </svg>
              <span style={{ 
                background: 'linear-gradient(90deg, #4f46e5, #ff007f)', 
                WebkitBackgroundClip: 'text', 
                WebkitTextFillColor: 'transparent',
                fontSize: '16px'
              }}>
                Medical Opinions Q. & A
              </span>
            </button>
            <button 
              onClick={() => setActiveSecondaryScreen('Legacy')}
              className="btn-no-box"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '16px', 
                fontSize: '15px',
                fontWeight: 800,
                color: activeSecondaryScreen === 'Legacy' ? '#fff' : '#9ca3af'
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="url(#swamp-grad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ width: '20px', flexShrink: 0 }}>
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span style={{ 
                background: 'linear-gradient(90deg, #4f46e5, #ff007f)', 
                WebkitBackgroundClip: 'text', 
                WebkitTextFillColor: 'transparent',
                fontSize: '16px'
              }}>
                Legacy (Daughters)
              </span>
            </button>
          </div>
        </div>

        <div className="side-wrapper">
          <div className="side-title" style={{ 
            background: 'linear-gradient(90deg, #ff007f, #ff5500)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent',
            fontWeight: 900,
            fontSize: '14px'
          }}>SYMPTOM</div>
          <div className="side-menu">
            <button 
              onClick={() => setActiveSecondaryScreen('Night Sweats Log')}
              className="btn-no-box"
              style={{ display: 'flex', alignItems: 'center', marginBottom: '16px', gap: '16px', fontSize: '15px', color: '#ff007f', fontWeight: 800, textShadow: '0 0 8px rgba(255, 0, 127, 0.3)' }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{width: '20px'}}>
                <path d="M12 2v10l4.5 4.5" />
              </svg>
              Night Sweats Log
            </button>
            <button 
              onClick={() => setActiveSecondaryScreen('Rage Meter')}
              className="btn-no-box"
              style={{ display: 'flex', alignItems: 'center', marginBottom: '16px', gap: '16px', fontSize: '15px', color: '#ff007f', fontWeight: 800, textShadow: '0 0 8px rgba(255, 0, 127, 0.3)' }}
            >
              <svg viewBox="0 0 24 24" width="20" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
                 <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                 <line x1="12" y1="9" x2="12" y2="13" />
                 <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              Rage Meter
            </button>
            <button 
              onClick={() => setActiveSecondaryScreen('Brain Fog Journal')}
              className="btn-no-box"
              style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '15px', color: '#ff007f', fontWeight: 800, textShadow: '0 0 8px rgba(255, 0, 127, 0.3)' }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{width: '20px'}}>
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Brain Fog Journal
            </button>
          </div>
        </div>
      </div>

      <div className="main">
        <div className="search-bar">
          <input type="text" placeholder="Search the community..." />
          <button className="right-side-button" onClick={() => setRightSide(!rightSide)}>
             <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
          </button>
        </div>
        <div className="main-container">
          <div className="profile">
            <div className="profile-avatar">
              <div className="profile-img-container" style={{ position: 'relative' }}>
                <div 
                  className="profile-img" 
                  style={{ 
                    backgroundColor: '#ff007f', 
                    borderRadius: '50%',
                    backgroundImage: profilePic ? `url(${profilePic})` : 'none',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}
                >
                  {uploading && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)', borderRadius: '50%' }}>
                      <div className="animate-spin" style={{ width: '20px', height: '20px', border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%' }}></div>
                    </div>
                  )}
                </div>
                <label className="edit-btn" style={{ position: 'absolute', bottom: 0, right: 0, backgroundColor: '#ff007f', borderRadius: '50%', padding: '5px', cursor: 'pointer', border: '2px solid #000' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                  <input type="file" hidden onChange={handleProfilePicChange} accept="image/*" disabled={uploading} />
                </label>
              </div>
              <div className="profile-name">{userName}</div>
            </div>
            {uploadError && (
              <div style={{ backgroundColor: 'rgba(255, 0, 0, 0.2)', color: '#ff4444', padding: '10px', borderRadius: '4px', marginBottom: '10px', fontSize: '12px', border: '1px solid #ff4444' }}>
                {uploadError}
              </div>
            )}
            <div 
              className="profile-cover" 
              style={{ 
                backgroundColor: '#222',
                backgroundImage: bannerImg ? `url(${bannerImg})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative'
              }}
            >
              <label className="edit-btn" style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: '4px', padding: '8px 12px', cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
                {uploading ? "Uploading..." : "Change Banner"}
                <input type="file" hidden onChange={handleBannerChange} accept="image/*" disabled={uploading} />
              </label>
            </div>
            <div className="profile-menu">
              <button 
                onClick={() => setActiveSecondaryScreen('Community Feed')}
                className={`profile-menu-link ${activeSecondaryScreen === 'Community Feed' ? 'active' : ''}`}
              >
                Home Feed
              </button>
              <button 
                onClick={() => setActiveSecondaryScreen('Create Group')}
                className={`profile-menu-link ${activeSecondaryScreen === 'Create Group' ? 'active' : ''}`}
                style={{ marginLeft: 'auto', color: '#ff007f' }}
              >
                + CREATE GROUP
              </button>
            </div>
          </div>
          <div className="timeline">
            <div className="timeline-left">
              <NeonCard profile={defaultProfile} variant="primary" className="intro">
                <div className="intro-title" style={{ color: '#ff007f', fontSize: '16px' }}>
                  Introduction
                </div>
                <div className="info" style={{ opacity: 0.9 }}>
                  <div className="info-item">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 503.889 503.889" fill="currentColor" style={{width: '14px', height: '14px'}}>
                      <path d="M453.727 114.266H345.151V70.515c0-20.832-16.948-37.779-37.78-37.779H196.517c-20.832 0-37.78 16.947-37.78 37.779v43.751H50.162C22.502 114.266 0 136.769 0 164.428v256.563c0 27.659 22.502 50.161 50.162 50.161h403.565c27.659 0 50.162-22.502 50.162-50.161V164.428c0-27.659-22.503-50.162-50.162-50.162zm-262.99-43.751a5.786 5.786 0 015.78-5.779h110.854a5.786 5.786 0 015.78 5.779v43.751H190.737zM32 164.428c0-10.015 8.147-18.162 18.162-18.162h403.565c10.014 0 18.162 8.147 18.162 18.162v23.681c0 22.212-14.894 42.061-36.22 48.27l-167.345 48.723a58.482 58.482 0 01-32.76 0L68.22 236.378C46.894 230.169 32 210.321 32 188.109zm421.727 274.725H50.162c-10.014 0-18.162-8.147-18.162-18.161V253.258c8.063 6.232 17.254 10.927 27.274 13.845 184.859 53.822 175.358 52.341 192.67 52.341 17.541 0 7.595 1.544 192.67-52.341 10.021-2.918 19.212-7.613 27.274-13.845v167.733c.001 10.014-8.147 18.162-18.161 18.162z" /></svg>
                    Welcome to <a href="javascript:void(0)" style={{ color: '#ff007f' }}>MEN•ON•PAUSE</a>
                  </div>
                  <div className="info-item">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" style={{width: '14px', height: '14px'}}>
                      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                      <path d="M9 22V12h6v10" />
                    </svg>
                    Private Support <a href="javascript:void(0)" style={{ color: '#ff007f' }}>Circle</a>
                  </div>
                </div>
              </NeonCard>

              <div className="event box" style={{ marginTop: '20px', padding: '16px', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px' }}>
                <div className="event-wrapper" style={{ position: 'relative' }}>
                  <div style={{ width: '100%', height: '120px', backgroundColor: '#111', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#444', fontSize: '12px', border: '1px solid #222' }}>EVENT IMAGE</div>
                  <div className="event-date" style={{ position: 'absolute', left: '12px', top: '12px' }}>
                    <div className="event-month" style={{ backgroundColor: '#ff007f', padding: '4px 12px', fontSize: '10px', fontWeight: '700', color: '#fff', textAlign: 'center', borderRadius: '4px 4px 0 0' }}>APR</div>
                    <div className="event-day" style={{ width: '100%', backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: '16px', fontWeight: '700', padding: '4px 0', textAlign: 'center', borderRadius: '0 0 4px 4px' }}>15</div>
                  </div>
                  <div className="event-title" style={{ color: '#fff', marginTop: '12px', fontWeight: '600', fontSize: '14px' }}>Spring Renewal Gathering</div>
                  <div className="event-subtitle" style={{ color: '#5c5e6e', fontSize: '11px', marginTop: '4px' }}>15th Apr, 2026 • 10:00AM</div>
                </div>
              </div>

              <div className="pages box" style={{ marginTop: '20px', padding: '20px', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px' }}>
                <div className="side-title">Your Circles</div>
                <div className="user" style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                  <div className="user-img" style={{ width: '32px', height: '32px', backgroundColor: '#FF00FF', borderRadius: '50%', marginRight: '12px' }}></div>
                  <div className="username" style={{ fontSize: '13px' }}>The Swamp</div>
                </div>
                <div className="user" style={{ display: 'flex', alignItems: 'center', marginBottom: '12px', width: '100%', overflow: 'hidden' }}>
                  <div className="user-img" style={{ width: '32px', height: '32px', backgroundColor: '#00FFFF', borderRadius: '50%', marginRight: '12px', flexShrink: 0 }}></div>
                  <div className="username" style={{ fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>LEGACY (WISDOM)</div>
                </div>
                <div className="user" style={{ display: 'flex', alignItems: 'center' }}>
                  <div className="user-img" style={{ width: '32px', height: '32px', backgroundColor: '#FF5500', borderRadius: '50%', marginRight: '12px' }}></div>
                  <div className="username" style={{ fontSize: '13px' }}>Medical Opinions</div>
                </div>
              </div>
            </div>

            <div className="timeline-right">
              <NeonCard profile={defaultProfile} variant="secondary" className="album video-card" style={{ marginTop: '0' }}>
                <div className="status-main" style={{ border: 'none', paddingBottom: '12px' }}>
                  <div className="status-img" style={{ backgroundColor: '#ff007f', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '10px', width: '40px', height: '40px' }}>VID</div>
                  <div className="album-detail">
                    <div className="album-title" style={{ fontSize: '15px' }}><strong>Symptom Recognition</strong></div>
                    <div className="album-date" style={{ fontSize: '12px' }}>Community Video Hub</div>
                  </div>
                </div>
                <div className="album-content" style={{ padding: '0 0 12px' }}>
                  <p style={{ marginBottom: '16px', fontSize: '14px', opacity: 0.8 }}>Upload your symptom journey videos. Seeing it helps others know they aren&apos;t alone.</p>
                  <button 
                    className="video-upload-btn" 
                    style={{ fontSize: '13px', padding: '8px 16px' }}
                    onClick={() => alert("Video upload coming soon! (Prototype)")}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><path d="M23 7l-7 5 7 5V7z"></path><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
                    Upload Video
                  </button>
                </div>
              </NeonCard>

              <NeonCard profile={defaultProfile} variant="secondary" className="status" style={{ marginTop: '20px', border: '1px solid rgba(255, 0, 127, 0.3)', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
                <div className="status-menu" style={{ padding: '0 0 16px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '20px' }}>
                  <button className="status-menu-item active" style={{ fontSize: '14px', background: 'none', border: 'none', color: '#ff007f', cursor: 'pointer', fontWeight: 800 }}>Create Post</button>
                  <button className="status-menu-item" style={{ fontSize: '14px', background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontWeight: 600 }} onClick={() => alert("Photo upload coming soon!")}>Photo/Video</button>
                </div>
                <div className="status-main" style={{ border: 'none', padding: '16px 0', display: 'flex', gap: '12px' }}>
                  <div className="status-img" style={{ 
                    backgroundColor: '#ff007f', 
                    width: '40px', 
                    height: '40px', 
                    borderRadius: '50%',
                    flexShrink: 0,
                    backgroundImage: profilePic ? `url(${profilePic})` : 'none',
                    backgroundSize: 'cover'
                  }}></div>
                  <textarea 
                    className="status-textarea" 
                    placeholder="Is anyone else sweating through their sheets today? Let it out..." 
                    style={{ fontSize: '16px', background: 'transparent', border: 'none', color: '#fff', width: '100%', outline: 'none', resize: 'none', minHeight: '60px' }}
                    value={postText}
                    onChange={(e) => setPostText(e.target.value)}
                  ></textarea>
                </div>
                <div className="status-actions" style={{ padding: '12px 0 0', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end' }}>
                  <button 
                    className="status-share" 
                    style={{ 
                      fontSize: '14px', 
                      padding: '8px 30px', 
                      opacity: (isPosting || !postText.trim()) ? 0.5 : 1,
                      background: 'linear-gradient(90deg, #4f46e5, #ff007f)',
                      borderRadius: '8px',
                      color: '#fff',
                      fontWeight: 900,
                      cursor: (isPosting || !postText.trim()) ? 'not-allowed' : 'pointer',
                      boxShadow: '0 4px 10px rgba(255, 0, 127, 0.3)'
                    }}
                    onClick={handlePost}
                    disabled={isPosting || !postText.trim()}
                  >
                    {isPosting ? 'POSTING...' : 'SHARE POST'}
                  </button>
                </div>
              </NeonCard>
              
              {posts.map((post) => (
                <NeonCard key={post.id} profile={defaultProfile} variant="passive" className="album" style={{ marginTop: '20px' }}>
                  <div className="status-main" style={{ border: 'none', paddingBottom: '12px' }}>
                    <div 
                      className="status-img" 
                      style={{ 
                        backgroundColor: '#222', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        color: '#444', 
                        fontSize: '10px', 
                        width: '40px', 
                        height: '40px',
                        backgroundImage: post.authorPhoto ? `url(${post.authorPhoto})` : 'none',
                        backgroundSize: 'cover',
                        borderRadius: '50%'
                      }}
                    >
                      {!post.authorPhoto && 'PIC'}
                    </div>
                    <div className="album-detail">
                      <div className="album-title" style={{ fontSize: '14px' }}><strong>{post.authorName}</strong></div>
                      <div className="album-date" style={{ fontSize: '11px' }}>
                        {post.createdAt?.toDate ? post.createdAt.toDate().toLocaleString() : 'Just now'}
                      </div>
                    </div>
                  </div>
                  <div className="album-content" style={{ padding: '0', fontSize: '14px', lineHeight: '1.6', opacity: 0.9 }}>
                    {post.text}
                  </div>
                </NeonCard>
              ))}

              {posts.length === 0 && (
                <>
                  <NeonCard profile={defaultProfile} variant="passive" className="album" style={{ marginTop: '20px' }}>
                    <div className="status-main" style={{ border: 'none', paddingBottom: '12px' }}>
                      <div className="status-img" style={{ backgroundColor: '#222', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#444', fontSize: '10px', width: '40px', height: '40px' }}>PIC</div>
                      <div className="album-detail">
                        <div className="album-title" style={{ fontSize: '14px' }}><strong>Sarah J.</strong> posted in <span style={{ color: '#ff007f' }}>The Swamp</span></div>
                      <div className="album-date" style={{ fontSize: '11px' }}>2 hours ago</div>
                    </div>
                  </div>
                  <div className="album-content" style={{ padding: '0', fontSize: '14px', lineHeight: '1.6', opacity: 0.9 }}>
                    Okay ladies, no filter. Did anyone else wake up in a puddle of sweat that smelled faintly of old onions? Because I just did. My husband thought the dog peed the bed. Welcome to the swamp life.
                  </div>
                </NeonCard>

                <NeonCard profile={defaultProfile} variant="passive" className="album" style={{ marginTop: '20px' }}>
                  <div className="status-main" style={{ border: 'none', paddingBottom: '12px' }}>
                    <div className="status-img" style={{ backgroundColor: '#222', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#444', fontSize: '10px', width: '40px', height: '40px' }}>PIC</div>
                    <div className="album-detail">
                      <div className="album-title" style={{ fontSize: '14px' }}><strong>Dr. Elena</strong> shared a <span style={{ color: '#ff007f' }}>Medical Opinion</span></div>
                      <div className="album-date" style={{ fontSize: '11px' }}>5 hours ago</div>
                    </div>
                  </div>
                  <div className="album-content" style={{ padding: '0', fontSize: '14px', lineHeight: '1.6', opacity: 0.9 }}>
                    Understanding the &quot;Brain Fog&quot;: It&apos;s not just you. Fluctuating estrogen levels directly impact neurotransmitters in the brain. Magnesium glycinate and consistent sleep hygiene can help mitigate these symptoms.
                  </div>
                </NeonCard>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={`right-side ${rightSide ? 'active' : ''}`}>
        <div className="account">
          <span className="account-user">{user.displayName || 'User'}
            <div 
              className="account-profile" 
              style={{ 
                backgroundColor: '#ff007f', 
                borderRadius: '50%',
                backgroundImage: profilePic ? `url(${profilePic})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            ></div>
            <span>▼</span>
          </span>
        </div>
        <div className="side-wrapper pricing-box" style={{ opacity: 0.85 }}>
          <div className="side-title">MEMBERSHIP & PERKS</div>
          <div className="pricing-content">
            <h3 className="price-title" style={{ fontSize: '18px', fontWeight: '700' }}>First 6 Months FREE</h3>
            <p className="price-sub" style={{ fontSize: '13px', marginTop: '4px' }}>Then just <strong>$2.99/month</strong>.</p>
            
            <div className="referral-box" style={{ marginTop: '20px', padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h4 className="referral-title" style={{ fontSize: '14px', color: '#fff' }}>The Sisterhood Perk</h4>
              <p className="referral-desc" style={{ fontSize: '12px', marginTop: '8px', lineHeight: '1.4', opacity: 0.7 }}>Bring 3 girlfriends and your account is <strong>COMPLETELY FREE</strong>.</p>
              <button 
                className="status-share referral-btn" 
                style={{ width: '100%', marginTop: '16px', fontSize: '12px', padding: '8px' }}
                onClick={() => alert("Referral link copied to clipboard! (Prototype)")}
              >
                Invite 3 Girlfriends
              </button>
            </div>
          </div>
        </div>
        <div className="side-wrapper stories" style={{ width: '100%', overflow: 'hidden', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="side-title">PERI LEGACY (DAUGHTERS)</div>
          <div className="user" style={{ display: 'flex', alignItems: 'center' }}>
            <div className="user-img" style={{ backgroundColor: '#00ffff', borderRadius: '50%', width: '32px', height: '32px' }}></div>
            <div className="username" style={{ fontSize: '13px', marginLeft: '12px' }}>Emma (Daughter)
              <div className="album-date" style={{ fontSize: '10px' }}>Tracking Cycle...</div>
            </div>
          </div>
        </div>
      </div>
      <div className={`overlay ${rightSide || leftSide ? 'active' : ''}`} onClick={() => { setRightSide(false); setLeftSide(false);}}></div>

      {activeSecondaryScreen && activeSecondaryScreen !== 'Community Feed' && (
        <div className="secondary-screen-overlay">
          <div className="secondary-screen-header">
            <h2 className="text-fluorescent-green" style={{ margin: 0 }}>{activeSecondaryScreen}</h2>
            <button className="secondary-screen-close" onClick={() => setActiveSecondaryScreen('Community Feed')}>CLOSE SCREEN [X]</button>
          </div>
          <div className="secondary-screen-content">
            {activeSecondaryScreen === 'Events' && (
              <div className="h-full p-4">
                <h3 className="text-2xl font-bold mb-6 text-[#ff007f]">Upcoming Community Events</h3>
                <div className="grid gap-6">
                  {eventsList.map((event) => (
                    <NeonCard key={event.id} profile={defaultProfile} variant="secondary" className="box">
                      <h4 className="text-xl font-bold text-[#00FFFF] mb-2">{event.title}</h4>
                      <p className="text-sm text-gray-400 mb-2">📅 {event.date} at {event.time}</p>
                      <p className="text-sm text-gray-400 mb-4">📍 {event.location}</p>
                      <p className="opacity-80 mb-6">{event.description}</p>
                      <div className="flex gap-4">
                        <button 
                            onClick={() => window.open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${event.start.toISOString().replace(/-|:|\.\d\d\d/g, '')}/${event.end.toISOString().replace(/-|:|\.\d\d\d/g, '')}&details=${encodeURIComponent(event.description)}&location=${encodeURIComponent(event.location)}`, '_blank')}
                            className="status-share text-sm"
                        >
                            Add to Calendar
                        </button>
                      </div>
                    </NeonCard>
                  ))}
                </div>
              </div>
            )}
            {activeSecondaryScreen === 'Create Group' && (
              <NeonCard profile={defaultProfile} variant="primary" style={{ padding: '40px', maxWidth: '600px', margin: '0 auto' }}>
                <h3 style={{ color: '#ff007f', marginBottom: '10px' }}>Initialize New Community Circle</h3>
                <p style={{ opacity: 0.7, marginBottom: '20px' }}>Define the purpose and boundaries of your new group.</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <input type="text" placeholder="Group Name" style={{ background: '#111', border: '1px solid #333', padding: '12px', color: '#fff', borderRadius: '4px' }} />
                  <textarea placeholder="Description" style={{ background: '#111', border: '1px solid #333', padding: '12px', color: '#fff', height: '100px', borderRadius: '4px' }}></textarea>
                  <button 
                    className="status-share" 
                    style={{ width: 'fit-content' }}
                    onClick={handleCreateCircle}
                  >
                    Create Circle
                  </button>
                </div>
              </NeonCard>
            )}
            {activeSecondaryScreen === 'Medical Opinions' && (
              <div className="h-full">
                <ChatRoom 
                  circleId="medical-opinions" 
                  circleName="Medical Opinions Q. & A" 
                  gradient="linear-gradient(to right, #FF00FF, #FF5500)"
                  profile={defaultProfile}
                  user={user}
                  profilePic={profilePic}
                />
              </div>
            )}
            {activeSecondaryScreen === 'The Swamp' && (
              <div className="h-full">
                <ChatRoom 
                  circleId="the-swamp" 
                  circleName="The Swamp (Raunchy)" 
                  gradient="linear-gradient(to right, #FF00FF, #00FFFF)"
                  profile={defaultProfile}
                  user={user}
                  profilePic={profilePic}
                />
              </div>
            )}
            {activeSecondaryScreen === 'Legacy' && (
              <div className="h-full">
                <ChatRoom 
                  circleId="legacy" 
                  circleName="LEGACY (WISDOM TO THOSE WHO NEED IT)" 
                  gradient="linear-gradient(to right, #FF00FF, #00FFFF)"
                  profile={defaultProfile}
                  user={user}
                  profilePic={profilePic}
                />
              </div>
            )}
            {activeSecondaryScreen === 'Night Sweats Log' && (
              <div style={{ color: '#fff' }}>
                <h3 style={{ color: 'rgb(255, 60, 0)' }}>Night Sweats Log</h3>
                <p>Track frequency and intensity of nocturnal symptoms.</p>
                <NeonCard profile={defaultProfile} variant="primary" style={{ padding: '20px', marginTop: '20px' }}>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="status-share" onClick={handleLogEpisode}>Log Episode</button>
                    <button className="status-share" style={{ background: '#333' }} onClick={() => alert("Viewing history... (Prototype)")}>View History</button>
                  </div>
                </NeonCard>
              </div>
            )}
            {activeSecondaryScreen === 'Rage Meter' && (
              <div style={{ color: '#fff' }}>
                <h3 style={{ color: 'rgb(255, 60, 0)' }}>Rage Meter</h3>
                <p>Monitor emotional volatility and triggers.</p>
                <NeonCard profile={defaultProfile} className="box" style={{ padding: '20px', marginTop: '20px' }}>
                  <div style={{ height: '20px', width: '100%', background: 'linear-gradient(to right, green, yellow, red)', borderRadius: '10px' }}></div>
                  <p style={{ marginTop: '10px' }}>Current Level: Elevated</p>
                </NeonCard>
              </div>
            )}
            {activeSecondaryScreen === 'Brain Fog Journal' && (
              <div style={{ color: '#fff' }}>
                <h3 style={{ color: 'rgb(255, 60, 0)' }}>Brain Fog Journal</h3>
                <p>Document cognitive challenges and clarity patterns.</p>
                <NeonCard profile={defaultProfile} className="box" style={{ padding: '20px', marginTop: '20px' }}>
                  <textarea placeholder="Describe your cognitive state today..." style={{ width: '100%', background: '#111', border: '1px solid #333', padding: '12px', color: '#fff', height: '150px' }}></textarea>
                </NeonCard>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
