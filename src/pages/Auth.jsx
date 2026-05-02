import { useState, useEffect } from "react";
import { auth } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { useNavigate } from "react-router-dom";

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

  :root {
    --dark: #030608;
    --neon: #00f5a0;
    --cyan: #00d9f5;
    --text-dim: rgba(255,255,255,0.4);
    --text-mid: rgba(255,255,255,0.65);
    --glass: rgba(255,255,255,0.04);
    --glass-border: rgba(255,255,255,0.08);
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: var(--dark);
    color: #fff;
    font-family: 'DM Sans', sans-serif;
  }

  .auth-input {
    width: 100%;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 12px;
    padding: 14px 18px;
    color: #fff;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .auth-input:focus {
    border-color: rgba(0,245,160,0.5);
    box-shadow: 0 0 0 3px rgba(0,245,160,0.08);
  }
  .auth-input::placeholder { color: rgba(255,255,255,0.25); }

  .auth-btn {
    width: 100%;
    padding: 15px;
    border-radius: 12px;
    border: none;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-weight: 700;
    font-size: 16px;
    cursor: pointer;
    transition: all 0.25s ease;
  }

  .auth-btn-primary {
    background: linear-gradient(135deg, #00f5a0, #00d9f5);
    color: #030608;
  }
  .auth-btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 40px rgba(0,245,160,0.3);
  }
  .auth-btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes float {
    0%,100% { transform: translateY(0px); }
    50%     { transform: translateY(-10px); }
  }
  @keyframes pulseGlow {
    0%,100% { opacity: 0.4; }
    50%     { opacity: 1; }
  }

  .fade-up { animation: fadeUp 0.7s ease forwards; }
  .delay-1 { animation-delay: 0.1s; opacity: 0; }
  .delay-2 { animation-delay: 0.2s; opacity: 0; }
  .delay-3 { animation-delay: 0.3s; opacity: 0; }
  .delay-4 { animation-delay: 0.4s; opacity: 0; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-thumb { background: rgba(0,245,160,0.3); border-radius: 2px; }
`;

export default function Auth() {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
// ──────────────────────────────────────────────────────────────
// AUTH.JSX MEIN YEH FIX KARO — After login → /dashboard
// ──────────────────────────────────────────────────────────────


  useEffect(() => {
    const id = "auth-styles";
    if (!document.getElementById(id)) {
      const s = document.createElement("style");
      s.id = id;
      s.textContent = STYLES;
      document.head.appendChild(s);
    }
  }, []);

  // Reset fields on mode switch
  const switchMode = (m) => {
    setMode(m);
    setError("");
    setName("");
    setEmail("");
    setPassword("");
  };

  const handleSubmit = async () => {
    setError("");
    if (!email || !password) { setError("Email aur password dono chahiye."); return; }
    if (mode === "signup" && !name.trim()) { setError("Apna naam daalo."); return; }
    if (password.length < 6) { setError("Password kam se kam 6 characters ka hona chahiye."); return; }

    setLoading(true);
    try {
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: name.trim() });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate("/dashboard"); // profile ki jagah
    } catch (err) {
      const msgs = {
        "auth/email-already-in-use": "Yeh email already registered hai. Login karo.",
        "auth/user-not-found": "Koi account nahi mila is email se.",
        "auth/wrong-password": "Password galat hai.",
        "auth/invalid-email": "Valid email daalo.",
        "auth/too-many-requests": "Bahut zyada attempts. Thodi der baad try karo.",
      };
      setError(msgs[err.code] || "Kuch galat ho gaya. Dobara try karo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "var(--dark)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "24px", position: "relative", overflow: "hidden",
    }}>

      {/* Background glow */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: "radial-gradient(ellipse 60% 60% at 50% 40%, rgba(0,245,160,0.06) 0%, transparent 70%)",
      }} />

      {/* Grid */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: "linear-gradient(rgba(0,245,160,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,160,0.03) 1px, transparent 1px)",
        backgroundSize: "70px 70px",
        maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)",
      }} />

      {/* Card */}
      <div style={{
        position: "relative", zIndex: 10,
        width: "100%", maxWidth: 440,
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 24, padding: "40px 36px",
        backdropFilter: "blur(20px)",
      }}>

        {/* Logo */}
        <div className="fade-up delay-1" style={{
          textAlign: "center", marginBottom: 32,
          fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 26,
        }}>
          <span style={{ color: "var(--neon)" }}>Path</span>
          <span style={{ color: "#fff" }}>AI</span>
        </div>

        {/* Toggle tabs */}
        <div className="fade-up delay-1" style={{
          display: "flex", background: "rgba(255,255,255,0.04)",
          borderRadius: 12, padding: 4, marginBottom: 32,
          border: "1px solid rgba(255,255,255,0.06)",
        }}>
          {["login", "signup"].map((m) => (
            <button key={m} onClick={() => switchMode(m)} style={{
              flex: 1, padding: "10px", borderRadius: 9, border: "none",
              cursor: "pointer", fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 700, fontSize: 14,
              transition: "all 0.25s ease",
              background: mode === m ? "linear-gradient(135deg, #00f5a0, #00d9f5)" : "transparent",
              color: mode === m ? "#030608" : "rgba(255,255,255,0.45)",
            }}>
              {m === "login" ? "Log In" : "Sign Up"}
            </button>
          ))}
        </div>

        {/* Heading */}
        <div className="fade-up delay-2" style={{ marginBottom: 28 }}>
          <h1 style={{
            fontFamily: "'Bricolage Grotesque', sans-serif",
            fontWeight: 800, fontSize: 24, marginBottom: 6,
          }}>
            {mode === "login" ? "Welcome back 👋" : "Join PathAI 🚀"}
          </h1>
          <p style={{ color: "var(--text-dim)", fontSize: 14 }}>
            {mode === "login"
              ? "Login karke apna career path continue karo."
              : "Free account banao aur apna AI roadmap pao."}
          </p>
        </div>

        {/* Fields */}
        <div className="fade-up delay-3" style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 8 }}>

          {mode === "signup" && (
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-mid)", display: "block", marginBottom: 8, letterSpacing: "0.05em" }}>
                FULL NAME
              </label>
              <input
                className="auth-input"
                type="text"
                placeholder="Apna poora naam"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-mid)", display: "block", marginBottom: 8, letterSpacing: "0.05em" }}>
              EMAIL
            </label>
            <input
              className="auth-input"
              type="email"
              placeholder="aapka@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-mid)", display: "block", marginBottom: 8, letterSpacing: "0.05em" }}>
              PASSWORD
            </label>
            <div style={{ position: "relative" }}>
              <input
                className="auth-input"
                type={showPass ? "text" : "password"}
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                style={{ paddingRight: 48 }}
              />
              <button onClick={() => setShowPass(!showPass)} style={{
                position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                background: "none", border: "none", cursor: "pointer",
                color: "rgba(255,255,255,0.35)", fontSize: 16,
              }}>
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: "rgba(255,80,80,0.08)", border: "1px solid rgba(255,80,80,0.2)",
              borderRadius: 10, padding: "10px 14px", fontSize: 13,
              color: "#ff8080",
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Submit */}
          <button
            className="auth-btn auth-btn-primary"
            onClick={handleSubmit}
            disabled={loading}
            style={{ marginTop: 6 }}
          >
            {loading
              ? "Please wait..."
              : mode === "login" ? "Log In →" : "Create Account →"}
          </button>
        </div>

        {/* Switch mode link */}
        <div className="fade-up delay-4" style={{ textAlign: "center", marginTop: 24, fontSize: 13, color: "var(--text-dim)" }}>
          {mode === "login" ? (
            <>Account nahi hai?{" "}
              <button onClick={() => switchMode("signup")} style={{
                background: "none", border: "none", cursor: "pointer",
                color: "var(--neon)", fontWeight: 600,
              }}>Sign up karo</button>
            </>
          ) : (
            <>Pehle se account hai?{" "}
              <button onClick={() => switchMode("login")} style={{
                background: "none", border: "none", cursor: "pointer",
                color: "var(--neon)", fontWeight: 600,
              }}>Log in karo</button>
            </>
          )}
        </div>

        {/* Footer note */}
        <p style={{ textAlign: "center", marginTop: 20, fontSize: 11, color: "rgba(255,255,255,0.18)", lineHeight: 1.6 }}>
          Sign up karke tum hamare Terms & Privacy Policy se agree karte ho.
        </p>
      </div>
    </div>
  );
}