// src/pages/Profile/Profile.jsx
// ╔══════════════════════════════════════════════════════════════════╗
// ║  PathAI — Ultra Premium Profile  •  Groq AI + 3D + ATS v3.0   ║
// ╚══════════════════════════════════════════════════════════════════╝

import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { doc, setDoc } from "firebase/firestore";
import { db, auth } from "../../firebase";
import { extractTextFromPDF, parseResumeLocally } from "../../utils/pdfExtract";

// ─────────────────────────────────────────────
// GROQ AI ANALYSIS
// ─────────────────────────────────────────────
async function analyzeResumeWithGroq(resumeText) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) throw new Error("Groq API key missing");

  const prompt = `You are an expert career counselor and ATS specialist. Analyze this resume and return ONLY a valid JSON object with NO extra text, NO markdown, NO backticks.

Resume Text:
${resumeText.slice(0, 3000)}

Return this exact JSON structure:
{
  "name": "full name from resume",
  "phone": "phone number or empty string",
  "city": "city or location or empty string",
  "email": "email or empty string",
  "skills": ["skill1", "skill2", "skill3"],
  "topSkills": ["top3skill1", "top3skill2", "top3skill3"],
  "experience": ["job title at company (year-year)", "..."],
  "education": ["degree from college (year)", "..."],
  "summary": "2-3 line professional summary of this person",
  "aiBio": "compelling 3-line professional bio written in first person",
  "atsScore": 72,
  "atsTips": ["specific tip 1 to improve ATS score", "specific tip 2", "specific tip 3"],
  "jobMatches": [
    {"title": "Job Role 1", "match": 88, "reason": "why this matches"},
    {"title": "Job Role 2", "match": 75, "reason": "why this matches"},
    {"title": "Job Role 3", "match": 65, "reason": "why this matches"}
  ],
  "skillGaps": ["missing skill 1", "missing skill 2", "missing skill 3"],
  "salaryRange": "₹X - ₹Y LPA",
  "careerGoalSuggestion": "best career goal for this person",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "skillLevels": {
    "technical": 70,
    "communication": 60,
    "leadership": 40,
    "problemSolving": 75,
    "creativity": 55,
    "teamwork": 80
  }
}`;

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama3-70b-8192",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1500,
      temperature: 0.3,
    }),
  });

  if (!res.ok) throw new Error(`Groq API error: ${res.status}`);
  const data = await res.json();
  const text = data.choices[0]?.message?.content || "{}";

  // Safe JSON parse
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

// ─────────────────────────────────────────────
// 3D PARTICLE BACKGROUND
// ─────────────────────────────────────────────
function ParticleBG() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W = canvas.width  = window.innerWidth;
    let H = canvas.height = window.innerHeight;

    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      z: Math.random() * 500 + 100,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      vz: Math.random() * 0.5 + 0.1,
      r: Math.random() * 2 + 0.5,
      hue: Math.random() > 0.6 ? 160 : 190,
    }));

    let mouse = { x: W / 2, y: H / 2 };
    const onMouse = e => { mouse.x = e.clientX; mouse.y = e.clientY; };
    window.addEventListener("mousemove", onMouse);

    let raf;
    const draw = () => {
      ctx.fillStyle = "rgba(3,6,8,0.18)";
      ctx.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2, fov = 500;

      particles.forEach(p => {
        p.z -= p.vz;
        p.x += p.vx + (mouse.x - W/2) * 0.0002;
        p.y += p.vy + (mouse.y - H/2) * 0.0002;
        if (p.z <= 0) p.z = 600;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

        const scale = fov / (fov + p.z);
        const px = (p.x - cx) * scale + cx;
        const py = (p.y - cy) * scale + cy;
        const pr = p.r * scale * 2.5;
        const alpha = Math.min(0.8, scale * 1.2);

        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 100%, 65%, ${alpha})`;
        ctx.fill();

        // Connecting lines
        particles.forEach(p2 => {
          const s2 = fov / (fov + p2.z);
          const px2 = (p2.x - cx) * s2 + cx;
          const py2 = (p2.y - cy) * s2 + cy;
          const d = Math.hypot(px - px2, py - py2);
          if (d < 90) {
            ctx.beginPath();
            ctx.moveTo(px, py); ctx.lineTo(px2, py2);
            ctx.strokeStyle = `hsla(160,100%,65%,${0.06 * (1 - d/90)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        });
      });
      raf = requestAnimationFrame(draw);
    };
    draw();

    const onResize = () => {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} style={{ position:"fixed", inset:0, zIndex:0, pointerEvents:"none" }}/>;
}

// ─────────────────────────────────────────────
// ATS SCORE RING
// ─────────────────────────────────────────────
function ATSRing({ score, size = 140 }) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? "#00f5a0" : score >= 60 ? "#fbbf24" : "#fb923c";

  return (
    <div style={{ position:"relative", width:size, height:size }}>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)", position:"absolute" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition:"stroke-dashoffset 1.5s cubic-bezier(0.34,1.56,0.64,1)", filter:`drop-shadow(0 0 8px ${color})` }}/>
      </svg>
      <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
        <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:28, color, lineHeight:1 }}>{score}</div>
        <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)", marginTop:3, letterSpacing:"0.1em" }}>ATS SCORE</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SKILL RADAR CHART (SVG)
// ─────────────────────────────────────────────
function SkillRadar({ levels }) {
  const size = 200, cx = 100, cy = 100, maxR = 75;
  const skills = [
    { key:"technical",      label:"Technical"    },
    { key:"communication",  label:"Comm."        },
    { key:"leadership",     label:"Leadership"   },
    { key:"problemSolving", label:"Problem Solv."},
    { key:"creativity",     label:"Creativity"   },
    { key:"teamwork",       label:"Teamwork"     },
  ];
  const n = skills.length;
  const angle = (i) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const point = (i, r) => ({
    x: cx + r * Math.cos(angle(i)),
    y: cy + r * Math.sin(angle(i)),
  });

  // Grid rings
  const rings = [0.25, 0.5, 0.75, 1];
  const dataPoints = skills.map((s, i) => {
    const val = (levels?.[s.key] || 0) / 100;
    return point(i, val * maxR);
  });
  const polygon = dataPoints.map(p => `${p.x},${p.y}`).join(" ");

  return (
    <svg width={size} height={size} style={{ overflow:"visible" }}>
      {/* Grid rings */}
      {rings.map((r, ri) => (
        <polygon key={ri}
          points={skills.map((_, i) => { const p = point(i, r * maxR); return `${p.x},${p.y}`; }).join(" ")}
          fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={1}/>
      ))}
      {/* Axes */}
      {skills.map((_, i) => {
        const p = point(i, maxR);
        return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="rgba(255,255,255,0.06)" strokeWidth={1}/>;
      })}
      {/* Data polygon */}
      <polygon points={polygon}
        fill="rgba(0,245,160,0.15)" stroke="#00f5a0" strokeWidth={2}
        style={{ filter:"drop-shadow(0 0 6px rgba(0,245,160,0.5))" }}/>
      {/* Data points */}
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={4} fill="#00f5a0"
          style={{ filter:"drop-shadow(0 0 4px #00f5a0)" }}/>
      ))}
      {/* Labels */}
      {skills.map((s, i) => {
        const p = point(i, maxR + 18);
        return (
          <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle"
            fill="rgba(255,255,255,0.5)" fontSize={9} fontFamily="'DM Sans',sans-serif">
            {s.label}
          </text>
        );
      })}
    </svg>
  );
}

// ─────────────────────────────────────────────
// SCANNING ANIMATION
// ─────────────────────────────────────────────
function ScanningScreen({ progress, statusText }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"60px 24px", textAlign:"center" }}>
      {/* 3D Resume icon with scan line */}
      <div style={{ position:"relative", width:120, height:150, marginBottom:32 }}>
        <div style={{
          width:"100%", height:"100%", borderRadius:16,
          background:"linear-gradient(135deg,rgba(0,245,160,0.08),rgba(0,217,245,0.08))",
          border:"1px solid rgba(0,245,160,0.25)",
          display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
          gap:8, padding:12,
          boxShadow:"0 20px 60px rgba(0,245,160,0.15)",
          animation:"float3d 3s ease-in-out infinite",
        }}>
          {[80,60,70,45,65].map((w,i) => (
            <div key={i} style={{ height:6, width:`${w}%`, borderRadius:3, background:"rgba(255,255,255,0.1)" }}/>
          ))}
          <div style={{ fontSize:28, marginTop:4 }}>📄</div>
        </div>
        {/* Scan line */}
        <div style={{
          position:"absolute", left:0, right:0, height:2,
          background:"linear-gradient(90deg,transparent,#00f5a0,transparent)",
          boxShadow:"0 0 12px #00f5a0",
          animation:"scanLine 1.5s ease-in-out infinite",
          top:0,
        }}/>
      </div>

      <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:22, marginBottom:8 }}>
        AI Resume Analysis
      </h3>
      <p style={{ color:"#00f5a0", fontSize:14, marginBottom:24, minHeight:20 }}>{statusText}</p>

      {/* Progress bar */}
      <div style={{ width:"100%", maxWidth:320, height:6, borderRadius:6, background:"rgba(255,255,255,0.06)", overflow:"hidden", marginBottom:12 }}>
        <div style={{
          height:"100%", borderRadius:6,
          background:"linear-gradient(90deg,#00f5a0,#00d9f5)",
          width:`${progress}%`,
          transition:"width 0.4s ease",
          boxShadow:"0 0 12px rgba(0,245,160,0.6)",
        }}/>
      </div>
      <div style={{ fontSize:12, color:"rgba(255,255,255,0.3)" }}>{progress}% complete</div>
    </div>
  );
}

// ─────────────────────────────────────────────
// TYPEWRITER
// ─────────────────────────────────────────────
function Typewriter({ text, speed = 25 }) {
  const [displayed, setDisplayed] = useState("");
  useEffect(() => {
    setDisplayed("");
    let i = 0;
    const t = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(t);
    }, speed);
    return () => clearInterval(t);
  }, [text]);
  return <span>{displayed}<span style={{ animation:"blink 1s infinite", color:"#00f5a0" }}>|</span></span>;
}

// ─────────────────────────────────────────────
// SKILL CHIP
// ─────────────────────────────────────────────
function SkillChip({ skill, onRemove, color = "#00f5a0" }) {
  return (
    <span style={{
      display:"inline-flex", alignItems:"center", gap:6,
      padding:"5px 12px", borderRadius:20, margin:4,
      background:`rgba(0,245,160,0.1)`, border:`1px solid rgba(0,245,160,0.25)`,
      color, fontSize:13, animation:"chipPop 0.3s cubic-bezier(0.34,1.56,0.64,1)",
    }}>
      {skill}
      {onRemove && (
        <span onClick={() => onRemove(skill)} style={{ cursor:"pointer", opacity:0.5, fontSize:14, lineHeight:1 }}
          onMouseEnter={e => e.target.style.opacity = 1}
          onMouseLeave={e => e.target.style.opacity = 0.5}>×</span>
      )}
    </span>
  );
}

// ─────────────────────────────────────────────
// JOB MATCH CARD
// ─────────────────────────────────────────────
function JobMatchCard({ job, index }) {
  const color = job.match >= 80 ? "#00f5a0" : job.match >= 70 ? "#00d9f5" : "#fbbf24";
  return (
    <div style={{
      padding:"16px 18px", borderRadius:16,
      background:"rgba(255,255,255,0.025)", border:`1px solid ${color}20`,
      display:"flex", alignItems:"center", gap:16,
      animation:`fadeSlideUp 0.4s ease ${index * 0.1}s both`,
      transition:"all 0.3s",
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = color + "45"; e.currentTarget.style.transform = "translateX(4px)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = color + "20"; e.currentTarget.style.transform = "translateX(0)"; }}
    >
      <div style={{ width:52, height:52, borderRadius:14, background:`${color}15`, border:`1px solid ${color}30`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
        <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:16, color }}>{job.match}%</div>
      </div>
      <div style={{ flex:1 }}>
        <div style={{ fontWeight:700, fontSize:14, color:"rgba(255,255,255,0.9)", marginBottom:3 }}>{job.title}</div>
        <div style={{ fontSize:12, color:"rgba(255,255,255,0.35)" }}>{job.reason}</div>
      </div>
      <div style={{ width:60, height:4, borderRadius:4, background:"rgba(255,255,255,0.06)", overflow:"hidden", flexShrink:0 }}>
        <div style={{ height:"100%", width:`${job.match}%`, background:`linear-gradient(90deg,${color},${color}99)`, borderRadius:4 }}/>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// MINI CHAT
// ─────────────────────────────────────────────
function ProfileChat({ aiData }) {
  const [messages, setMessages] = useState([
    { role:"ai", text:"Namaste! Main tumhara resume expert hoon. Resume ke baare mein kuch bhi puchho! 🎯" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role:"user", text:userMsg }]);
    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GROQ_API_KEY;
      const context = `Resume context: Skills: ${aiData?.skills?.join(", ")}. ATS Score: ${aiData?.atsScore}. Job matches: ${aiData?.jobMatches?.map(j=>j.title).join(", ")}. Skill gaps: ${aiData?.skillGaps?.join(", ")}.`;

      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method:"POST",
        headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${apiKey}` },
        body: JSON.stringify({
          model:"llama3-70b-8192",
          messages:[
            { role:"system", content:`You are a helpful career advisor. ${context} Answer in Hinglish (mix of Hindi and English). Keep answers concise (2-3 lines max).` },
            ...messages.filter(m=>m.role!=="ai"||messages.indexOf(m)===0).map(m=>({ role:m.role==="ai"?"assistant":"user", content:m.text })),
            { role:"user", content:userMsg }
          ],
          max_tokens:200, temperature:0.7,
        }),
      });
      const data = await res.json();
      const reply = data.choices[0]?.message?.content || "Kuch samajh nahi aaya, dobara puchho!";
      setMessages(prev => [...prev, { role:"ai", text:reply }]);
    } catch {
      setMessages(prev => [...prev, { role:"ai", text:"Sorry, abhi AI available nahi hai. Thodi der baad try karo." }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", height:320 }}>
      <div style={{ flex:1, overflowY:"auto", display:"flex", flexDirection:"column", gap:10, marginBottom:12, paddingRight:4 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display:"flex", justifyContent:m.role==="user"?"flex-end":"flex-start" }}>
            <div style={{
              maxWidth:"80%", padding:"10px 14px", borderRadius:14, fontSize:13, lineHeight:1.5,
              background: m.role==="user" ? "linear-gradient(135deg,rgba(0,245,160,0.2),rgba(0,217,245,0.15))" : "rgba(255,255,255,0.04)",
              border: m.role==="user" ? "1px solid rgba(0,245,160,0.3)" : "1px solid rgba(255,255,255,0.07)",
              color: m.role==="user" ? "#00f5a0" : "rgba(255,255,255,0.78)",
              borderBottomRightRadius: m.role==="user" ? 4 : 14,
              borderBottomLeftRadius: m.role==="ai" ? 4 : 14,
            }}>{m.text}</div>
          </div>
        ))}
        {loading && (
          <div style={{ display:"flex", justifyContent:"flex-start" }}>
            <div style={{ padding:"10px 16px", borderRadius:14, background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)", fontSize:20 }}>
              <span style={{ animation:"wave 1s ease infinite", display:"inline-block" }}>●</span>
              <span style={{ animation:"wave 1s ease 0.15s infinite", display:"inline-block" }}>●</span>
              <span style={{ animation:"wave 1s ease 0.3s infinite", display:"inline-block" }}>●</span>
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>
      <div style={{ display:"flex", gap:10 }}>
        <input value={input} onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&send()}
          placeholder="Resume ke baare mein kuch bhi puchho..."
          style={{ flex:1, background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:12, padding:"10px 14px", color:"#fff", fontSize:13, outline:"none", fontFamily:"'DM Sans',sans-serif" }}/>
        <button onClick={send} disabled={loading} style={{ padding:"10px 18px", borderRadius:12, background:"linear-gradient(135deg,#00f5a0,#00d9f5)", color:"#030608", border:"none", cursor:"pointer", fontWeight:700, fontSize:13, opacity:loading?0.6:1 }}>
          Send
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// CSS
// ─────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;800&family=DM+Sans:wght@400;500;600&display=swap');

* { box-sizing:border-box; margin:0; padding:0; }
::-webkit-scrollbar { width:4px; }
::-webkit-scrollbar-thumb { background:rgba(0,245,160,0.3); border-radius:2px; }

@keyframes float3d    { 0%,100%{transform:translateY(0) rotateX(0deg) rotateY(0deg)} 33%{transform:translateY(-8px) rotateX(3deg) rotateY(5deg)} 66%{transform:translateY(-4px) rotateX(-2deg) rotateY(-3deg)} }
@keyframes scanLine   { 0%{top:0;opacity:1} 100%{top:100%;opacity:0} }
@keyframes fadeSlideUp{ from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
@keyframes chipPop    { 0%{transform:scale(0.7);opacity:0} 70%{transform:scale(1.1)} 100%{transform:scale(1);opacity:1} }
@keyframes glow-pulse { 0%,100%{box-shadow:0 0 20px rgba(0,245,160,0.1)} 50%{box-shadow:0 0 50px rgba(0,245,160,0.35)} }
@keyframes shimmer    { 0%{background-position:200% center} 100%{background-position:-200% center} }
@keyframes blink      { 0%,100%{opacity:1} 50%{opacity:0} }
@keyframes wave       { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
@keyframes spin       { to{transform:rotate(360deg)} }
@keyframes confetti-fall { 0%{transform:translateY(-10px) rotate(0deg);opacity:1} 100%{transform:translateY(100vh) rotate(720deg);opacity:0} }
@keyframes step-enter { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
@keyframes orb-drift  { 0%,100%{transform:translate(0,0)} 50%{transform:translate(20px,-15px)} }

.pro-card {
  background: rgba(255,255,255,0.028);
  border: 1px solid rgba(255,255,255,0.075);
  border-radius: 24px;
  padding: 28px;
  backdrop-filter: blur(12px);
  position: relative;
  overflow: hidden;
  transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s;
}
.pro-card::before {
  content:''; position:absolute; inset:0; border-radius:24px;
  background:linear-gradient(135deg,rgba(255,255,255,0.04) 0%,transparent 60%);
  pointer-events:none;
}
.pro-card:hover {
  border-color: rgba(0,245,160,0.2);
  transform: translateY(-2px);
  box-shadow: 0 20px 60px rgba(0,0,0,0.3), 0 0 30px rgba(0,245,160,0.05);
}
.pro-input {
  width:100%; background:rgba(255,255,255,0.04);
  border:1px solid rgba(255,255,255,0.1); border-radius:12px;
  padding:12px 16px; color:#fff;
  font-family:'DM Sans',sans-serif; font-size:14px; outline:none;
  transition:border-color 0.2s, box-shadow 0.2s;
}
.pro-input:focus { border-color:rgba(0,245,160,0.45)!important; box-shadow:0 0 0 3px rgba(0,245,160,0.07)!important; }
.pro-input::placeholder { color:rgba(255,255,255,0.2); }
.shimmer-text {
  background:linear-gradient(90deg,#00f5a0,#00d9f5,#a78bfa,#00f5a0);
  background-size:400%; -webkit-background-clip:text; -webkit-text-fill-color:transparent;
  animation:shimmer 4s linear infinite;
}
.step-content { animation:step-enter 0.4s ease both; }
.tab-pill { padding:8px 18px; border-radius:50px; border:1px solid rgba(255,255,255,0.09); background:transparent; color:rgba(255,255,255,0.38); font-size:13px; cursor:pointer; transition:all 0.2s; font-family:'DM Sans',sans-serif; white-space:nowrap; }
.tab-pill.active { background:rgba(0,245,160,0.12); border-color:rgba(0,245,160,0.35); color:#00f5a0; box-shadow:0 0 20px rgba(0,245,160,0.12); }
.tab-pill:hover:not(.active) { color:rgba(255,255,255,0.7); border-color:rgba(255,255,255,0.15); }
`;

// ─────────────────────────────────────────────
// CONFETTI
// ─────────────────────────────────────────────
function Confetti() {
  const pieces = Array.from({ length: 40 }, (_, i) => ({
    x: Math.random() * 100,
    delay: Math.random() * 2,
    dur: 2 + Math.random() * 2,
    color: ["#00f5a0","#00d9f5","#fbbf24","#f472b6","#a78bfa"][Math.floor(Math.random()*5)],
    size: 6 + Math.random() * 8,
  }));

  return (
    <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:9999 }}>
      {pieces.map((p,i) => (
        <div key={i} style={{
          position:"absolute", top:-20, left:`${p.x}%`,
          width:p.size, height:p.size, borderRadius:Math.random()>0.5?"50%":2,
          background:p.color,
          animation:`confetti-fall ${p.dur}s ${p.delay}s ease forwards`,
        }}/>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
export default function Profile() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const user = auth.currentUser;

  // Steps: 1=upload, 2=scanning, 3=review, 4=done
  const [step, setStep] = useState(1);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStatus, setScanStatus] = useState("");
  const [activeTab, setActiveTab] = useState("profile");

  const [form, setForm] = useState({
    name: user?.displayName || "",
    phone: "", city: "", email: user?.email || "",
    goal: "", currentStatus: "student",
    linkedin: "", github: "", portfolio: "",
    bio: "",
  });

  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [aiData, setAiData] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [bioGenerated, setBioGenerated] = useState(false);

  const goals = [
    "💻 Software Developer banna chahta hoon",
    "📊 Data Scientist / AI / ML",
    "🎨 UI/UX Designer",
    "📱 Mobile App Developer",
    "🚀 Startup / Entrepreneur",
    "🏛️ Government Job / UPSC",
    "🤔 Abhi confused hoon",
  ];

  const statuses = [
    { value:"student",   label:"🎓 Student"    },
    { value:"fresher",   label:"💼 Fresher"    },
    { value:"working",   label:"🏢 Working Pro" },
    { value:"jobseeker", label:"🔍 Job Seeker"  },
  ];

  // ── Scanning simulation ──
  const runScan = useCallback(async (text) => {
    setStep(2);
    const steps = [
      [10, "Resume text extract ho raha hai..."],
      [25, "Skills identify kar raha hai..."],
      [45, "Experience aur education parse kar raha hai..."],
      [60, "ATS score calculate kar raha hai..."],
      [78, "Job matches dhundh raha hai..."],
      [90, "AI insights generate kar raha hai..."],
      [100, "Analysis complete! ✨"],
    ];
    for (const [prog, status] of steps) {
      setScanProgress(prog);
      setScanStatus(status);
      await new Promise(r => setTimeout(r, 500));
    }
  }, []);

  // ── File handle ──
  const handleFile = async (file) => {
    if (!file || file.type !== "application/pdf") { setError("Sirf PDF file upload karo."); return; }
    setResumeFile(file); setError("");

    try {
      const text = await extractTextFromPDF(file);
      // Start scan animation
      const scanPromise = runScan(text);
      // Call Groq AI
      let parsed;
      try {
        parsed = await analyzeResumeWithGroq(text);
      } catch {
        // Fallback to local parsing
        const local = parseResumeLocally(text);
        parsed = {
          name: local.name || "", phone: local.phone || "", city: "",
          email: local.email || "", skills: local.skills || [],
          experience: local.experience || [], education: local.education || [],
          summary: local.summary || "", aiBio: local.summary || "",
          atsScore: 60, atsTips: ["Add more keywords", "Quantify achievements", "Add summary section"],
          jobMatches: [{ title:"Software Developer", match:75, reason:"Good technical skills" }],
          skillGaps: ["Docker", "AWS", "System Design"],
          salaryRange: "₹4 - ₹8 LPA", careerGoalSuggestion: goals[0],
          strengths: ["Technical skills", "Problem solving"],
          skillLevels: { technical:65, communication:55, leadership:40, problemSolving:70, creativity:50, teamwork:65 },
          topSkills: local.skills?.slice(0,3) || [],
        };
      }

      await scanPromise;
      await new Promise(r => setTimeout(r, 300));

      // Fill form
      setAiData(parsed);
      setForm(f => ({
        ...f,
        name: parsed.name || f.name,
        phone: parsed.phone || f.phone,
        city: parsed.city || f.city,
        email: parsed.email || f.email,
        goal: parsed.careerGoalSuggestion || f.goal,
        bio: parsed.aiBio || f.bio,
      }));
      setSkills(parsed.skills || []);
      setExperience(parsed.experience || []);
      setEducation(parsed.education || []);
      setStep(3);
    } catch (err) {
      setError("PDF analysis mein error aayi. Dobara try karo.");
      setStep(1);
    }
  };

  // ── Save ──
  const handleSave = async () => {
    if (!form.name.trim()) { setError("Naam zaroori hai."); setActiveTab("profile"); return; }
    setSaving(true);
    try {
      await setDoc(doc(db, "users", user.uid), {
        ...form, skills, experience, education,
        summary: aiData?.summary || "",
        atsScore: aiData?.atsScore || 0,
        jobMatches: aiData?.jobMatches || [],
        skillGaps: aiData?.skillGaps || [],
        skillLevels: aiData?.skillLevels || {},
        resumeUploaded: !!resumeFile,
        profileComplete: true,
        createdAt: new Date().toISOString(),
        uid: user.uid, email: user.email,
      });
      setShowConfetti(true);
      setStep(4);
      setTimeout(() => navigate("/quiz"), 3000);
    } catch { setError("Save nahi ho saka. Dobara try karo."); }
    finally { setSaving(false); }
  };

  // ── Add/remove skill ──
  const addSkill = () => {
    if (!newSkill.trim()) return;
    setSkills(s => [...s, newSkill.trim()]);
    setNewSkill("");
  };
  const removeSkill = (sk) => setSkills(s => s.filter(x => x !== sk));

  return (
    <div style={{ minHeight:"100vh", background:"#030608", color:"#fff", fontFamily:"'DM Sans',sans-serif", position:"relative", overflowX:"hidden" }}>
      <style>{CSS}</style>
      <ParticleBG/>
      {showConfetti && <Confetti/>}

      {/* Ambient glows */}
      <div style={{ position:"fixed", top:-200, left:-200, width:600, height:600, borderRadius:"50%", background:"radial-gradient(circle,rgba(0,245,160,0.04),transparent 70%)", pointerEvents:"none", animation:"orb-drift 10s ease-in-out infinite" }}/>
      <div style={{ position:"fixed", bottom:-200, right:-200, width:500, height:500, borderRadius:"50%", background:"radial-gradient(circle,rgba(0,217,245,0.04),transparent 70%)", pointerEvents:"none", animation:"orb-drift 12s ease-in-out infinite reverse" }}/>

      <div style={{ position:"relative", zIndex:10, maxWidth:780, margin:"0 auto", padding:"32px 16px 80px" }}>

        {/* ── HEADER ── */}
        <div style={{ textAlign:"center", marginBottom:40 }}>
          <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:22, marginBottom:20, cursor:"pointer" }} onClick={() => navigate("/")}>
            <span style={{ color:"#00f5a0" }}>Path</span>AI
          </div>

          {step !== 2 && step !== 4 && (
            <>
              <h1 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:"clamp(24px,5vw,36px)", marginBottom:10 }}>
                {step === 1 ? (
                  <>Apna <span className="shimmer-text">AI Profile</span> Banao</>
                ) : (
                  <>Resume <span className="shimmer-text">AI Analysis</span> ✨</>
                )}
              </h1>
              <p style={{ color:"rgba(255,255,255,0.4)", fontSize:15, marginBottom:24 }}>
                {step === 1 ? "Resume upload karo — AI sab kuch automatically fill karega" : "AI ne tera resume analyze kar liya — review aur edit karo"}
              </p>

              {/* Step indicator */}
              <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:0 }}>
                {[
                  { n:1, label:"Upload" },
                  { n:3, label:"Review" },
                ].map((s, i) => (
                  <div key={i} style={{ display:"flex", alignItems:"center" }}>
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
                      <div style={{
                        width:36, height:36, borderRadius:"50%",
                        background: step >= s.n ? "linear-gradient(135deg,#00f5a0,#00d9f5)" : "rgba(255,255,255,0.08)",
                        color: step >= s.n ? "#030608" : "rgba(255,255,255,0.35)",
                        display:"flex", alignItems:"center", justifyContent:"center",
                        fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:14,
                        boxShadow: step >= s.n ? "0 0 20px rgba(0,245,160,0.4)" : "none",
                        transition:"all 0.4s",
                      }}>
                        {step > s.n ? "✓" : i + 1}
                      </div>
                      <div style={{ fontSize:11, color: step >= s.n ? "#00f5a0" : "rgba(255,255,255,0.25)", fontWeight:600 }}>{s.label}</div>
                    </div>
                    {i < 1 && <div style={{ width:80, height:2, background: step >= 3 ? "linear-gradient(90deg,#00f5a0,#00d9f5)" : "rgba(255,255,255,0.08)", margin:"0 12px", marginBottom:20, transition:"all 0.4s" }}/>}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* ══════════ STEP 1 — UPLOAD ══════════ */}
        {step === 1 && (
          <div className="step-content">
            <div className="pro-card" style={{ animation:"glow-pulse 4s ease-in-out infinite" }}>
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
                onClick={() => fileRef.current?.click()}
                style={{
                  border:`2px dashed ${dragOver ? "#00f5a0" : "rgba(255,255,255,0.12)"}`,
                  borderRadius:20, padding:"52px 32px", textAlign:"center", cursor:"pointer",
                  background: dragOver ? "rgba(0,245,160,0.06)" : "rgba(255,255,255,0.01)",
                  transition:"all 0.3s",
                  position:"relative", overflow:"hidden",
                }}
              >
                <input ref={fileRef} type="file" accept=".pdf" style={{ display:"none" }} onChange={e => handleFile(e.target.files[0])}/>

                {/* 3D resume icon */}
                <div style={{ fontSize:64, marginBottom:16, display:"inline-block", animation:"float3d 4s ease-in-out infinite", filter:"drop-shadow(0 8px 24px rgba(0,245,160,0.3))" }}>📄</div>

                <h2 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:22, marginBottom:8 }}>
                  Resume Drop Karo
                </h2>
                <p style={{ color:"rgba(255,255,255,0.4)", fontSize:14, marginBottom:20 }}>
                  PDF upload karo — Groq AI automatically sab analyze karega
                </p>

                {/* Features */}
                <div style={{ display:"flex", flexWrap:"wrap", justifyContent:"center", gap:10, marginBottom:24 }}>
                  {["🤖 AI Auto-fill", "📊 ATS Score", "💼 Job Matches", "🎯 Skill Radar", "💡 Skill Gaps"].map((f,i) => (
                    <span key={i} style={{ fontSize:12, padding:"5px 13px", borderRadius:20, background:"rgba(0,245,160,0.08)", border:"1px solid rgba(0,245,160,0.2)", color:"#00f5a0" }}>{f}</span>
                  ))}
                </div>

                <div style={{ display:"inline-block", padding:"13px 36px", borderRadius:14, background:"linear-gradient(135deg,#00f5a0,#00d9f5)", color:"#030608", fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15 }}>
                  📁 File Select Karo
                </div>
                <p style={{ marginTop:12, fontSize:12, color:"rgba(255,255,255,0.25)" }}>ya drag & drop karo • Sirf PDF</p>
              </div>

              {error && (
                <div style={{ marginTop:16, padding:"10px 14px", borderRadius:12, background:"rgba(255,80,80,0.08)", border:"1px solid rgba(255,80,80,0.2)", fontSize:13, color:"#ff8080" }}>⚠️ {error}</div>
              )}

              {/* Skip option */}
              <div style={{ textAlign:"center", marginTop:20 }}>
                <button onClick={() => setStep(3)} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.35)", cursor:"pointer", fontSize:13, textDecoration:"underline" }}>
                  Resume nahi hai? Skip karke manually fill karo →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══════════ STEP 2 — SCANNING ══════════ */}
        {step === 2 && (
          <div className="pro-card step-content">
            <ScanningScreen progress={scanProgress} statusText={scanStatus}/>
          </div>
        )}

        {/* ══════════ STEP 3 — REVIEW ══════════ */}
        {step === 3 && (
          <div className="step-content" style={{ display:"flex", flexDirection:"column", gap:20 }}>

            {/* AI Summary Banner */}
            {aiData && (
              <div className="pro-card" style={{ background:"linear-gradient(135deg,rgba(0,245,160,0.06),rgba(0,217,245,0.04))", border:"1px solid rgba(0,245,160,0.2)", padding:24 }}>
                <div style={{ display:"flex", alignItems:"flex-start", gap:20, flexWrap:"wrap" }}>
                  <ATSRing score={aiData.atsScore || 0}/>
                  <div style={{ flex:1, minWidth:200 }}>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", letterSpacing:"0.12em", marginBottom:6 }}>AI ANALYSIS COMPLETE</div>
                    <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:20, marginBottom:6 }}>
                      {aiData.atsScore >= 80 ? "🎉 Excellent Resume!" : aiData.atsScore >= 60 ? "✅ Good Resume" : "⚠️ Needs Improvement"}
                    </h3>
                    <p style={{ fontSize:13, color:"rgba(255,255,255,0.45)", lineHeight:1.6, marginBottom:12 }}>
                      {aiData.summary || "AI ne tumhara resume analyze kar liya."}
                    </p>
                    <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                      {aiData.strengths?.map((s,i) => (
                        <span key={i} style={{ fontSize:12, padding:"3px 10px", borderRadius:20, background:"rgba(0,245,160,0.1)", border:"1px solid rgba(0,245,160,0.2)", color:"#00f5a0" }}>✓ {s}</span>
                      ))}
                    </div>
                    {aiData.salaryRange && (
                      <div style={{ marginTop:10, fontSize:13, color:"rgba(255,255,255,0.5)" }}>
                        💰 Estimated Salary: <span style={{ color:"#fbbf24", fontWeight:700 }}>{aiData.salaryRange}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tab navigation */}
            <div style={{ display:"flex", gap:8, overflowX:"auto", paddingBottom:4 }}>
              {[
                { id:"profile",  label:"👤 Profile"   },
                { id:"skills",   label:"⚡ Skills"    },
                { id:"insights", label:"📊 AI Insights"},
                { id:"chat",     label:"💬 Ask AI"    },
              ].map(t => (
                <button key={t.id} className={`tab-pill ${activeTab===t.id?"active":""}`} onClick={() => setActiveTab(t.id)}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* ── PROFILE TAB ── */}
            {activeTab === "profile" && (
              <div className="pro-card step-content" style={{ display:"flex", flexDirection:"column", gap:20 }}>
                <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:18, marginBottom:4 }}>Profile Details</h3>

                {/* Basic fields */}
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:16 }}>
                  {[
                    { label:"FULL NAME *", key:"name", placeholder:"Apna poora naam" },
                    { label:"PHONE",       key:"phone", placeholder:"+91 98765 43210" },
                    { label:"CITY",        key:"city",  placeholder:"Delhi, Mumbai..." },
                    { label:"EMAIL",       key:"email", placeholder:"email@example.com" },
                    { label:"LINKEDIN",    key:"linkedin", placeholder:"linkedin.com/in/..." },
                    { label:"GITHUB",      key:"github",  placeholder:"github.com/username" },
                    { label:"PORTFOLIO",   key:"portfolio", placeholder:"yourwebsite.com" },
                  ].map(f => (
                    <div key={f.key}>
                      <label style={{ fontSize:11, fontWeight:700, letterSpacing:"0.1em", color:"rgba(255,255,255,0.35)", display:"block", marginBottom:8 }}>{f.label}</label>
                      <input className="pro-input" placeholder={f.placeholder} value={form[f.key] || ""} onChange={e => setForm(p => ({ ...p, [f.key]:e.target.value }))}/>
                    </div>
                  ))}
                </div>

                {/* Status */}
                <div>
                  <label style={{ fontSize:11, fontWeight:700, letterSpacing:"0.1em", color:"rgba(255,255,255,0.35)", display:"block", marginBottom:10 }}>CURRENT STATUS</label>
                  <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                    {statuses.map(st => (
                      <button key={st.value} onClick={() => setForm(f => ({ ...f, currentStatus:st.value }))} style={{
                        padding:"9px 18px", borderRadius:12, cursor:"pointer", fontSize:13,
                        background: form.currentStatus===st.value ? "rgba(0,245,160,0.12)" : "rgba(255,255,255,0.03)",
                        border:`1px solid ${form.currentStatus===st.value?"rgba(0,245,160,0.4)":"rgba(255,255,255,0.1)"}`,
                        color: form.currentStatus===st.value ? "#00f5a0" : "rgba(255,255,255,0.5)",
                        transition:"all 0.2s",
                      }}>{st.label}</button>
                    ))}
                  </div>
                </div>

                {/* Career goal */}
                <div>
                  <label style={{ fontSize:11, fontWeight:700, letterSpacing:"0.1em", color:"rgba(255,255,255,0.35)", display:"block", marginBottom:10 }}>CAREER GOAL *</label>
                  <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                    {goals.map(g => (
                      <button key={g} onClick={() => setForm(f => ({ ...f, goal:g }))} style={{
                        padding:"11px 16px", borderRadius:12, cursor:"pointer", textAlign:"left", fontSize:14,
                        background: form.goal===g ? "rgba(0,245,160,0.1)" : "rgba(255,255,255,0.02)",
                        border:`1px solid ${form.goal===g?"rgba(0,245,160,0.45)":"rgba(255,255,255,0.08)"}`,
                        color: form.goal===g ? "#00f5a0" : "rgba(255,255,255,0.5)",
                        transition:"all 0.2s",
                      }}>{g}</button>
                    ))}
                  </div>
                </div>

                {/* AI Bio */}
                <div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                    <label style={{ fontSize:11, fontWeight:700, letterSpacing:"0.1em", color:"rgba(255,255,255,0.35)" }}>AI BIO / SUMMARY</label>
                    {aiData?.aiBio && (
                      <button onClick={() => { setForm(f => ({ ...f, bio:aiData.aiBio })); setBioGenerated(true); }} style={{ fontSize:12, padding:"4px 12px", borderRadius:8, background:"rgba(0,245,160,0.1)", border:"1px solid rgba(0,245,160,0.25)", color:"#00f5a0", cursor:"pointer" }}>
                        🤖 AI Bio Use Karo
                      </button>
                    )}
                  </div>
                  <textarea className="pro-input" rows={3} placeholder="Apne baare mein likho ya AI bio use karo..." value={form.bio || ""} onChange={e => setForm(f => ({ ...f, bio:e.target.value }))} style={{ resize:"vertical" }}/>
                  {bioGenerated && aiData?.aiBio && (
                    <div style={{ marginTop:8, fontSize:13, color:"rgba(255,255,255,0.45)", padding:"10px 14px", borderRadius:10, background:"rgba(0,245,160,0.04)", border:"1px solid rgba(0,245,160,0.12)" }}>
                      <Typewriter text={aiData.aiBio} speed={20}/>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── SKILLS TAB ── */}
            {activeTab === "skills" && (
              <div className="step-content" style={{ display:"flex", flexDirection:"column", gap:16 }}>

                {/* Skill Radar */}
                {aiData?.skillLevels && (
                  <div className="pro-card">
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", letterSpacing:"0.12em", marginBottom:16 }}>SKILL RADAR</div>
                    <div style={{ display:"flex", alignItems:"center", gap:32, flexWrap:"wrap" }}>
                      <SkillRadar levels={aiData.skillLevels}/>
                      <div style={{ flex:1, minWidth:180 }}>
                        {Object.entries(aiData.skillLevels).map(([key, val]) => {
                          const labels = { technical:"Technical", communication:"Communication", leadership:"Leadership", problemSolving:"Problem Solving", creativity:"Creativity", teamwork:"Teamwork" };
                          const colors = { technical:"#00f5a0", communication:"#00d9f5", leadership:"#fbbf24", problemSolving:"#a78bfa", creativity:"#f472b6", teamwork:"#fb923c" };
                          return (
                            <div key={key} style={{ marginBottom:10 }}>
                              <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:4 }}>
                                <span style={{ color:"rgba(255,255,255,0.5)" }}>{labels[key]}</span>
                                <span style={{ color:colors[key], fontWeight:700 }}>{val}%</span>
                              </div>
                              <div style={{ height:4, borderRadius:4, background:"rgba(255,255,255,0.05)", overflow:"hidden" }}>
                                <div style={{ height:"100%", width:`${val}%`, borderRadius:4, background:colors[key], transition:"width 1s ease", boxShadow:`0 0 6px ${colors[key]}60` }}/>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Skills list */}
                <div className="pro-card">
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", letterSpacing:"0.12em" }}>YOUR SKILLS ({skills.length})</div>
                  </div>
                  <div style={{ marginBottom:16 }}>
                    {skills.map((sk,i) => <SkillChip key={i} skill={sk} onRemove={removeSkill}/>)}
                    {skills.length === 0 && <p style={{ color:"rgba(255,255,255,0.3)", fontSize:13 }}>Koi skill nahi — neeche add karo</p>}
                  </div>
                  <div style={{ display:"flex", gap:10 }}>
                    <input className="pro-input" placeholder="Naya skill add karo..." value={newSkill} onChange={e => setNewSkill(e.target.value)} onKeyDown={e => e.key==="Enter" && addSkill()} style={{ flex:1 }}/>
                    <button onClick={addSkill} style={{ padding:"10px 20px", borderRadius:12, background:"rgba(0,245,160,0.1)", border:"1px solid rgba(0,245,160,0.3)", color:"#00f5a0", cursor:"pointer", fontWeight:600, fontSize:13 }}>+ Add</button>
                  </div>
                </div>

                {/* Skill gaps */}
                {aiData?.skillGaps?.length > 0 && (
                  <div className="pro-card" style={{ border:"1px solid rgba(251,191,36,0.2)" }}>
                    <div style={{ fontSize:11, color:"rgba(251,191,36,0.7)", letterSpacing:"0.12em", marginBottom:12 }}>⚠️ SKILL GAPS — SEEKHNE WALI SKILLS</div>
                    <div>
                      {aiData.skillGaps.map((sk,i) => (
                        <span key={i} style={{ display:"inline-flex", alignItems:"center", gap:6, margin:4, padding:"5px 12px", borderRadius:20, background:"rgba(251,191,36,0.08)", border:"1px solid rgba(251,191,36,0.25)", color:"#fbbf24", fontSize:13 }}>
                          + {sk}
                          <span onClick={() => setSkills(s => [...s, sk])} style={{ cursor:"pointer", fontSize:14, opacity:0.6 }} title="Add to skills">↑</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Experience timeline */}
                {experience.length > 0 && (
                  <div className="pro-card">
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", letterSpacing:"0.12em", marginBottom:16 }}>💼 EXPERIENCE</div>
                    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                      {experience.map((exp,i) => (
                        <div key={i} style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
                          <div style={{ width:10, height:10, borderRadius:"50%", background:"#00f5a0", flexShrink:0, marginTop:4, boxShadow:"0 0 8px rgba(0,245,160,0.6)" }}/>
                          <div style={{ flex:1, padding:"10px 14px", borderRadius:12, background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)", fontSize:13, color:"rgba(255,255,255,0.65)" }}>{exp}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── AI INSIGHTS TAB ── */}
            {activeTab === "insights" && aiData && (
              <div className="step-content" style={{ display:"flex", flexDirection:"column", gap:16 }}>

                {/* Job matches */}
                <div className="pro-card">
                  <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", letterSpacing:"0.12em", marginBottom:16 }}>🎯 TOP JOB MATCHES</div>
                  <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                    {aiData.jobMatches?.map((job,i) => <JobMatchCard key={i} job={job} index={i}/>)}
                  </div>
                </div>

                {/* ATS Tips */}
                <div className="pro-card" style={{ border:"1px solid rgba(0,217,245,0.2)" }}>
                  <div style={{ fontSize:11, color:"rgba(0,217,245,0.7)", letterSpacing:"0.12em", marginBottom:16 }}>📈 ATS IMPROVEMENT TIPS</div>
                  <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                    {aiData.atsTips?.map((tip,i) => (
                      <div key={i} style={{ display:"flex", gap:12, alignItems:"flex-start", padding:"12px 14px", borderRadius:12, background:"rgba(0,217,245,0.04)", border:"1px solid rgba(0,217,245,0.1)" }}>
                        <div style={{ width:22, height:22, borderRadius:"50%", background:"rgba(0,217,245,0.15)", border:"1px solid rgba(0,217,245,0.3)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, color:"#00d9f5", fontWeight:700, flexShrink:0 }}>{i+1}</div>
                        <span style={{ fontSize:13, color:"rgba(255,255,255,0.65)", lineHeight:1.6 }}>{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Salary estimate */}
                {aiData.salaryRange && (
                  <div className="pro-card" style={{ background:"linear-gradient(135deg,rgba(251,191,36,0.05),rgba(251,146,60,0.05))", border:"1px solid rgba(251,191,36,0.2)", textAlign:"center", padding:32 }}>
                    <div style={{ fontSize:11, color:"rgba(251,191,36,0.7)", letterSpacing:"0.12em", marginBottom:10 }}>💰 ESTIMATED SALARY RANGE</div>
                    <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:32, color:"#fbbf24", textShadow:"0 0 30px rgba(251,191,36,0.4)" }}>
                      {aiData.salaryRange}
                    </div>
                    <div style={{ fontSize:12, color:"rgba(255,255,255,0.3)", marginTop:6 }}>Based on your skills & experience</div>
                  </div>
                )}
              </div>
            )}

            {/* ── AI CHAT TAB ── */}
            {activeTab === "chat" && (
              <div className="pro-card step-content">
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", letterSpacing:"0.12em", marginBottom:16 }}>💬 RESUME AI ASSISTANT</div>
                <ProfileChat aiData={aiData}/>
              </div>
            )}

            {/* Error */}
            {error && (
              <div style={{ padding:"10px 14px", borderRadius:12, background:"rgba(255,80,80,0.08)", border:"1px solid rgba(255,80,80,0.2)", fontSize:13, color:"#ff8080" }}>⚠️ {error}</div>
            )}

            {/* Save Button */}
            <button onClick={handleSave} disabled={saving} style={{
              width:"100%", padding:"18px", borderRadius:16,
              background:"linear-gradient(135deg,#00f5a0,#00d9f5)",
              color:"#030608", border:"none", cursor:saving?"not-allowed":"pointer",
              fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:17,
              boxShadow:"0 16px 60px rgba(0,245,160,0.25)",
              opacity:saving?0.7:1, transition:"all 0.3s",
              display:"flex", alignItems:"center", justifyContent:"center", gap:10,
            }}>
              {saving ? (
                <><span style={{ display:"inline-block", animation:"spin 1s linear infinite" }}>⚙️</span> Saving...</>
              ) : "💾 Profile Save Karo & Quiz Pe Jao →"}
            </button>
          </div>
        )}

        {/* ══════════ STEP 4 — SUCCESS ══════════ */}
        {step === 4 && (
          <div className="pro-card step-content" style={{ textAlign:"center", padding:"64px 32px" }}>
            <div style={{ fontSize:72, marginBottom:20, animation:"float3d 3s ease-in-out infinite" }}>🎉</div>
            <h2 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:28, marginBottom:8 }}>
              Profile <span className="shimmer-text">Complete!</span>
            </h2>
            <p style={{ color:"rgba(255,255,255,0.45)", marginBottom:24 }}>Quiz pe redirect ho raha hai...</p>
            <div style={{ display:"flex", justifyContent:"center", gap:12, flexWrap:"wrap" }}>
              {["✅ Profile Saved", `📊 ATS: ${aiData?.atsScore || 0}`, `⚡ ${skills.length} Skills`].map((b,i) => (
                <span key={i} style={{ padding:"8px 18px", borderRadius:20, background:"rgba(0,245,160,0.1)", border:"1px solid rgba(0,245,160,0.25)", color:"#00f5a0", fontSize:13, fontWeight:600 }}>{b}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}