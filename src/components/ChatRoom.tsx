'use client';

import { useState, useEffect, useRef } from 'react';
import { User } from 'firebase/auth';
import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  addDoc, 
  serverTimestamp,
  doc,
  getDoc,
  getDocs
} from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import NeonCard from './NeonCard';
import { NeuroProfile } from './NeonCard';
import { Search, Send, MoreVertical } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  createdAt: any;
}

interface Circle {
  id: string;
  name: string;
  lastMessage?: string;
  lastMessageTime?: string;
}

interface ChatRoomProps {
  circleId: string;
  circleName: string;
  gradient: string;
  profile: NeuroProfile;
  user: User;
  profilePic: string | null;
}

export default function ChatRoom({ circleId: initialCircleId, circleName: initialCircleName, gradient, profile, user, profilePic }: ChatRoomProps) {
  const [activeCircleId, setActiveCircleId] = useState(initialCircleId);
  const [activeCircleName, setActiveCircleName] = useState(initialCircleName);
  const [messages, setMessages] = useState<Message[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Fetch all circles for the sidebar
  useEffect(() => {
    const fetchCircles = async () => {
      const q = query(collection(db, 'support_circles'));
      const querySnapshot = await getDocs(q);
      const circlesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name,
        lastMessage: 'Latest community update...',
        lastMessageTime: '11:01'
      })) as Circle[];
      setCircles(circlesData);
    };
    fetchCircles();
  }, []);

  useEffect(() => {
    if (!activeCircleId) return;

    const messagesRef = collection(db, 'support_circles', activeCircleId, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'), limit(50));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(msgs);
      setLoading(false);
      setTimeout(scrollToBottom, 100);
    }, (error) => {
      console.error("Error fetching messages:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [activeCircleId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const text = newMessage.trim();
    setNewMessage('');

    try {
      const messagesRef = collection(db, 'support_circles', activeCircleId, 'messages');
      await addDoc(messagesRef, {
        circleId: activeCircleId,
        authorId: user.uid,
        authorName: user.displayName || 'Anonymous Member',
        authorPhoto: profilePic || user.photoURL || '',
        text,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const filteredCircles = circles.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="chat-room-container flex h-full bg-[#0a0a0a] rounded-xl overflow-hidden border border-[#333]" style={{ minHeight: '600px' }}>
      {/* Sidebar */}
      <div className="w-1/3 border-right border-[#333] flex flex-col bg-[#111]">
        <div className="p-4 border-bottom border-[#333]">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Recent</h2>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#1a1a1a] border border-[#333] rounded-lg py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-fluorescent-green"
            />
          </div>
        </div>
        <div className="flex-grow overflow-y-auto">
          {filteredCircles.map((circle) => (
            <div 
              key={circle.id}
              onClick={() => {
                setActiveCircleId(circle.id);
                setActiveCircleName(circle.name);
              }}
              className={`p-4 flex items-center gap-3 cursor-pointer transition-colors hover:bg-[#1a1a1a] ${activeCircleId === circle.id ? 'bg-[#1a1a1a]' : ''}`}
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF00FF] to-[#00FFFF] flex-shrink-0 flex items-center justify-center text-white font-bold">
                {circle.name[0]}
              </div>
              <div className="flex-grow overflow-hidden">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-white truncate">{circle.name}</span>
                  <span className="text-[10px] text-gray-500">{circle.lastMessageTime}</span>
                </div>
                <p className="text-xs text-gray-500 truncate">{circle.lastMessage}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-grow flex flex-col bg-[#0a0a0a]">
        <div className="p-4 border-bottom border-[#333] flex justify-center items-center relative">
          <h2 className="text-2xl font-bold text-white">Messaging</h2>
          <div className="absolute right-4">
            <MoreVertical className="w-5 h-5 text-gray-500 cursor-pointer" />
          </div>
        </div>

        <div className="flex-grow overflow-y-auto p-6 flex flex-col gap-6">
          {loading ? (
            <div className="flex items-center justify-center h-full text-gray-500">Loading wisdom...</div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500 italic">No messages yet. Be the first to share.</div>
          ) : (
            <>
              {messages.map((msg) => {
                const isMe = msg.authorId === user.uid;
                return (
                  <div 
                    key={msg.id} 
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div className={`flex gap-3 max-w-[80%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                      {!isMe && (
                        <div 
                          className="w-10 h-10 rounded-full flex-shrink-0 mt-auto" 
                          style={{ 
                            backgroundColor: '#00FFFF',
                            backgroundImage: msg.authorPhoto ? `url(${msg.authorPhoto})` : 'none',
                            backgroundSize: 'cover'
                          }}
                        >
                          {!msg.authorPhoto && <span className="text-xs flex items-center justify-center h-full text-black font-bold">{msg.authorName[0]}</span>}
                        </div>
                      )}
                      <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <div className={`p-4 text-sm shadow-lg ${
                          isMe 
                            ? 'bg-[#007a99] text-white rounded-l-2xl rounded-tr-2xl' 
                            : 'bg-[#2a2a2a] text-white rounded-r-2xl rounded-tl-2xl'
                        }`}>
                          {msg.text}
                        </div>
                        <div className="text-[10px] text-gray-500 mt-2">
                          {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '11:01 AM'} | Today
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        <div className="p-4 border-top border-[#333]" style={{ background: '#0a0a0a' }}>
          <form onSubmit={handleSendMessage} className="relative flex flex-col bg-[#111] border border-[#333] rounded-xl p-3 focus-within:border-[#ff007f] transition-all">
            <textarea 
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="What's bothering you today? Share with the circle..." 
              className="w-full bg-transparent border-none p-2 text-white focus:outline-none placeholder-gray-600 resize-none min-height-[60px]"
              rows={2}
            />
            <div className="flex justify-between items-center mt-2 pt-2 border-t border-[#222]">
              <div className="flex gap-4">
                <button type="button" className="text-gray-500 hover:text-[#ff007f]"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><path d="M21 15l-5-5L5 21"></path></svg></button>
                <button type="button" className="text-gray-500 hover:text-[#ff007f]"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg></button>
              </div>
              <button 
                type="submit" 
                disabled={!newMessage.trim()}
                className="bg-gradient-to-r from-[#4f46e5] to-[#ff007f] text-white px-6 py-2 rounded-lg font-black text-sm uppercase tracking-wider transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              >
                Send to Circle
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
