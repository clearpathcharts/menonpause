'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import AuthPanel from './components/AuthPanel';
import Dashboard from '@/components/Dashboard';

export default function Page() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("Initializing MEN•ON•PAUSE auth listener...");
    if (!auth) {
      console.warn("Auth service not available, showing login panel.");
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      console.log("Auth state changed:", currentUser ? "User Logged In" : "No User");
      setUser(currentUser);
      setLoading(false);
    }, (err) => {
      console.error("Auth listener error:", err);
      setLoading(false);
    });

    // Fallback if Firebase takes too long or fails silently
    const timer = setTimeout(() => {
      console.log("Auth fallback timer reached.");
      setLoading(false);
    }, 3000); // Reduced to 3 seconds for faster feedback

    return () => {
      unsub();
      clearTimeout(timer);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#020005] text-white">
        <div className="animate-pulse">Loading MEN-ON-PAUSE...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthPanel />;
  }

  return <Dashboard user={user} />;
}
