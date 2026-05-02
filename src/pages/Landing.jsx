import { useEffect, useRef, useState } from "react";
import HeroCanvas from "./HeroCanvas";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";

/* ─── DATA ─── */
const features = [
  { icon:"🧠", tag:"AI", title:"Resume Parser", desc:"Upload resume — AI extracts skills, experience & education in seconds. No manual input needed." },
  { icon:"🗺️", tag:"AI", title:"Personalized Roadmap", desc:"AI builds a custom step-by-step learning path based on your exact goals and current skill level." },
  { icon:"💬", tag:"AI", title:"Career AI Assistant", desc:"24/7 AI mentor with full context of your profile, goals and progress. Ask anything, get real answers." },
  { icon:"🎮", tag:"Fun", title:"Gamified Learning", desc:"XP points, badges, daily streaks — learning feels like the game you actually want to play." },
  { icon:"📊", tag:"Insights", title:"Skill Gap Analysis", desc:"Know exactly what skills you need for your dream role. No guesswork, just clarity." },
  { icon:"🏆", tag:"Social", title:"Live Leaderboard", desc:"Compete with peers, climb rankings, celebrate milestones together in real-time." },
  { icon:"⏱️", tag:"Focus", title:"Pomodoro Study Timer", desc:"Science-backed focus sessions to maximize learning efficiency and beat procrastination." },
  { icon:"💼", tag:"Career", title:"Job & Internship Finder", desc:"Curated opportunities matching your skills and goals — updated regularly." },
];

const steps = [
  { num:"01", title:"Build Profile", desc:"Upload resume, add info. AI auto-fills your skills and experience in under 2 minutes.", icon:"👤" },
  { num:"02", title:"Take the Quiz", desc:"5-minute quiz about your goals, interests and current level. AI analyzes everything.", icon:"🎯" },
  { num:"03", title:"Get Your Roadmap", desc:"Receive a fully personalized career roadmap — phases, resources, milestones.", icon:"🗺️" },
  { num:"04", title:"Learn & Level Up", desc:"Follow your path, earn XP, unlock badges, and track progress every single day.", icon:"🚀" },
];

const stats = [
  { value:"50K+", label:"Students" },
  { value:"200+", label:"Learning Paths" },
  { value:"95%",  label:"Success Rate" },
  { value:"24/7", label:"AI Support" },
];

const testimonials = [
  { name:"Aisha Raza", role:"CS Fresher → SDE at Flipkart", avatar:"AR", text:"PathAI built me a roadmap in 2 minutes that would have taken me weeks. The skill gap analysis was a game-changer." },
  { name:"Rahul Mehta", role:"BBA Student → Product Analyst", avatar:"RM", text:"Zero direction to a complete 6-month plan. The AI assistant answered every question I was afraid to ask anywhere else." },
  { name:"Priya Nair", role:"Engineering → Data Science", avatar:"PN", text:"The resume parser found skills I didn't know I had. My confidence going into interviews completely transformed." },
  { name:"Vikram Singh", role:"Dropout → Full Stack Dev", avatar:"VS", text:"I thought college was mandatory. PathAI showed me a clear path without it. Got hired in 8 months." },
];

const aiFeatures = [
  { title:"Context-Aware AI", desc:"Remembers your profile, goals, progress across every conversation", icon:"🧠" },
  { title:"Smart Resume Parse", desc:"Extracts 20+ data points from any PDF resume instantly", icon:"📄" },
  { title:"Dynamic Roadmap", desc:"Updates your learning path as you grow and goals evolve", icon:"⚡" },
  { title:"Mood Intelligence", desc:"Adapts tone and content based on your learning state", icon:"💡" },
];

const teamMembers = [
  {
    name:"Ankur Pandey",
    role:"Founder & Full Stack Developer",
    image:"https://api.dicebear.com/7.x/avataaars/svg?seed=Ankur&backgroundColor=0f1923",
    intro:"Building PathAI to democratize career guidance with AI. Passionate about education technology and making world-class mentorship accessible to every student.",
    skills:["React", "Node.js", "AI/ML", "Firebase"],
    social:{ github:"#", linkedin:"#", twitter:"#" },
  },
  {
    name:"AI Assistant",
    role:"Chief Intelligence Officer",
    image:"https://api.dicebear.com/7.x/bottts/svg?seed=PathAI&backgroundColor=0f1923",
    intro:"Powered by advanced language models, I analyze resumes, generate roadmaps, and provide 24/7 personalized career guidance to every student on the platform.",
    skills:["NLP", "Career AI", "Resume Parse", "Roadmap Gen"],
    social:{ github:"#", linkedin:"#", twitter:"#" },
  },
];

const navLinks = [
  { label:"Features", id:"features" },
  { label:"How it Works", id:"how" },
  { label:"AI Power", id:"ai" },
  { label:"About", id:"about" },
  { label:"Reviews", id:"reviews" },
];

/* ─── GLOBAL STYLES ─── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');
  :root {
    --dark:#030608; --neon:#00f5a0; --cyan:#00d9f5;
    --glass:rgba(255,255,255,0.04); --glass-border:rgba(255,255,255,0.07);
    --text-dim:rgba(255,255,255,0.45); --text-mid:rgba(255,255,255,0.65);
    --brand-font:'Bricolage Grotesque',sans-serif; --body-font:'DM Sans',sans-serif;
  }
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth}
  body{background:var(--dark);color:#fff;font-family:var(--body-font);overflow-x:hidden}
  .btn-primary{display:inline-flex;align-items:center;gap:8px;background:linear-gradient(135deg,#00f5a0,#00d9f5);color:#030608;font-family:var(--brand-font);font-weight:700;font-size:15px;padding:14px 30px;border-radius:100px;border:none;cursor:pointer;transition:transform 0.2s,box-shadow 0.2s;white-space:nowrap}
  .btn-primary:hover{transform:translateY(-2px) scale(1.02);box-shadow:0 12px 40px rgba(0,245,160,0.3)}
  .btn-outline{display:inline-flex;align-items:center;gap:8px;background:transparent;color:rgba(255,255,255,0.8);font-family:var(--brand-font);font-weight:600;font-size:15px;padding:13px 28px;border-radius:100px;border:1px solid rgba(255,255,255,0.15);cursor:pointer;transition:all 0.2s;white-space:nowrap}
  .btn-outline:hover{border-color:rgba(0,245,160,0.4);color:var(--neon);background:rgba(0,245,160,0.05)}
  .card-glass{background:var(--glass);border:1px solid var(--glass-border);border-radius:20px;backdrop-filter:blur(16px)}
  .gradient-text{background:linear-gradient(135deg,#00f5a0,#00d9f5);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
  .tag-badge{font-size:10px;font-weight:700;letter-spacing:0.12em;padding:3px 10px;border-radius:100px;background:rgba(0,245,160,0.12);color:var(--neon);border:1px solid rgba(0,245,160,0.2)}
  @keyframes fadeUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
  @keyframes float{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-8px)}}
  @keyframes pulseGlow{0%,100%{opacity:0.5}50%{opacity:1}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes scanline{0%{top:-10%}100%{top:110%}}
  @keyframes blink{0%,100%{opacity:0.3}50%{opacity:1}}
  @keyframes typewriter{from{width:0}to{width:100%}}
  @keyframes gradientShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
  .animate-fade-up{opacity:0;animation:fadeUp 0.8s ease forwards}
  .fade-in-1{animation-delay:0.05s}.fade-in-2{animation-delay:0.15s}.fade-in-3{animation-delay:0.25s}.fade-in-4{animation-delay:0.38s}.fade-in-5{animation-delay:0.5s}
  .reveal{opacity:0;transform:translateY(32px);transition:opacity 0.7s ease,transform 0.7s ease}
  .reveal.visible{opacity:1;transform:none}
  .reveal-delay-1{transition-delay:0.1s}.reveal-delay-2{transition-delay:0.2s}.reveal-delay-3{transition-delay:0.3s}.reveal-delay-4{transition-delay:0.4s}.reveal-delay-5{transition-delay:0.5s}.reveal-delay-6{transition-delay:0.6s}
  ::-webkit-scrollbar{width:4px}
  ::-webkit-scrollbar-thumb{background:rgba(0,245,160,0.3);border-radius:2px}
  @media(max-width:768px){.hide-mobile{display:none!important}.hamburger-btn{display:flex!important}}
  .noise-overlay{position:fixed;inset:0;pointer-events:none;z-index:100;opacity:0.02;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")}
  .animated-gradient{background:linear-gradient(-45deg,#00f5a0,#00d9f5,#00f5a0,#7fff00);background-size:400% 400%;animation:gradientShift 8s ease infinite;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
  .glow-border{border:1px solid rgba(0,245,160,0.3);box-shadow:0 0 30px rgba(0,245,160,0.1),inset 0 0 30px rgba(0,245,160,0.03)}
  .tab-active{background:linear-gradient(135deg,rgba(0,245,160,0.15),rgba(0,217,245,0.15));border-color:rgba(0,245,160,0.4)!important;color:#00f5a0!important}
`;

/* ─── AI CHAT DEMO ─── */
function AIChatDemo() {
  const [messages, setMessages] = useState([
    { role:"ai", text:"Hey! 👋 Main hoon PathAI. Tumhara career AI assistant. Kya help kar sakta hoon?", done:true },
  ]);
  const [typing, setTyping] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const bottomRef = useRef(null);

  const demoReplies = {
    "roadmap":"🗺️ Tumhare Software Developer goal ke liye:\n\n**Phase 1 (4 weeks):** HTML, CSS, JavaScript basics\n**Phase 2 (6 weeks):** React.js + Projects\n**Phase 3 (4 weeks):** Node.js + APIs\n**Phase 4 (4 weeks):** DSA + Interview Prep\n\nTotal: ~18 weeks to job-ready! 🚀",
    "skills":"⚡ Resume se maine detect kiya:\n• JavaScript, React, HTML/CSS\n• Git, Firebase, Node.js\n\nSeekho aage:\n• TypeScript, AWS, System Design\n• Docker, GraphQL",
    "job":"💼 2025 mein top roles:\n• Frontend Dev: 6-15 LPA\n• Full Stack: 8-20 LPA\n• Data Scientist: 8-18 LPA\n• Product Manager: 10-25 LPA\n\nTumhare skills se Frontend/Full Stack best match hai!",
    "default":"🎯 Bahut accha sawaal! Tumhara goal aur current skills dekh ke:\n\nAaj pehla step: LeetCode par 1 easy problem solve karo + 1 React component banao. Consistency beats intensity! 💪",
  };

  const suggestions = ["Mera roadmap kya hai?","Kaunsi skills seekhun?","Job market kaisa hai?"];

  const sendMsg = async (text) => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { role:"user", text, done:true }]);
    setInputVal("");
    setTyping(true);
    await new Promise(r => setTimeout(r, 1200));
    const key = text.toLowerCase().includes("roadmap") ? "roadmap" : text.toLowerCase().includes("skill") ? "skills" : text.toLowerCase().includes("job") ? "job" : "default";
    setTyping(false);
    setMessages(prev => [...prev, { role:"ai", text:demoReplies[key], done:true }]);
  };

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, typing]);

  return (
    <div style={{ background:"rgba(3,6,8,0.9)", border:"1px solid rgba(0,245,160,0.2)", borderRadius:20, overflow:"hidden", height:420, display:"flex", flexDirection:"column", boxShadow:"0 0 60px rgba(0,245,160,0.1)" }}>
      {/* Header */}
      <div style={{ padding:"14px 18px", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", gap:10, background:"rgba(0,245,160,0.04)" }}>
        <div style={{ width:36, height:36, borderRadius:"50%", background:"linear-gradient(135deg,#00f5a0,#00d9f5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🤖</div>
        <div>
          <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:14 }}>PathAI Assistant</div>
          <div style={{ fontSize:11, color:"#00f5a0", display:"flex", alignItems:"center", gap:4 }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:"#00f5a0", display:"inline-block", animation:"pulseGlow 2s infinite" }}/>
            Live Demo — Try it!
          </div>
        </div>
        <div style={{ marginLeft:"auto", fontSize:11, color:"rgba(255,255,255,0.3)", padding:"3px 10px", borderRadius:20, border:"1px solid rgba(255,255,255,0.1)" }}>Interactive</div>
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflowY:"auto", padding:"16px", display:"flex", flexDirection:"column", gap:12 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display:"flex", justifyContent:msg.role==="user"?"flex-end":"flex-start", gap:8, alignItems:"flex-end" }}>
            {msg.role==="ai" && <div style={{ width:28, height:28, borderRadius:"50%", background:"linear-gradient(135deg,#00f5a0,#00d9f5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, flexShrink:0 }}>🤖</div>}
            <div style={{
              maxWidth:"78%", padding:"10px 14px", borderRadius:msg.role==="user"?"16px 16px 4px 16px":"16px 16px 16px 4px",
              background:msg.role==="user"?"linear-gradient(135deg,#00f5a0,#00d9f5)":"rgba(255,255,255,0.06)",
              color:msg.role==="user"?"#030608":"#fff",
              fontSize:13, lineHeight:1.6,
              border:msg.role==="ai"?"1px solid rgba(255,255,255,0.08)":"none",
              whiteSpace:"pre-line",
            }}>
              {msg.text}
            </div>
          </div>
        ))}
        {typing && (
          <div style={{ display:"flex", gap:8, alignItems:"flex-end" }}>
            <div style={{ width:28, height:28, borderRadius:"50%", background:"linear-gradient(135deg,#00f5a0,#00d9f5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>🤖</div>
            <div style={{ padding:"12px 16px", borderRadius:"16px 16px 16px 4px", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.08)", display:"flex", gap:4 }}>
              {[0,1,2].map(i => <div key={i} style={{ width:6, height:6, borderRadius:"50%", background:"#00f5a0", animation:`blink 1.2s ${i*0.2}s infinite` }}/>)}
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* Suggestions */}
      <div style={{ padding:"8px 14px", display:"flex", gap:6, flexWrap:"wrap", borderTop:"1px solid rgba(255,255,255,0.04)" }}>
        {suggestions.map((s, i) => (
          <button key={i} onClick={() => sendMsg(s)} style={{ padding:"5px 12px", borderRadius:20, fontSize:11, background:"rgba(0,245,160,0.08)", border:"1px solid rgba(0,245,160,0.2)", color:"#00f5a0", cursor:"pointer" }}>{s}</button>
        ))}
      </div>

      {/* Input */}
      <div style={{ padding:"10px 14px", borderTop:"1px solid rgba(255,255,255,0.06)", display:"flex", gap:8 }}>
        <input
          value={inputVal}
          onChange={e => setInputVal(e.target.value)}
          onKeyDown={e => e.key==="Enter" && sendMsg(inputVal)}
          placeholder="Kuch bhi poochho..."
          style={{ flex:1, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, padding:"9px 14px", color:"#fff", fontSize:13, outline:"none", fontFamily:"'DM Sans',sans-serif" }}
        />
        <button onClick={() => sendMsg(inputVal)} style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#00f5a0,#00d9f5)", border:"none", cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center", color:"#030608", fontWeight:700 }}>↑</button>
      </div>
    </div>
  );
}

/* ─── ABOUT TABS ─── */
function AboutSection({ navigate, isLoggedIn }) {
  const [activeTab, setActiveTab] = useState("project");

  const tabs = [
    { id:"project", label:"🚀 Project", icon:"🚀" },
    { id:"team", label:"👥 Team", icon:"👥" },
    { id:"vision", label:"🌟 Vision", icon:"🌟" },
    { id:"tech", label:"⚙️ Tech Stack", icon:"⚙️" },
  ];

  const techStack = [
    { cat:"Frontend", items:["React 18", "Vite", "Three.js", "GSAP"] },
    { cat:"Backend & DB", items:["Firebase Auth", "Firestore", "Cloud Functions"] },
    { cat:"AI & ML", items:["Gemini API", "Grok AI", "Local NLP Parser"] },
    { cat:"Dev Tools", items:["VS Code", "GitHub", "Vercel", "Zustand"] },
  ];

  return (
    <section id="about" style={{ padding:"120px 48px", position:"relative" }}>
      <div style={{ position:"absolute", inset:0, pointerEvents:"none", background:"radial-gradient(ellipse 60% 40% at 50% 50%, rgba(0,245,160,0.04) 0%, transparent 70%)" }}/>

      <div style={{ maxWidth:1100, margin:"0 auto", position:"relative", zIndex:2 }}>
        <div className="reveal" style={{ textAlign:"center", marginBottom:60 }}>
          <p style={{ fontSize:11, fontWeight:700, letterSpacing:"0.25em", color:"#00f5a0", marginBottom:14 }}>ABOUT</p>
          <h2 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:"clamp(32px,4.5vw,54px)", lineHeight:1.1, marginBottom:16 }}>
            Built with <span style={{ background:"linear-gradient(135deg,#00f5a0,#00d9f5)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>passion</span> for students
          </h2>
          <p style={{ color:"rgba(255,255,255,0.45)", fontSize:17, maxWidth:500, margin:"0 auto", lineHeight:1.7, fontWeight:300 }}>
            PathAI is more than a platform — it's a mission to make world-class career guidance accessible to every student, everywhere.
          </p>
        </div>

        {/* Tabs */}
        <div className="reveal" style={{ display:"flex", gap:8, justifyContent:"center", marginBottom:48, flexWrap:"wrap" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              padding:"10px 24px", borderRadius:50, fontSize:14, fontWeight:600, cursor:"pointer",
              background: activeTab===t.id ? "linear-gradient(135deg,rgba(0,245,160,0.2),rgba(0,217,245,0.2))" : "rgba(255,255,255,0.04)",
              border: activeTab===t.id ? "1px solid rgba(0,245,160,0.4)" : "1px solid rgba(255,255,255,0.08)",
              color: activeTab===t.id ? "#00f5a0" : "rgba(255,255,255,0.5)",
              transition:"all 0.25s",
            }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* PROJECT TAB */}
        {activeTab==="project" && (
          <div style={{ animation:"fadeUp 0.5s ease forwards" }}>
            {/* Summary */}
            <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:24, padding:"40px 36px", marginBottom:28, position:"relative", overflow:"hidden" }}>
              <div style={{ position:"absolute", top:-60, right:-60, width:200, height:200, borderRadius:"50%", background:"radial-gradient(circle, rgba(0,245,160,0.08), transparent)", pointerEvents:"none" }}/>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:40, alignItems:"center" }}>
                <div>
                  <div style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"6px 14px", borderRadius:50, background:"rgba(0,245,160,0.08)", border:"1px solid rgba(0,245,160,0.2)", color:"#00f5a0", fontSize:12, fontWeight:700, marginBottom:20 }}>
                    🚀 PathAI v1.0 BETA
                  </div>
                  <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:28, marginBottom:16, lineHeight:1.3 }}>
                    AI-Powered Career Platform for the Next Generation
                  </h3>
                  <p style={{ color:"rgba(255,255,255,0.5)", lineHeight:1.8, fontSize:15, marginBottom:24 }}>
                    PathAI combines cutting-edge AI with personalized learning to give every student — regardless of background or resources — access to world-class career guidance previously available only to the privileged few.
                  </p>
                  <div style={{ display:"flex", gap:12 }}>
                    <button className="btn-primary" style={{ padding:"11px 24px", fontSize:14 }} onClick={() => navigate(isLoggedIn ? "/dashboard" : "/auth")}>
                      {isLoggedIn ? "Go to Dashboard →" : "Try it Free →"}
                    </button>
                  </div>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
                  {[
                    { num:"12+", label:"Dashboard Features" },
                    { num:"100%", label:"Free to Start" },
                    { num:"6", label:"AI-Powered Tools" },
                    { num:"∞", label:"Learning Paths" },
                  ].map((s, i) => (
                    <div key={i} style={{ padding:"20px", borderRadius:16, background:"rgba(0,245,160,0.05)", border:"1px solid rgba(0,245,160,0.12)", textAlign:"center" }}>
                      <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:28, background:"linear-gradient(135deg,#00f5a0,#00d9f5)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>{s.num}</div>
                      <div style={{ fontSize:12, color:"rgba(255,255,255,0.4)", marginTop:4 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Feature cards */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(240px, 1fr))", gap:16 }}>
              {[
                { icon:"🧠", title:"AI Resume Parser", desc:"Auto-extract 20+ data points from any PDF resume" },
                { icon:"🗺️", title:"Smart Roadmaps", desc:"Phase-by-phase personalized learning plans" },
                { icon:"🎮", title:"Gamification", desc:"XP, levels, badges, streaks — stay motivated" },
                { icon:"💬", title:"AI Chat", desc:"24/7 career mentor with your full context" },
                { icon:"📊", title:"Progress Tracking", desc:"Daily goals, completion rates, analytics" },
                { icon:"🏆", title:"Leaderboard", desc:"Compete with peers, celebrate wins together" },
              ].map((f, i) => (
                <div key={i} style={{ padding:"20px 18px", borderRadius:16, background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", transition:"all 0.3s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(0,245,160,0.25)"; e.currentTarget.style.transform="translateY(-4px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.07)"; e.currentTarget.style.transform="none"; }}
                >
                  <div style={{ fontSize:28, marginBottom:10 }}>{f.icon}</div>
                  <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, marginBottom:6 }}>{f.title}</div>
                  <div style={{ fontSize:13, color:"rgba(255,255,255,0.4)", lineHeight:1.6 }}>{f.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TEAM TAB */}
        {activeTab==="team" && (
          <div style={{ animation:"fadeUp 0.5s ease forwards" }}>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(320px, 1fr))", gap:28 }}>
              {teamMembers.map((member, i) => (
                <TeamCard key={i} member={member} />
              ))}
            </div>
            <div style={{ marginTop:32, padding:"28px", borderRadius:20, background:"rgba(0,245,160,0.04)", border:"1px solid rgba(0,245,160,0.12)", textAlign:"center" }}>
              <p style={{ fontSize:15, color:"rgba(255,255,255,0.5)", marginBottom:16, lineHeight:1.7 }}>
                🤝 PathAI is an open, growing project. We're always looking for passionate contributors — developers, designers, and career experts.
              </p>
              <button className="btn-outline" style={{ fontSize:13, padding:"10px 24px" }}>
                Join the Team →
              </button>
            </div>
          </div>
        )}

        {/* VISION TAB */}
        {activeTab==="vision" && (
          <div style={{ animation:"fadeUp 0.5s ease forwards" }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:20 }}>
              {[
                { icon:"🌍", title:"Our Mission", desc:"Democratize world-class career guidance. Every student, regardless of background, college, or city, deserves a clear path to success." },
                { icon:"🔮", title:"Our Vision", desc:"A world where AI is every student's personal mentor — available 24/7, context-aware, and genuinely helpful for their unique journey." },
                { icon:"💡", title:"Why PathAI?", desc:"Traditional career guidance is expensive, inaccessible, and one-size-fits-all. We're building the alternative that truly works for everyone." },
                { icon:"🚀", title:"What's Next", desc:"Voice guidance, 3D roadmap visualization, peer study rooms, placement partnerships, and AI mock interviews — all coming soon." },
              ].map((v, i) => (
                <div key={i} style={{ padding:"28px", borderRadius:20, background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)" }}>
                  <div style={{ fontSize:36, marginBottom:16 }}>{v.icon}</div>
                  <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:18, marginBottom:10 }}>{v.title}</h3>
                  <p style={{ color:"rgba(255,255,255,0.45)", fontSize:14, lineHeight:1.7 }}>{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TECH STACK TAB */}
        {activeTab==="tech" && (
          <div style={{ animation:"fadeUp 0.5s ease forwards" }}>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))", gap:20 }}>
              {techStack.map((cat, i) => (
                <div key={i} style={{ padding:"24px", borderRadius:18, background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)" }}>
                  <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, marginBottom:16, color:"#00f5a0" }}>{cat.cat}</h3>
                  <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                    {cat.items.map((item, j) => (
                      <div key={j} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 12px", borderRadius:10, background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.06)" }}>
                        <span style={{ width:6, height:6, borderRadius:"50%", background:"#00f5a0", flexShrink:0 }}/>
                        <span style={{ fontSize:13, color:"rgba(255,255,255,0.7)" }}>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function TeamCard({ member }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius:24, overflow:"hidden",
        background:"rgba(255,255,255,0.03)",
        border:`1px solid ${hovered ? "rgba(0,245,160,0.3)" : "rgba(255,255,255,0.07)"}`,
        transition:"all 0.3s",
        transform: hovered ? "translateY(-8px)" : "none",
        boxShadow: hovered ? "0 24px 60px rgba(0,245,160,0.1)" : "none",
      }}
    >
      {/* Image */}
      <div style={{ height:180, background:"linear-gradient(135deg, rgba(0,245,160,0.08), rgba(0,217,245,0.08))", display:"flex", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", inset:0, background:"radial-gradient(circle at 50% 50%, rgba(0,245,160,0.1), transparent)" }}/>
        <img src={member.image} alt={member.name} style={{ width:100, height:100, borderRadius:"50%", border:"2px solid rgba(0,245,160,0.3)", position:"relative", zIndex:1 }} />
      </div>

      {/* Content */}
      <div style={{ padding:"24px" }}>
        <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:20, marginBottom:4 }}>{member.name}</h3>
        <p style={{ color:"#00f5a0", fontSize:13, fontWeight:600, marginBottom:14 }}>{member.role}</p>
        <p style={{ color:"rgba(255,255,255,0.45)", fontSize:14, lineHeight:1.7, marginBottom:18 }}>{member.intro}</p>

        {/* Skills */}
        <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:20 }}>
          {member.skills.map((sk, i) => (
            <span key={i} style={{ padding:"3px 12px", borderRadius:20, fontSize:11, background:"rgba(0,245,160,0.08)", border:"1px solid rgba(0,245,160,0.2)", color:"#00f5a0" }}>{sk}</span>
          ))}
        </div>

        {/* Social */}
        <div style={{ display:"flex", gap:10 }}>
          {Object.entries(member.social).map(([platform, url]) => (
            <a key={platform} href={url} style={{
              width:32, height:32, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center",
              background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)",
              color:"rgba(255,255,255,0.5)", fontSize:14, textDecoration:"none", transition:"all 0.2s",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(0,245,160,0.4)"; e.currentTarget.style.color="#00f5a0"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"; e.currentTarget.style.color="rgba(255,255,255,0.5)"; }}
            >
              {platform==="github" ? "⌥" : platform==="linkedin" ? "in" : "𝕏"}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN COMPONENT ─── */
export default function Landing() {
  const [scrollY, setScrollY] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(user => {
      setIsLoggedIn(!!user);
      setUserName(user?.displayName?.split(" ")[0] || user?.email?.split("@")[0] || "");
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const id = "pathai-styles";
    if (!document.getElementById(id)) {
      const style = document.createElement("style");
      style.id = id; style.textContent = STYLES;
      document.head.appendChild(style);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive:true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold:0.12 }
    );
    document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollTo = id => { document.getElementById(id)?.scrollIntoView({ behavior:"smooth" }); setMenuOpen(false); };
  const handleLogout = async () => { await signOut(auth); setMenuOpen(false); };
  const handleCTA = () => navigate(isLoggedIn ? "/dashboard" : "/auth");

  return (
    <div style={{ background:"var(--dark)", minHeight:"100vh", position:"relative" }}>
      <div className="noise-overlay"/>

      {/* NAVBAR */}
      <nav style={{
        position:"fixed", top:0, left:0, right:0, zIndex:50,
        display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"0 48px", height:68,
        background: scrollY>60 ? "rgba(3,6,8,0.88)" : "transparent",
        backdropFilter: scrollY>60 ? "blur(24px)" : "none",
        borderBottom: scrollY>60 ? "1px solid rgba(255,255,255,0.05)" : "none",
        transition:"all 0.35s ease",
      }}>
        <div onClick={handleCTA} style={{ fontFamily:"var(--brand-font)", fontWeight:800, fontSize:22, display:"flex", alignItems:"center", gap:4, cursor:"pointer" }}>
          <span style={{ color:"var(--neon)" }}>Path</span>
          <span>AI</span>
          <span style={{ fontSize:10, fontWeight:700, letterSpacing:"0.1em", padding:"3px 8px", borderRadius:100, marginLeft:6, background:"rgba(0,245,160,0.1)", color:"var(--neon)", border:"1px solid rgba(0,245,160,0.25)" }}>BETA</span>
        </div>

        <div style={{ display:"flex", gap:28 }} className="hide-mobile">
          {navLinks.map(n => (
            <button key={n.id} onClick={() => scrollTo(n.id)} style={{ background:"none", border:"none", cursor:"pointer", fontFamily:"var(--body-font)", fontWeight:400, fontSize:14, color:"var(--text-mid)", transition:"color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.color="var(--neon)"}
              onMouseLeave={e => e.currentTarget.style.color="var(--text-mid)"}
            >{n.label}</button>
          ))}
        </div>

        <div style={{ display:"flex", gap:10, alignItems:"center" }} className="hide-mobile">
          {isLoggedIn ? (
            <>
              <span style={{ fontSize:13, color:"rgba(255,255,255,0.5)" }}>Hi, {userName} 👋</span>
              <button className="btn-primary" style={{ padding:"9px 22px", fontSize:14 }} onClick={() => navigate("/dashboard")}>Dashboard →</button>
              <button className="btn-outline" style={{ padding:"9px 22px", fontSize:14 }} onClick={handleLogout}>Log Out</button>
            </>
          ) : (
            <>
              <button className="btn-outline" style={{ padding:"9px 22px", fontSize:14 }} onClick={() => navigate("/auth")}>Log In</button>
              <button className="btn-primary" style={{ padding:"9px 22px", fontSize:14 }} onClick={() => navigate("/auth")}>Get Started Free</button>
            </>
          )}
        </div>

        <button onClick={() => setMenuOpen(!menuOpen)} style={{ background:"none", border:"none", cursor:"pointer", display:"none", flexDirection:"column", gap:5 }} className="hamburger-btn">
          {[0,1,2].map(i => <span key={i} style={{ display:"block", height:1.5, width:24, background:menuOpen?"var(--neon)":"rgba(255,255,255,0.6)", transform:menuOpen&&i===0?"rotate(45deg) translate(4px,4px)":menuOpen&&i===2?"rotate(-45deg) translate(4px,-4px)":"none", opacity:menuOpen&&i===1?0:1, transition:"all 0.3s", borderRadius:2 }}/>)}
        </button>
      </nav>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div style={{ position:"fixed", inset:0, zIndex:45, background:"rgba(3,6,8,0.97)", backdropFilter:"blur(24px)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:32 }}>
          {navLinks.map(n => <button key={n.id} onClick={() => scrollTo(n.id)} style={{ background:"none", border:"none", cursor:"pointer", fontFamily:"var(--brand-font)", fontWeight:700, fontSize:28, color:"#fff" }}>{n.label}</button>)}
          {isLoggedIn ? (
            <>
              <button className="btn-primary" onClick={() => { navigate("/dashboard"); setMenuOpen(false); }}>Dashboard →</button>
              <button className="btn-outline" onClick={handleLogout}>Log Out</button>
            </>
          ) : (
            <button className="btn-primary" onClick={() => { navigate("/auth"); setMenuOpen(false); }}>Get Started Free</button>
          )}
        </div>
      )}

      {/* HERO */}
      <section style={{ position:"relative", minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden" }}>
        <HeroCanvas/>
        <div style={{ position:"absolute", inset:0, pointerEvents:"none", background:"radial-gradient(ellipse 70% 60% at 50% 55%, rgba(0,245,160,0.07) 0%, transparent 65%)" }}/>
        <div style={{ position:"absolute", inset:0, pointerEvents:"none", backgroundImage:"linear-gradient(rgba(0,245,160,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,160,0.04) 1px, transparent 1px)", backgroundSize:"80px 80px", maskImage:"radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)" }}/>

        <div style={{ position:"relative", zIndex:10, textAlign:"center", padding:"0 24px", maxWidth:900, margin:"0 auto", paddingTop:80 }}>
          <div className="animate-fade-up fade-in-1" style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"8px 18px", borderRadius:100, fontSize:12, fontWeight:600, background:"rgba(0,245,160,0.08)", border:"1px solid rgba(0,245,160,0.2)", color:"var(--neon)", marginBottom:28, letterSpacing:"0.04em" }}>
            <span style={{ animation:"pulseGlow 2s infinite" }}>●</span>
            AI-Powered Career Platform for Students & Freshers
          </div>

          <h1 className="animate-fade-up fade-in-2" style={{ fontFamily:"var(--brand-font)", fontWeight:800, fontSize:"clamp(42px,7vw,82px)", lineHeight:1.08, marginBottom:24, letterSpacing:"-0.02em" }}>
            Design Your Career<br/>
            <span className="animated-gradient">With AI Intelligence</span>
          </h1>

          <p className="animate-fade-up fade-in-3" style={{ fontSize:"clamp(16px,2vw,19px)", lineHeight:1.7, marginBottom:40, color:"var(--text-dim)", maxWidth:580, margin:"0 auto 40px", fontWeight:300 }}>
            Upload your resume, answer a 5-minute quiz, and receive a fully{" "}
            <em style={{ color:"var(--text-mid)", fontStyle:"normal" }}>personalized learning roadmap</em>{" "}
            — built by AI, tailored to your exact goals.
          </p>

          <div className="animate-fade-up fade-in-4" style={{ display:"flex", gap:14, justifyContent:"center", flexWrap:"wrap", marginBottom:72 }}>
            <button className="btn-primary" onClick={handleCTA}>{isLoggedIn ? "Continue Learning →" : "Start for Free — It's Fast →"}</button>
            <button className="btn-outline" onClick={() => scrollTo("how")}><span style={{ fontSize:16 }}>▶</span> How it Works</button>
          </div>

          <div className="animate-fade-up fade-in-5" style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:0, borderTop:"1px solid rgba(255,255,255,0.06)", paddingTop:40 }}>
            {stats.map((s,i) => (
              <div key={i} style={{ textAlign:"center", padding:"0 12px", borderRight:i<3?"1px solid rgba(255,255,255,0.06)":"none" }}>
                <div style={{ fontFamily:"var(--brand-font)", fontWeight:800, fontSize:32, background:"linear-gradient(135deg,#00f5a0,#00d9f5)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>{s.value}</div>
                <div style={{ fontSize:12, color:"var(--text-dim)", marginTop:4, letterSpacing:"0.05em" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ position:"absolute", bottom:36, left:"50%", animation:"float 2.5s ease-in-out infinite", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
          <div style={{ fontSize:10, color:"rgba(255,255,255,0.2)", letterSpacing:"0.15em" }}>SCROLL</div>
          <div style={{ width:1, height:36, background:"linear-gradient(to bottom, rgba(0,245,160,0.5), transparent)" }}/>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{ padding:"120px 48px", maxWidth:1200, margin:"0 auto" }}>
        <div className="reveal" style={{ textAlign:"center", marginBottom:72 }}>
          <p style={{ fontSize:11, fontWeight:700, letterSpacing:"0.25em", color:"var(--neon)", marginBottom:14 }}>FEATURES</p>
          <h2 style={{ fontFamily:"var(--brand-font)", fontWeight:800, fontSize:"clamp(32px,4.5vw,54px)", lineHeight:1.1, marginBottom:18 }}>
            Everything you need to{" "}<span className="gradient-text">accelerate</span>
          </h2>
          <p style={{ color:"var(--text-dim)", fontSize:17, maxWidth:480, margin:"0 auto", lineHeight:1.7, fontWeight:300 }}>
            AI-powered tools that transform your entire career journey — from zero to hired.
          </p>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:16 }}>
          {features.map((f,i) => <FeatureCard key={i} feature={f} delay={i}/>)}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" style={{ padding:"120px 48px", background:"linear-gradient(180deg, transparent 0%, rgba(0,245,160,0.02) 50%, transparent 100%)" }}>
        <div style={{ maxWidth:1000, margin:"0 auto" }}>
          <div className="reveal" style={{ textAlign:"center", marginBottom:80 }}>
            <p style={{ fontSize:11, fontWeight:700, letterSpacing:"0.25em", color:"var(--neon)", marginBottom:14 }}>HOW IT WORKS</p>
            <h2 style={{ fontFamily:"var(--brand-font)", fontWeight:800, fontSize:"clamp(32px,4.5vw,54px)", lineHeight:1.1 }}>
              From zero to roadmap in <span className="gradient-text">4 steps</span>
            </h2>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))", gap:24 }}>
            {steps.map((s,i) => (
              <div key={i} className={`reveal reveal-delay-${i+1}`} style={{ display:"flex", gap:20, alignItems:"flex-start", padding:"28px 28px", borderRadius:20, border:"1px solid rgba(255,255,255,0.06)", background:"rgba(255,255,255,0.02)", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:-20, right:-20, fontSize:80, opacity:0.05 }}>{s.icon}</div>
                <div style={{ fontFamily:"var(--brand-font)", fontWeight:800, fontSize:44, background:"linear-gradient(135deg,#00f5a0,#00d9f5)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", lineHeight:1, flexShrink:0 }}>{s.num}</div>
                <div>
                  <div style={{ fontSize:24, marginBottom:8 }}>{s.icon}</div>
                  <h3 style={{ fontFamily:"var(--brand-font)", fontWeight:700, fontSize:18, marginBottom:8 }}>{s.title}</h3>
                  <p style={{ color:"var(--text-dim)", lineHeight:1.65, fontSize:14, fontWeight:300 }}>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI SECTION */}
      <section id="ai" style={{ padding:"120px 48px" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div className="reveal" style={{ textAlign:"center", marginBottom:72 }}>
            <p style={{ fontSize:11, fontWeight:700, letterSpacing:"0.25em", color:"var(--neon)", marginBottom:14 }}>AI INTEGRATION</p>
            <h2 style={{ fontFamily:"var(--brand-font)", fontWeight:800, fontSize:"clamp(32px,4.5vw,54px)", lineHeight:1.1, marginBottom:18 }}>
              Real AI, <span className="gradient-text">real results</span>
            </h2>
            <p style={{ color:"var(--text-dim)", fontSize:17, maxWidth:500, margin:"0 auto", lineHeight:1.7, fontWeight:300 }}>
              Experience PathAI's career assistant live — ask anything, get personalized guidance instantly.
            </p>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:40, alignItems:"center" }}>
            <div className="reveal">
              <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
                {aiFeatures.map((f,i) => (
                  <div key={i} style={{ display:"flex", gap:16, alignItems:"flex-start", padding:"20px", borderRadius:16, background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", transition:"all 0.3s" }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(0,245,160,0.25)"; e.currentTarget.style.background="rgba(0,245,160,0.04)"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.07)"; e.currentTarget.style.background="rgba(255,255,255,0.03)"; }}
                  >
                    <div style={{ fontSize:28, flexShrink:0 }}>{f.icon}</div>
                    <div>
                      <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:16, marginBottom:6 }}>{f.title}</h3>
                      <p style={{ color:"rgba(255,255,255,0.45)", fontSize:14, lineHeight:1.6 }}>{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="reveal reveal-delay-2">
              <AIChatDemo/>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <AboutSection navigate={navigate} isLoggedIn={isLoggedIn}/>

      {/* TESTIMONIALS */}
      <section id="reviews" style={{ padding:"120px 48px" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div className="reveal" style={{ textAlign:"center", marginBottom:72 }}>
            <p style={{ fontSize:11, fontWeight:700, letterSpacing:"0.25em", color:"var(--neon)", marginBottom:14 }}>STUDENT STORIES</p>
            <h2 style={{ fontFamily:"var(--brand-font)", fontWeight:800, fontSize:"clamp(32px,4.5vw,54px)", lineHeight:1.1 }}>
              Real results, <span className="gradient-text">real careers</span>
            </h2>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:20 }}>
            {testimonials.map((t,i) => <TestimonialCard key={i} data={t} delay={i}/>)}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding:"100px 48px", textAlign:"center", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", inset:0, pointerEvents:"none", background:"radial-gradient(ellipse 55% 70% at 50% 50%, rgba(0,245,160,0.06) 0%, transparent 70%)" }}/>
        <div className="reveal" style={{ position:"relative", zIndex:2, maxWidth:680, margin:"0 auto" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"7px 16px", borderRadius:100, fontSize:11, fontWeight:700, letterSpacing:"0.1em", background:"rgba(0,245,160,0.08)", border:"1px solid rgba(0,245,160,0.2)", color:"var(--neon)", marginBottom:28 }}>
            FREE TO START — NO CREDIT CARD
          </div>
          <h2 style={{ fontFamily:"var(--brand-font)", fontWeight:800, fontSize:"clamp(36px,5.5vw,64px)", lineHeight:1.08, marginBottom:20 }}>
            Your career starts<br/><span className="gradient-text">right here, right now.</span>
          </h2>
          <p style={{ color:"var(--text-dim)", fontSize:17, marginBottom:44, lineHeight:1.7, fontWeight:300 }}>
            Thousands of students are already building their futures with AI. Join them — it only takes 2 minutes.
          </p>
          <button className="btn-primary" style={{ fontSize:16, padding:"16px 40px" }} onClick={handleCTA}>
            {isLoggedIn ? "Go to Dashboard →" : "Create Your Free Account →"}
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop:"1px solid rgba(255,255,255,0.05)", padding:"32px 48px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:16, color:"rgba(255,255,255,0.3)" }}>
        <div style={{ fontFamily:"var(--brand-font)", fontWeight:800, fontSize:18 }}>
          <span style={{ color:"var(--neon)" }}>Path</span><span style={{ color:"#fff" }}>AI</span>
        </div>
        <p style={{ fontSize:13 }}>© 2025 PathAI. Built with ❤️ for students.</p>
        <div style={{ display:"flex", gap:24, fontSize:13 }}>
          {["Privacy","Terms","Contact"].map(l => (
            <a key={l} href="#" style={{ color:"rgba(255,255,255,0.3)", textDecoration:"none", transition:"color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.color="var(--neon)"}
              onMouseLeave={e => e.currentTarget.style.color="rgba(255,255,255,0.3)"}
            >{l}</a>
          ))}
        </div>
      </footer>
    </div>
  );
}

/* ─── SUB COMPONENTS ─── */
function FeatureCard({ feature, delay }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div className={`card-glass reveal reveal-delay-${(delay%6)+1}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ padding:"28px 24px", cursor:"default", borderColor:hovered?"rgba(0,245,160,0.22)":"rgba(255,255,255,0.07)", transform:hovered?"translateY(-8px)":"none", boxShadow:hovered?"0 24px 60px rgba(0,245,160,0.07)":"none", transition:"all 0.35s cubic-bezier(0.23,1,0.32,1)" }}
    >
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:18 }}>
        <div style={{ fontSize:32, width:56, height:56, borderRadius:14, background:"rgba(0,245,160,0.07)", border:"1px solid rgba(0,245,160,0.1)", display:"flex", alignItems:"center", justifyContent:"center" }}>{feature.icon}</div>
        <span className="tag-badge">{feature.tag}</span>
      </div>
      <h3 style={{ fontFamily:"var(--brand-font)", fontWeight:700, fontSize:17, marginBottom:8 }}>{feature.title}</h3>
      <p style={{ fontSize:13, lineHeight:1.7, color:"var(--text-dim)", fontWeight:300 }}>{feature.desc}</p>
      <div style={{ marginTop:18, display:"flex", alignItems:"center", gap:6, fontSize:13, color:"var(--neon)", fontWeight:600, opacity:hovered?1:0, transform:hovered?"translateX(0)":"translateX(-8px)", transition:"all 0.3s ease" }}>
        Explore <span>→</span>
      </div>
    </div>
  );
}

function TestimonialCard({ data, delay }) {
  return (
    <div className={`card-glass reveal reveal-delay-${(delay%4)+1}`} style={{ padding:"28px 24px" }}>
      <div style={{ display:"flex", gap:3, marginBottom:16 }}>
        {[...Array(5)].map((_,i) => <span key={i} style={{ color:"var(--neon)", fontSize:13 }}>★</span>)}
      </div>
      <p style={{ fontSize:14, lineHeight:1.75, color:"var(--text-mid)", marginBottom:24, fontWeight:300, fontStyle:"italic" }}>"{data.text}"</p>
      <div style={{ display:"flex", alignItems:"center", gap:12, borderTop:"1px solid rgba(255,255,255,0.06)", paddingTop:18 }}>
        <div style={{ width:40, height:40, borderRadius:"50%", background:"linear-gradient(135deg,rgba(0,245,160,0.2),rgba(0,217,245,0.2))", border:"1px solid rgba(0,245,160,0.25)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:"var(--neon)", fontFamily:"var(--brand-font)" }}>{data.avatar}</div>
        <div>
          <div style={{ fontFamily:"var(--brand-font)", fontWeight:700, fontSize:14 }}>{data.name}</div>
          <div style={{ fontSize:12, color:"var(--text-dim)", marginTop:2 }}>{data.role}</div>
        </div>
      </div>
    </div>
  );
}