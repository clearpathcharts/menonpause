"use client";

import { useEffect, useState, type CSSProperties } from "react";
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";

export default function AuthPanel() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Login | MEN•ON•PAUSE";
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Fallback if Firebase takes too long or fails silently
    const timer = setTimeout(() => {
      setLoading(false);
    }, 5000);

    return () => {
      unsub();
      clearTimeout(timer);
    };
  }, []);

  async function handleGoogleSignIn() {
    try {
      setWorking(true);
      setError("");
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setError(err?.message || "Google sign-in failed.");
    } finally {
      setWorking(false);
    }
  }

  async function handleLogout() {
    try {
      setWorking(true);
      setError("");
      await signOut(auth);
    } catch (err: any) {
      setError(err?.message || "Logout failed.");
    } finally {
      setWorking(false);
    }
  }

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>Loading authentication...</div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <button 
          onClick={() => window.history.back()} 
          style={styles.backButton}
        >
          ← Back
        </button>
        <h1 style={styles.title}>MEN•ON•PAUSE</h1>
        <p style={styles.subtitle}>Private community access</p>

        {error ? <div style={styles.error}>{error}</div> : null}

        {!user ? (
          <>
            <p style={styles.text}>Sign in with Google to enter the app.</p>

            <button
              onClick={handleGoogleSignIn}
              disabled={working}
              style={styles.button}
            >
              {working ? "Signing in..." : "Sign in with Google"}
            </button>
          </>
        ) : (
          <>
            <div style={styles.userBox}>
              {user.photoURL ? (
                <img src={user.photoURL} alt="Profile" style={styles.avatar} referrerPolicy="no-referrer" />
              ) : null}

              <div>
                <div style={styles.userName}>
                  {user.displayName || "Signed-in user"}
                </div>
                <div style={styles.userEmail}>{user.email}</div>
              </div>
            </div>

            <div style={styles.success}>
              You are signed in and your Firebase Google auth is working.
            </div>

            <button
              onClick={() => window.location.href = '/'}
              style={styles.button}
            >
              Enter MEN•ON•PAUSE Dashboard
            </button>

            <button
              onClick={handleLogout}
              disabled={working}
              style={styles.logoutButton}
            >
              {working ? "Signing out..." : "Log out"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "radial-gradient(circle at top, #1a0033 0%, #090014 45%, #020005 100%)",
    padding: "24px",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "520px",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "20px",
    padding: "32px",
    boxShadow: "0 0 30px rgba(255, 0, 200, 0.18)",
    color: "#ffffff",
    backdropFilter: "blur(12px)",
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    top: '20px',
    left: '20px',
    background: 'none',
    border: 'none',
    color: '#9fe8ff',
    cursor: 'pointer',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
  },
  title: {
    margin: 0,
    fontSize: "42px",
    fontWeight: 800,
    textAlign: "center",
    color: "#ff4fd8",
  },
  subtitle: {
    marginTop: "10px",
    marginBottom: "24px",
    textAlign: "center",
    color: "#9fe8ff",
    fontSize: "16px",
    letterSpacing: "0.4px",
  },
  text: {
    textAlign: "center",
    marginBottom: "20px",
    color: "#e9e9e9",
  },
  button: {
    width: "100%",
    padding: "14px 18px",
    borderRadius: "14px",
    border: "none",
    fontSize: "16px",
    fontWeight: 700,
    cursor: "pointer",
    background: "linear-gradient(90deg, #00d5ff, #ff3fd2)",
    color: "#0b0b0b",
  },
  logoutButton: {
    width: "100%",
    padding: "14px 18px",
    borderRadius: "14px",
    border: "1px solid rgba(255,255,255,0.18)",
    fontSize: "16px",
    fontWeight: 700,
    cursor: "pointer",
    background: "rgba(255,255,255,0.08)",
    color: "#ffffff",
    marginTop: "18px",
  },
  userBox: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    background: "rgba(255,255,255,0.05)",
    borderRadius: "16px",
    padding: "16px",
    marginBottom: "18px",
  },
  avatar: {
    width: "56px",
    height: "56px",
    borderRadius: "999px",
    objectFit: "cover",
  },
  userName: {
    fontWeight: 700,
    fontSize: "18px",
    color: "#ffffff",
  },
  userEmail: {
    fontSize: "14px",
    color: "#b8c7d1",
    wordBreak: "break-word",
  },
  success: {
    padding: "14px",
    borderRadius: "14px",
    background: "rgba(0, 210, 120, 0.12)",
    border: "1px solid rgba(0, 210, 120, 0.25)",
    color: "#b8ffd8",
  },
  error: {
    marginBottom: "16px",
    padding: "12px",
    borderRadius: "12px",
    background: "rgba(255, 70, 70, 0.12)",
    border: "1px solid rgba(255, 70, 70, 0.25)",
    color: "#ffb2b2",
  },
};
