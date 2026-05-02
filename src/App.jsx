import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile/Profile";
import Quiz from "./pages/Quiz/Quiz";
import Dashboard from "./pages/Dashboard/Dashboard";
import Chat from "./pages/Chat/Chat";


function ProtectedRoute({ user, children }) {
  if (!user) return <Navigate to="/auth" replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return unsub;
  }, []);

  if (user === undefined) {
    return (
      <div style={{
        minHeight: "100vh", background: "#030608",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 28 }}>
          <span style={{ color: "#00f5a0" }}>Path</span>
          <span style={{ color: "#fff" }}>AI</span>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Landing — sab dekh sakte hain */}
        <Route path="/" element={<Landing user={user} />} />
<Route path="/quiz" element={
  user ? <Quiz /> : <Navigate to="/auth" replace />
} />
<Route path="/dashboard" element={
  user ? <Dashboard /> : <Navigate to="/auth" replace />
} />
        {/* Auth — sirf logged out users */}
        <Route path="/auth" element={
          user ? <Navigate to="/dashboard" replace /> : <Auth />
        } />

        {/* Dashboard — sirf logged in users (baad mein banayenge) */}
        <Route path="/dashboard" element={
          user
            ? <div style={{ minHeight:"100vh", background:"#030608", display:"flex", alignItems:"center", justifyContent:"center", color:"#00f5a0", fontFamily:"sans-serif", fontSize:24 }}>
                ✅ Dashboard coming soon! Welcome, {user.displayName || user.email}
              </div>
            : <Navigate to="/auth" replace />
        } />
        <Route path="/chat" element={
  user ? <Chat /> : <Navigate to="/auth" replace />
} />
<Route path="/profile" element={
  user ? <Profile /> : <Navigate to="/auth" replace />
} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}