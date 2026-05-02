// src/pages/Chat/Chat.jsx
import { useState, useRef, useEffect, useCallback } from "react";
import { doc, getDoc, collection, addDoc, query, orderBy, getDocs, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { sendToGroq } from "../../utils/groqApi";
import * as THREE from "three";
import { useNavigate } from "react-router-dom";

// ── 3D NEURAL BACKGROUND ──
function NeuralBG() {
  const ref = useRef(null);
  useEffect(() => {
    const mount = ref.current;
    if (!mount) return;
    const w = mount.clientWidth, h = mount.clientHeight;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
    camera.position.z = 3;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const nodeCount = 60;
    const nodes = [];
    const nodeGeo = new THREE.SphereGeometry(0.03, 8, 8);
    for (let i = 0; i < nodeCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: Math.random() > 0.5 ? 0x00f5a0 : 0x00d9f5,
        transparent: true, opacity: Math.random() * 0.6 + 0.2,
      });
      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 4
      );
      mesh.userData = {
        vx: (Math.random() - 0.5) * 0.003,
        vy: (Math.random() - 0.5) * 0.003,
        vz: (Math.random() - 0.5) * 0.001,
        pulseSpeed: Math.random() * 0.02 + 0.01,
        pulseOffset: Math.random() * Math.PI * 2,
      };
      scene.add(mesh); nodes.push(mesh);
    }

    const linesMat = new THREE.LineBasicMaterial({ color: 0x00f5a0, transparent: true, opacity: 0.06 });
    const connections = [];
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        const dist = nodes[i].position.distanceTo(nodes[j].position);
        if (dist < 2.5) {
          const geo = new THREE.BufferGeometry().setFromPoints([nodes[i].position, nodes[j].position]);
          const line = new THREE.Line(geo, linesMat.clone());
          line.userData = { i, j };
          scene.add(line); connections.push(line);
        }
      }
    }

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.008, 8, 80),
      new THREE.MeshBasicMaterial({ color: 0x00f5a0, transparent: true, opacity: 0.12 })
    );
    scene.add(ring);

    let mx = 0, my = 0;
    const onMouse = (e) => { mx = (e.clientX / window.innerWidth - 0.5) * 0.5; my = -(e.clientY / window.innerHeight - 0.5) * 0.5; };
    window.addEventListener("mousemove", onMouse);

    let t = 0, id;
    const animate = () => {
      id = requestAnimationFrame(animate); t += 0.01;
      nodes.forEach((node) => {
        const ud = node.userData;
        node.position.x += ud.vx; node.position.y += ud.vy; node.position.z += ud.vz;
        if (Math.abs(node.position.x) > 4) ud.vx *= -1;
        if (Math.abs(node.position.y) > 3) ud.vy *= -1;
        if (Math.abs(node.position.z) > 2) ud.vz *= -1;
        node.material.opacity = 0.2 + 0.4 * Math.sin(t * ud.pulseSpeed * 60 + ud.pulseOffset);
      });
      connections.forEach((line) => {
        const { i, j } = line.userData;
        line.geometry.setFromPoints([nodes[i].position.clone(), nodes[j].position.clone()]);
        const d = nodes[i].position.distanceTo(nodes[j].position);
        line.material.opacity = d < 2 ? 0.12 * (1 - d / 2) : 0;
      });
      ring.rotation.x = t * 0.3 + my; ring.rotation.y = t * 0.2 + mx;
      camera.position.x += (mx * 0.5 - camera.position.x) * 0.04;
      camera.position.y += (my * 0.5 - camera.position.y) * 0.04;
      camera.lookAt(scene.position);
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w2 = mount.clientWidth, h2 = mount.clientHeight;
      renderer.setSize(w2, h2); camera.aspect = w2 / h2; camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("resize", onResize);
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);
  return <div ref={ref} style={{ position: "absolute", inset: 0, zIndex: 0 }} />;
}

// ── TYPING DOTS ──
function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 5, padding: "4px 0", alignItems: "center" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          width: 7, height: 7, borderRadius: "50%", background: "#00f5a0",
          animation: `typingDot 1.2s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
    </div>
  );
}

// ── MESSAGE BUBBLE ──
function MessageBubble({ msg, profile, user }) {
  const isUser = msg.role === "user";
  const [visible, setVisible] = useState(false);
  useEffect(() => { setTimeout(() => setVisible(true), 50); }, []);

  const formatContent = (text) => {
    if (!text) return null;
    return text.split("\n").map((line, i) => {
      if (line.startsWith("**") && line.endsWith("**")) {
        return <div key={i} style={{ fontWeight: 700, color: isUser ? "#030608" : "#00f5a0", marginTop: 4 }}>{line.slice(2, -2)}</div>;
      }
      if (line.startsWith("• ") || line.startsWith("- ")) {
        return (
          <div key={i} style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <span style={{ color: isUser ? "#030608" : "#00f5a0", flexShrink: 0 }}>▸</span>
            <span>{line.slice(2)}</span>
          </div>
        );
      }
      if (line.trim() === "") return <br key={i} />;
      return <span key={i}>{line}<br /></span>;
    });
  };

  return (
    <div style={{
      display: "flex", justifyContent: isUser ? "flex-end" : "flex-start",
      gap: 12, alignItems: "flex-end", marginBottom: 20,
      opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(16px)",
      transition: "all 0.4s cubic-bezier(0.34,1.56,0.64,1)",
    }}>
      {!isUser && (
        <div style={{
          width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(135deg,#00f5a0,#00d9f5)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, boxShadow: "0 0 20px rgba(0,245,160,0.3)",
        }}>🤖</div>
      )}
      <div style={{
        maxWidth: "72%", padding: isUser ? "12px 18px" : "14px 18px",
        borderRadius: isUser ? "20px 20px 4px 20px" : "20px 20px 20px 4px",
        background: isUser ? "linear-gradient(135deg,#00f5a0,#00d9f5)" : "rgba(255,255,255,0.06)",
        color: isUser ? "#030608" : "#fff",
        fontSize: 14, lineHeight: 1.75,
        border: !isUser ? "1px solid rgba(255,255,255,0.1)" : "none",
        fontWeight: isUser ? 500 : 400,
        backdropFilter: !isUser ? "blur(10px)" : "none",
        boxShadow: isUser ? "0 8px 32px rgba(0,245,160,0.25)" : "0 4px 20px rgba(0,0,0,0.3)",
      }}>
        {isUser ? msg.content : formatContent(msg.content)}
        <div style={{
          fontSize: 10, marginTop: 6, opacity: 0.5, textAlign: "right",
          color: isUser ? "#030608" : "rgba(255,255,255,0.4)",
        }}>
          {new Date(msg.time || Date.now()).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>
      {isUser && (
        <div style={{
          width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
          background: "rgba(0,245,160,0.15)", border: "1px solid rgba(0,245,160,0.3)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800,
          fontSize: 15, color: "#00f5a0",
        }}>
          {(profile?.name || user?.email || "U")[0].toUpperCase()}
        </div>
      )}
    </div>
  );
}

// ── TOPIC ROOMS ──
const TOPIC_ROOMS = [
  { id: "general", icon: "🤖", label: "General", color: "#00f5a0" },
  { id: "career", icon: "💼", label: "Career", color: "#00d9f5" },
  { id: "interview", icon: "🎯", label: "Interview", color: "#a78bfa" },
  { id: "skills", icon: "⚡", label: "Skills", color: "#fb923c" },
  { id: "resources", icon: "📚", label: "Resources", color: "#34d399" },
  { id: "motivation", icon: "🔥", label: "Motivation", color: "#f472b6" },
];

// ── MAIN COMPONENT ──
export default function Chat() {
  const user = auth.currentUser;
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [activeRoom, setActiveRoom] = useState("general");
  const [roomMessages, setRoomMessages] = useState({
    general: [{ role: "assistant", content: "Hey! 👋 Main hoon tumhara PathAI Career Assistant.\n\nMujhe tumhara profile, goals aur skills sab pata hai. Career guidance, interview prep, roadmap help — sab pooch sakte ho!\n\nAaj kya help chahiye? 🚀", time: Date.now() }],
    career: [{ role: "assistant", content: "💼 Career Room mein welcome hai!\n\nYahan career planning, job search strategies, aur industry insights milenge. Kya poochna hai? 🎯", time: Date.now() }],
    interview: [{ role: "assistant", content: "🎯 Interview Prep Room ready hai!\n\nDSA, system design, HR questions — sab ke liye guidance milegi. Kaun si company target kar rahe ho? 💪", time: Date.now() }],
    skills: [{ role: "assistant", content: "⚡ Skills Room mein aao!\n\nNaya skill seekhna hai? Technology choose karna hai? Roadmap chahiye? Batao! 🚀", time: Date.now() }],
    resources: [{ role: "assistant", content: "📚 Resources Room!\n\nFree courses, YouTube channels, books, websites — sab ke baare mein pooch sakte ho. Kaunsa topic hai? 📖", time: Date.now() }],
    motivation: [{ role: "assistant", content: "🔥 Motivation Room — yahan judge nahi hoga koi!\n\nStuck ho? Frustrated ho? Thak gaye ho? Baat karo — main hoon! 💙", time: Date.now() }],
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [showSidebar, setShowSidebar] = useState(true);
  const [saveStatus, setSaveStatus] = useState(null); // null | "saving" | "saved" | "error"
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const messages = roomMessages[activeRoom] || [];

  // Load profile
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) setProfile(snap.data());
      } catch {}
    };
    fetchProfile();
  }, [user]);

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Save chat to Firebase
  const saveChatToFirebase = useCallback(async (msgs, room) => {
    if (!user) return;
    setSaveStatus("saving");
    try {
      await addDoc(collection(db, "users", user.uid, "chatHistory"), {
        room,
        messages: msgs.map(m => ({ role: m.role, content: m.content, time: m.time || Date.now() })),
        savedAt: serverTimestamp(),
        messageCount: msgs.length,
      });
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus(null), 2000);
    } catch {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus(null), 2000);
    }
  }, [user]);

  // Export chat as text file
  const exportChat = useCallback(() => {
    const room = TOPIC_ROOMS.find(r => r.id === activeRoom);
    const content = messages.map(m =>
      `[${m.role === "user" ? (profile?.name || "You") : "PathAI"}] ${new Date(m.time || Date.now()).toLocaleTimeString("en-IN")}\n${m.content}\n`
    ).join("\n---\n\n");

    const header = `PathAI Chat Export\nRoom: ${room?.label}\nDate: ${new Date().toLocaleDateString("en-IN")}\nUser: ${profile?.name || user?.email}\n\n${"=".repeat(50)}\n\n`;
    const blob = new Blob([header + content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pathai-chat-${activeRoom}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [messages, activeRoom, profile, user]);

  // Send message
  const send = useCallback(async (text_) => {
    const text = (text_ || input).trim();
    if (!text || loading) return;
    setInput("");
    setShowSuggestions(false);

    const userMsg = { role: "user", content: text, time: Date.now() };
    const currentMsgs = roomMessages[activeRoom] || [];
    const newMessages = [...currentMsgs, userMsg];

    setRoomMessages(prev => ({ ...prev, [activeRoom]: newMessages }));
    setLoading(true);
    setIsTyping(true);

    await new Promise((r) => setTimeout(r, 600 + Math.random() * 400));

    try {
      const reply = await sendToGroq(newMessages, profile);
      const aiMsg = { role: "assistant", content: reply || "Yaar, kuch technical issue aa gaya. Dobara try karo! 🙏", time: Date.now() };
      const finalMessages = [...newMessages, aiMsg];
      setRoomMessages(prev => ({ ...prev, [activeRoom]: finalMessages }));
    } catch (err) {
      const errMsg = { role: "assistant", content: `Oops! Error: ${err.message || "Kuch problem aa gaya"}. Dobara try karo! 🙏`, time: Date.now() };
      setRoomMessages(prev => ({ ...prev, [activeRoom]: [...newMessages, errMsg] }));
    } finally {
      setIsTyping(false);
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [input, loading, roomMessages, activeRoom, profile]);

  const switchRoom = (roomId) => {
    setActiveRoom(roomId);
    setShowSuggestions(roomMessages[roomId]?.length <= 1);
  };

  const suggestions = {
    general: ["Mera roadmap kya hai?", "Career mein kya karun?", "Kahan se shuru karun?"],
    career: ["Job search strategy batao", "Resume tips do", "Linkedin profile kaise banau?"],
    interview: ["DSA tips do", "Top 10 interview questions", "System design kya hai?"],
    skills: ["React sikhna chahta hoon", "Python vs JavaScript?", "2025 mein kaunsi skills hot hain?"],
    resources: ["Best free coding websites", "YouTube channels batao", "Books recommend karo"],
    motivation: ["Bahut stressed hoon", "Kuch samajh nahi aa raha", "Motivated nahi hoon"],
  };

  const currentRoom = TOPIC_ROOMS.find(r => r.id === activeRoom);

  return (
    <div style={{
      height: "100vh", background: "#030608",
      display: "flex", fontFamily: "'DM Sans', sans-serif",
      color: "#fff", position: "relative", overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');
        @keyframes typingDot{0%,60%,100%{transform:translateY(0);opacity:0.4}30%{transform:translateY(-6px);opacity:1}}
        @keyframes glow{0%,100%{box-shadow:0 0 20px rgba(0,245,160,0.2)}50%{box-shadow:0 0 40px rgba(0,245,160,0.5)}}
        @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes scanline{0%{top:-10%}100%{top:110%}}
        @keyframes pulse{0%,100%{opacity:0.4;transform:scale(1)}50%{opacity:1;transform:scale(1.05)}}
        @keyframes fadeIn{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:translateX(0)}}
        ::-webkit-scrollbar{width:3px}
        ::-webkit-scrollbar-thumb{background:rgba(0,245,160,0.2);border-radius:2px}
        .room-btn:hover{background:rgba(255,255,255,0.06)!important;transform:translateX(4px)}
        .room-btn.active{background:rgba(0,245,160,0.1)!important;border-left:2px solid #00f5a0!important}
        .send-btn:hover:not(:disabled){transform:scale(1.05);box-shadow:0 0 30px rgba(0,245,160,0.4)!important}
        .suggest-chip:hover{background:rgba(0,245,160,0.12)!important;border-color:rgba(0,245,160,0.35)!important;transform:translateY(-2px)}
        .action-btn:hover{background:rgba(255,255,255,0.08)!important;border-color:rgba(255,255,255,0.2)!important}
        .back-btn:hover{background:rgba(0,245,160,0.1)!important;border-color:rgba(0,245,160,0.3)!important;color:#00f5a0!important}
        textarea::placeholder{color:rgba(255,255,255,0.2)}
        textarea:focus{outline:none;border-color:rgba(0,245,160,0.4)!important;box-shadow:0 0 0 3px rgba(0,245,160,0.08)!important}
      `}</style>

      {/* 3D BG */}
      <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
        <NeuralBG />
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(0,245,160,0.04) 0%, rgba(3,6,8,0.85) 60%, rgba(3,6,8,0.98) 100%)",
        }} />
        <div style={{
          position: "absolute", left: 0, right: 0, height: "2px",
          background: "linear-gradient(90deg,transparent,rgba(0,245,160,0.15),transparent)",
          animation: "scanline 8s linear infinite", pointerEvents: "none",
        }} />
      </div>

      {/* ── SIDEBAR — TOPIC ROOMS ── */}
      <div style={{
        width: showSidebar ? 220 : 0, flexShrink: 0,
        transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
        overflow: "hidden", position: "relative", zIndex: 20,
        background: "rgba(3,6,8,0.9)", backdropFilter: "blur(30px)",
        borderRight: "1px solid rgba(0,245,160,0.08)",
        display: "flex", flexDirection: "column",
      }}>
        <div style={{ padding: "20px 16px 12px", flexShrink: 0 }}>
          <div style={{
            fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 18,
            background: "linear-gradient(135deg,#00f5a0,#00d9f5)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            marginBottom: 4,
          }}>PathAI</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: "0.08em" }}>TOPIC ROOMS</div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "0 8px" }}>
          {TOPIC_ROOMS.map((room) => {
            const msgCount = roomMessages[room.id]?.length || 0;
            return (
              <button key={room.id} className={`room-btn ${activeRoom === room.id ? "active" : ""}`}
                onClick={() => switchRoom(room.id)}
                style={{
                  width: "100%", padding: "10px 12px", borderRadius: 10,
                  background: "transparent", border: "none",
                  borderLeft: "2px solid transparent",
                  cursor: "pointer", transition: "all 0.2s",
                  display: "flex", alignItems: "center", gap: 10,
                  marginBottom: 4, color: activeRoom === room.id ? "#fff" : "rgba(255,255,255,0.5)",
                  animation: "fadeIn 0.3s ease",
                }}>
                <span style={{ fontSize: 18 }}>{room.icon}</span>
                <div style={{ textAlign: "left", flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{room.label}</div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>
                    {msgCount > 1 ? `${msgCount - 1} messages` : "Start chatting"}
                  </div>
                </div>
                {activeRoom === room.id && (
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: room.color, flexShrink: 0 }} />
                )}
              </button>
            );
          })}
        </div>

        {/* Profile Card */}
        {profile && (
          <div style={{
            margin: "12px", padding: "12px",
            background: "rgba(0,245,160,0.06)", borderRadius: 12,
            border: "1px solid rgba(0,245,160,0.12)",
          }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#00f5a0", marginBottom: 4 }}>
              {profile.name?.split(" ")[0] || "Student"}
            </div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", lineHeight: 1.5 }}>
              🎯 {profile.goal?.slice(0, 28) || "Career Goal"}
            </div>
          </div>
        )}
      </div>

      {/* ── MAIN CHAT AREA ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", position: "relative", zIndex: 10, minWidth: 0 }}>

        {/* HEADER */}
        <div style={{
          padding: "14px 20px",
          background: "rgba(3,6,8,0.8)", backdropFilter: "blur(30px)",
          borderBottom: "1px solid rgba(0,245,160,0.1)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {/* Sidebar toggle */}
            <button onClick={() => setShowSidebar(p => !p)} style={{
              width: 36, height: 36, borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(255,255,255,0.04)", cursor: "pointer",
              color: "rgba(255,255,255,0.6)", fontSize: 16,
              display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s",
            }}>
              ☰
            </button>

            <div style={{
              width: 40, height: 40, borderRadius: "50%",
              background: "linear-gradient(135deg,#00f5a0,#00d9f5)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 20, animation: "glow 3s ease-in-out infinite", flexShrink: 0,
              position: "relative",
            }}>
              {currentRoom?.icon || "🤖"}
              <div style={{
                position: "absolute", bottom: 1, right: 1,
                width: 11, height: 11, borderRadius: "50%",
                background: "#00f5a0", border: "2px solid #030608",
                animation: "pulse 2s ease-in-out infinite",
              }} />
            </div>

            <div>
              <div style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 16 }}>
                {currentRoom?.label} <span style={{
                  background: "linear-gradient(135deg,#00f5a0,#00d9f5)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                }}>Room</span>
              </div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#00f5a0", display: "inline-block", animation: "pulse 2s infinite" }} />
                Powered by Groq + Llama 3
                {profile && <span style={{ color: "rgba(255,255,255,0.2)" }}>• {profile.name?.split(" ")[0]}'s Assistant</span>}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {/* Save status indicator */}
            {saveStatus && (
              <div style={{
                padding: "5px 12px", borderRadius: 20, fontSize: 11,
                background: saveStatus === "saved" ? "rgba(0,245,160,0.1)" : saveStatus === "error" ? "rgba(255,80,80,0.1)" : "rgba(255,255,255,0.05)",
                border: `1px solid ${saveStatus === "saved" ? "rgba(0,245,160,0.3)" : saveStatus === "error" ? "rgba(255,80,80,0.3)" : "rgba(255,255,255,0.1)"}`,
                color: saveStatus === "saved" ? "#00f5a0" : saveStatus === "error" ? "#ff8080" : "rgba(255,255,255,0.4)",
                animation: "slideUp 0.3s ease",
              }}>
                {saveStatus === "saving" ? "💾 Saving..." : saveStatus === "saved" ? "✅ Saved!" : "❌ Error"}
              </div>
            )}

            {/* Save button */}
            <button className="action-btn" onClick={() => saveChatToFirebase(messages, activeRoom)} style={{
              padding: "7px 14px", borderRadius: 10, fontSize: 12,
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.5)", cursor: "pointer", transition: "all 0.2s",
            }}>
              💾 Save
            </button>

            {/* Export button */}
            <button className="action-btn" onClick={exportChat} style={{
              padding: "7px 14px", borderRadius: 10, fontSize: 12,
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.5)", cursor: "pointer", transition: "all 0.2s",
            }}>
              📋 Export
            </button>

            {/* Back button */}
            <button className="back-btn" onClick={() => navigate("/dashboard")} style={{
              padding: "8px 16px", borderRadius: 10, fontSize: 13, fontWeight: 600,
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.5)", cursor: "pointer", transition: "all 0.2s",
            }}>
              ← Dashboard
            </button>
          </div>
        </div>

        {/* MESSAGES */}
        <div style={{
          flex: 1, overflowY: "auto", padding: "24px 20px 16px",
          maxWidth: 800, width: "100%", margin: "0 auto", alignSelf: "stretch",
          display: "flex", flexDirection: "column",
        }}>
          {messages.map((msg, i) => (
            <MessageBubble key={`${activeRoom}-${i}`} msg={msg} profile={profile} user={user} />
          ))}

          {isTyping && (
            <div style={{ display: "flex", alignItems: "flex-end", gap: 12, marginBottom: 20, animation: "slideUp 0.3s ease" }}>
              <div style={{
                width: 38, height: 38, borderRadius: "50%",
                background: "linear-gradient(135deg,#00f5a0,#00d9f5)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
              }}>{currentRoom?.icon || "🤖"}</div>
              <div style={{
                padding: "14px 18px", borderRadius: "20px 20px 20px 4px",
                background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                backdropFilter: "blur(10px)",
              }}>
                <TypingDots />
              </div>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.3)" }}>PathAI is thinking...</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* SUGGESTIONS */}
        {showSuggestions && (
          <div style={{
            padding: "0 20px 12px", maxWidth: 800, width: "100%", margin: "0 auto", alignSelf: "stretch",
          }}>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 10, letterSpacing: "0.1em" }}>QUICK QUESTIONS</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(suggestions[activeRoom] || suggestions.general).map((s, i) => (
                <button key={i} className="suggest-chip" onClick={() => send(s)} style={{
                  padding: "8px 14px", borderRadius: 20, fontSize: 13,
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                  color: "rgba(255,255,255,0.6)", cursor: "pointer", transition: "all 0.2s",
                }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* INPUT */}
        <div style={{
          padding: "14px 20px 20px",
          background: "rgba(3,6,8,0.85)", backdropFilter: "blur(30px)",
          borderTop: "1px solid rgba(0,245,160,0.08)", flexShrink: 0,
        }}>
          <div style={{ maxWidth: 800, margin: "0 auto", display: "flex", gap: 12, alignItems: "flex-end" }}>
            <textarea
              ref={inputRef}
              rows={1}
              style={{
                flex: 1, background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.12)", borderRadius: 16,
                padding: "14px 18px", color: "#fff", fontSize: 15,
                fontFamily: "'DM Sans',sans-serif", resize: "none",
                lineHeight: 1.6, transition: "all 0.2s",
                minHeight: 52, maxHeight: 120,
              }}
              placeholder={`${currentRoom?.label} room mein kuch bhi poochho... (Enter to send)`}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = "52px";
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
              }}
            />
            <button
              className="send-btn"
              onClick={() => send()}
              disabled={loading || !input.trim()}
              style={{
                width: 52, height: 52, borderRadius: 16, border: "none",
                cursor: input.trim() && !loading ? "pointer" : "not-allowed",
                background: input.trim() && !loading
                  ? "linear-gradient(135deg,#00f5a0,#00d9f5)"
                  : "rgba(255,255,255,0.06)",
                color: input.trim() && !loading ? "#030608" : "rgba(255,255,255,0.2)",
                fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s", flexShrink: 0,
                boxShadow: input.trim() ? "0 0 20px rgba(0,245,160,0.2)" : "none",
              }}
            >
              {loading ? "⌛" : "↑"}
            </button>
          </div>
          <p style={{ textAlign: "center", fontSize: 11, color: "rgba(255,255,255,0.2)", marginTop: 10 }}>
            Shift+Enter for new line • Chat auto-saves to Firebase • Real Groq AI
          </p>
        </div>
      </div>
    </div>
  );
}