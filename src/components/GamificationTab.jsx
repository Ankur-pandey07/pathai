// src/components/GamificationTab.jsx
// ╔══════════════════════════════════════════════════════════════════╗
// ║  PathAI — GamificationTab  •  Ultra Premium UI v3.0 + 3D       ║
// ╚══════════════════════════════════════════════════════════════════╝

import { useState, useEffect, useRef, useCallback } from "react";
import {
  getLevel, getNextLevel, getLevelProgress,
  LEVELS, ALL_BADGES, XP_ACTIONS, RARITY_COLORS,
  canPrestige, doPrestige, getXPByCategory,
  saveGamificationStats,
} from "../utils/gamification";
import { auth } from "../firebase";

// ─────────────────────────────────────────────
// INJECTED CSS
// ─────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;800&family=DM+Sans:wght@400;500;600;700&display=swap');

@keyframes glow-pulse    { 0%,100%{box-shadow:0 0 20px rgba(0,245,160,0.15)} 50%{box-shadow:0 0 50px rgba(0,245,160,0.45),0 0 100px rgba(0,245,160,0.1)} }
@keyframes badge-pop     { 0%{transform:scale(0.4) rotate(-15deg);opacity:0} 65%{transform:scale(1.18) rotate(4deg)} 100%{transform:scale(1) rotate(0deg);opacity:1} }
@keyframes xp-float      { 0%{transform:translateY(0) scale(1);opacity:1} 80%{transform:translateY(-70px) scale(1.1);opacity:0.8} 100%{transform:translateY(-90px) scale(0.9);opacity:0} }
@keyframes shimmer       { 0%{background-position:200% center} 100%{background-position:-200% center} }
@keyframes fadeSlideUp   { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
@keyframes fadeIn        { from{opacity:0} to{opacity:1} }
@keyframes prestige-glow { 0%,100%{text-shadow:0 0 20px #fbbf24,0 0 40px #fb923c} 50%{text-shadow:0 0 40px #fbbf24,0 0 80px #fb923c,0 0 120px #fbbf24} }
@keyframes spin3d        { from{transform:rotateY(0deg)} to{transform:rotateY(360deg)} }
@keyframes float-card    { 0%,100%{transform:translateY(0) rotateX(0deg)} 50%{transform:translateY(-6px) rotateX(2deg)} }
@keyframes particle-rise { 0%{transform:translateY(0) translateX(0) scale(1);opacity:1} 100%{transform:translateY(-120px) translateX(var(--dx)) scale(0);opacity:0} }
@keyframes ring-fill     { from{stroke-dashoffset:var(--full)} to{stroke-dashoffset:var(--offset)} }
@keyframes badge-shine   { 0%{left:-60%} 100%{left:140%} }
@keyframes streak-fire   { 0%,100%{transform:scaleY(1) scaleX(1)} 33%{transform:scaleY(1.15) scaleX(0.9)} 66%{transform:scaleY(0.9) scaleX(1.1)} }
@keyframes number-pop    { 0%{transform:scale(1)} 50%{transform:scale(1.25)} 100%{transform:scale(1)} }
@keyframes orb-drift     { 0%{transform:translate(0,0) scale(1)} 33%{transform:translate(30px,-20px) scale(1.05)} 66%{transform:translate(-20px,15px) scale(0.97)} 100%{transform:translate(0,0) scale(1)} }
@keyframes tab-slide     { from{opacity:0;transform:translateX(12px)} to{opacity:1;transform:translateX(0)} }
@keyframes level-unlock  { 0%{transform:scale(1)} 30%{transform:scale(1.3) rotate(-5deg)} 60%{transform:scale(0.95) rotate(3deg)} 100%{transform:scale(1) rotate(0deg)} }

* { box-sizing: border-box; margin:0; padding:0; }

.gam-wrap {
  font-family: 'DM Sans', sans-serif;
  color: #fff;
  position: relative;
  perspective: 1200px;
}

/* ── Cards ── */
.gam-card {
  background: rgba(255,255,255,0.028);
  border: 1px solid rgba(255,255,255,0.075);
  border-radius: 22px;
  padding: 24px;
  transition: border-color 0.35s, transform 0.35s, box-shadow 0.35s;
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(8px);
}
.gam-card::before {
  content:''; position:absolute; inset:0; border-radius:22px;
  background: linear-gradient(135deg, rgba(255,255,255,0.04) 0%, transparent 60%);
  pointer-events:none;
}
.gam-card:hover {
  border-color: rgba(0,245,160,0.22);
  transform: translateY(-3px) rotateX(1deg);
  box-shadow: 0 20px 60px rgba(0,0,0,0.4), 0 0 30px rgba(0,245,160,0.06);
}

/* ── Hero level card ── */
.hero-card {
  background: linear-gradient(135deg, rgba(3,6,8,0.97) 0%, var(--lv-bg) 100%);
  border: 1px solid var(--lv-color-25);
  border-radius: 24px;
  padding: 32px;
  position: relative;
  overflow: hidden;
  animation: float-card 6s ease-in-out infinite;
  transform-style: preserve-3d;
}
.hero-card .bg-orb {
  position:absolute; border-radius:50%; pointer-events:none;
  animation: orb-drift 8s ease-in-out infinite;
}

/* ── Tabs ── */
.gam-tab-btn {
  padding: 9px 20px;
  border-radius: 50px;
  border: 1px solid rgba(255,255,255,0.09);
  background: transparent;
  color: rgba(255,255,255,0.38);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.25s;
  font-family: 'DM Sans', sans-serif;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;
}
.gam-tab-btn.active {
  background: rgba(0,245,160,0.13);
  border-color: rgba(0,245,160,0.38);
  color: #00f5a0;
  box-shadow: 0 0 20px rgba(0,245,160,0.15);
}
.gam-tab-btn:hover:not(.active) {
  color: rgba(255,255,255,0.72);
  border-color: rgba(255,255,255,0.18);
  background: rgba(255,255,255,0.04);
}

/* ── Shimmer text ── */
.shimmer-text {
  background: linear-gradient(90deg, #00f5a0, #00d9f5, #a78bfa, #f472b6, #00f5a0);
  background-size: 400%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: shimmer 4s linear infinite;
}

/* ── Badge card ── */
.badge-card {
  border-radius: 18px;
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s;
  cursor: default;
  position: relative;
  overflow: hidden;
}
.badge-card.earned { animation: badge-pop 0.55s cubic-bezier(0.34,1.56,0.64,1) both; }
.badge-card.earned::after {
  content:''; position:absolute; top:0; left:-60%; width:40%; height:100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent);
  animation: badge-shine 2.5s ease 0.5s forwards;
}
.badge-card.locked { opacity:0.28; filter: saturate(0) blur(0.3px); }
.badge-card:hover.earned { transform: scale(1.025) translateY(-2px); }

/* ── Mission bar ── */
.mission-bar { height:5px; border-radius:5px; background:rgba(255,255,255,0.06); overflow:hidden; margin-top:12px; }
.mission-fill { height:100%; border-radius:5px; background: linear-gradient(90deg,#00f5a0,#00d9f5); transition: width 0.9s cubic-bezier(0.34,1.56,0.64,1); }

/* ── Level node ── */
.level-node {
  position: relative; display: flex; align-items: center; gap: 18px;
  padding: 16px 20px; border-radius: 16px; transition: all 0.3s;
  border: 1px solid transparent;
}
.level-node.reached { border-color: rgba(255,255,255,0.07); background: rgba(255,255,255,0.018); }
.level-node.current { border-color: rgba(0,245,160,0.28); background: rgba(0,245,160,0.055); animation: glow-pulse 3.5s ease-in-out infinite; }
.level-node.locked  { opacity: 0.25; }
.level-node.current .lv-icon { animation: level-unlock 0.6s ease 0.2s both; }

/* ── Stat row ── */
.stat-row { display:flex; justify-content:space-between; align-items:center; padding:11px 0; border-bottom:1px solid rgba(255,255,255,0.04); }
.stat-row:last-child { border-bottom:none; }

/* ── Weekly bar ── */
.weekly-bar { display:flex; flex-direction:column; align-items:center; gap:5px; flex:1; }

/* ── XP History ── */
.xp-history-row {
  display:flex; align-items:center; justify-content:space-between;
  padding:11px 16px; border-radius:14px;
  background:rgba(255,255,255,0.022); border:1px solid rgba(255,255,255,0.045);
  transition: all 0.2s;
}
.xp-history-row:hover { background:rgba(255,255,255,0.045); transform:translateX(4px); }

/* ── Prestige button ── */
.prestige-btn {
  width:100%; padding:18px; border-radius:16px;
  border:1px solid rgba(251,191,36,0.45);
  background: linear-gradient(135deg,rgba(251,191,36,0.12),rgba(251,146,60,0.12));
  color:#fbbf24; font-family:'Bricolage Grotesque',sans-serif;
  font-weight:800; font-size:17px; cursor:pointer; transition:all 0.3s;
  animation: prestige-glow 2.5s ease-in-out infinite;
  letter-spacing:0.02em;
}
.prestige-btn:hover {
  background: linear-gradient(135deg,rgba(251,191,36,0.22),rgba(251,146,60,0.22));
  transform: scale(1.015); box-shadow: 0 10px 40px rgba(251,191,36,0.2);
}

/* ── Section animation ── */
.section-content { animation: tab-slide 0.3s ease both; }

/* ── Stat mini card ── */
.stat-mini {
  display:flex; align-items:center; gap:14px; padding:18px;
  border-radius:18px; transition: all 0.3s;
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.065);
  transform-style: preserve-3d;
}
.stat-mini:hover {
  transform: translateY(-4px) rotateX(3deg) rotateY(-2deg);
  box-shadow: 0 16px 48px rgba(0,0,0,0.35);
}

/* ── Cat dot ── */
.cat-dot { width:10px; height:10px; border-radius:50%; flex-shrink:0; }

/* ── Neon label ── */
.neon-label {
  font-size:11px; letter-spacing:0.12em; color:rgba(255,255,255,0.32);
  text-transform:uppercase; margin-bottom:14px; font-weight:600;
}

/* ── Scroll container ── */
.tab-scroll { display:flex; gap:8px; overflow-x:auto; padding-bottom:4px; scrollbar-width:none; }
.tab-scroll::-webkit-scrollbar { display:none; }
`;

// ─────────────────────────────────────────────
// 3D PARTICLE CANVAS
// ─────────────────────────────────────────────
function ParticleCanvas({ active }) {
  const canvasRef = useRef(null);
  const animRef   = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      z: Math.random() * 400,
      r: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      vz: Math.random() * 0.8 + 0.2,
      color: Math.random() > 0.5 ? "#00f5a0" : "#00d9f5",
      alpha: Math.random() * 0.6 + 0.2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2, cy = canvas.height / 2, fov = 400;

      particles.forEach(p => {
        p.z -= p.vz;
        p.x += p.vx;
        p.y += p.vy;
        if (p.z <= 0) p.z = 400;
        if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        const scale = fov / (fov + p.z);
        const px = (p.x - cx) * scale + cx;
        const py = (p.y - cy) * scale + cy;
        const pr = p.r * scale * 2;

        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(p.alpha * 255 * scale).toString(16).padStart(2, "0");
        ctx.fill();

        // Draw connecting lines
        particles.forEach(p2 => {
          const dx = px - ((p2.x - cx) * (fov / (fov + p2.z)) + cx);
          const dy = py - ((p2.y - cy) * (fov / (fov + p2.z)) + cy);
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 80) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo((p2.x - cx) * (fov / (fov + p2.z)) + cx, (p2.y - cy) * (fov / (fov + p2.z)) + cy);
            ctx.strokeStyle = `rgba(0,245,160,${0.04 * (1 - dist / 80)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none", borderRadius:24 }}
    />
  );
}

// ─────────────────────────────────────────────
// 3D XP RING
// ─────────────────────────────────────────────
function XPRing3D({ pct, size = 120, stroke = 8, color = "#00f5a0", children, animated = true }) {
  const r      = (size - stroke) / 2;
  const circ   = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div style={{ position:"relative", width:size, height:size, flexShrink:0, filter:`drop-shadow(0 0 12px ${color}50)` }}>
      {/* Outer glow ring */}
      <div style={{ position:"absolute", inset:-4, borderRadius:"50%", background:`radial-gradient(circle at 30% 30%, ${color}18, transparent 70%)`, animation: animated ? "glow-pulse 3s ease-in-out infinite" : "none" }}/>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)", position:"absolute" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke}/>
        {/* Track glow */}
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke * 2.5}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ opacity:0.1, filter:`blur(4px)` }}/>
        {/* Main ring */}
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={`url(#ring-grad-${size})`}
          strokeWidth={stroke} strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition:"stroke-dashoffset 1.4s cubic-bezier(0.34,1.56,0.64,1)" }}/>
        <defs>
          <linearGradient id={`ring-grad-${size}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color}/>
            <stop offset="100%" stopColor="#00d9f5"/>
          </linearGradient>
        </defs>
      </svg>
      <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column" }}>
        {children}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// WEEKLY CHART
// ─────────────────────────────────────────────
function WeeklyChart({ weeklyXP }) {
  const days  = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const max   = Math.max(...weeklyXP, 1);
  const today = new Date().getDay();

  return (
    <div style={{ display:"flex", alignItems:"flex-end", gap:8, height:72 }}>
      {weeklyXP.map((xp, i) => {
        const h       = Math.max(4, (xp / max) * 60);
        const isToday = i === today;
        const hasXP   = xp > 0;
        return (
          <div key={i} className="weekly-bar" title={`${days[i]}: ${xp} XP`} style={{ position:"relative" }}>
            {isToday && xp > 0 && (
              <div style={{ fontSize:9, color:"#00f5a0", fontWeight:700, textAlign:"center", marginBottom:2 }}>{xp}</div>
            )}
            <div style={{
              width:"100%", height:h, borderRadius:"6px 6px 0 0",
              background: isToday
                ? "linear-gradient(to top,#00f5a0,#00d9f5)"
                : hasXP ? "linear-gradient(to top,rgba(0,245,160,0.4),rgba(0,217,245,0.2))"
                : "rgba(255,255,255,0.05)",
              boxShadow: isToday ? "0 0 16px rgba(0,245,160,0.5)" : "none",
              transition: "height 1s cubic-bezier(0.34,1.56,0.64,1)",
              position:"relative", overflow:"hidden",
            }}>
              {isToday && (
                <div style={{ position:"absolute", inset:0, background:"linear-gradient(180deg,rgba(255,255,255,0.15),transparent)", borderRadius:"6px 6px 0 0" }}/>
              )}
            </div>
            <div style={{
              fontSize:10, color: isToday ? "#00f5a0" : "rgba(255,255,255,0.25)",
              fontWeight: isToday ? 700 : 400, textAlign:"center", marginTop:5,
            }}>{days[i]}</div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────
// CATEGORY BREAKDOWN
// ─────────────────────────────────────────────
function CategoryBreakdown({ xpHistory }) {
  const cats = {
    streak:    { label:"Streak",    color:"#fb923c" },
    social:    { label:"Social",    color:"#00d9f5" },
    learning:  { label:"Learning",  color:"#00f5a0" },
    profile:   { label:"Profile",   color:"#a78bfa" },
    milestone: { label:"Milestone", color:"#fbbf24" },
  };
  const raw   = { streak:0, social:0, learning:0, profile:0, milestone:0 };
  (xpHistory || []).forEach(h => {
    const a = XP_ACTIONS[h.action];
    if (a?.category) raw[a.category] += h.xp;
  });
  const total = Object.values(raw).reduce((a, b) => a + b, 1);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      {Object.entries(cats).map(([key, { label, color }]) => {
        const pct = Math.round((raw[key] / total) * 100);
        return (
          <div key={key}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6, fontSize:13 }}>
              <span style={{ color:"rgba(255,255,255,0.5)", display:"flex", alignItems:"center", gap:8 }}>
                <span className="cat-dot" style={{ background:color, boxShadow:`0 0 8px ${color}80` }}/>
                {label}
              </span>
              <span style={{ color, fontWeight:700 }}>{pct}% <span style={{ color:"rgba(255,255,255,0.28)", fontWeight:400 }}>({raw[key]} XP)</span></span>
            </div>
            <div style={{ height:6, borderRadius:6, background:"rgba(255,255,255,0.05)", overflow:"hidden", position:"relative" }}>
              <div style={{
                height:"100%", width:`${pct}%`, borderRadius:6,
                background:`linear-gradient(90deg,${color},${color}99)`,
                transition:"width 1.2s cubic-bezier(0.34,1.56,0.64,1)",
                boxShadow:`0 0 10px ${color}60`,
                position:"relative", overflow:"hidden",
              }}>
                <div style={{ position:"absolute", inset:0, background:"linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)", borderRadius:6 }}/>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────
// MISSION CARD
// ─────────────────────────────────────────────
function MissionCard({ mission }) {
  const pct = mission.target ? Math.min(100, Math.round((mission.progress / mission.target) * 100)) : 0;
  return (
    <div className="gam-card" style={{ padding:20, position:"relative", overflow:"hidden" }}>
      {mission.completed && (
        <div style={{ position:"absolute", inset:0, background:"rgba(0,245,160,0.03)", borderRadius:22, border:"1px solid rgba(0,245,160,0.18)", pointerEvents:"none" }}/>
      )}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <div style={{
            width:46, height:46, borderRadius:14, fontSize:22,
            background: mission.completed ? "rgba(0,245,160,0.14)" : "rgba(255,255,255,0.05)",
            border:`1px solid ${mission.completed ? "rgba(0,245,160,0.28)" : "rgba(255,255,255,0.08)"}`,
            display:"flex", alignItems:"center", justifyContent:"center",
            boxShadow: mission.completed ? "0 0 20px rgba(0,245,160,0.2)" : "none",
            transition:"all 0.3s",
          }}>
            {mission.completed ? "✅" : mission.icon}
          </div>
          <div>
            <div style={{ fontSize:14, fontWeight:600, color: mission.completed ? "#00f5a0" : "rgba(255,255,255,0.88)" }}>{mission.title}</div>
            <div style={{ fontSize:12, color:"rgba(255,255,255,0.32)", marginTop:3 }}>{mission.progress}/{mission.target} complete</div>
          </div>
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontSize:18, fontWeight:800, color: mission.completed ? "#00f5a0" : "#fbbf24", fontFamily:"'Bricolage Grotesque',sans-serif" }}>+{mission.xp}</div>
          <div style={{ fontSize:11, color:"rgba(255,255,255,0.28)" }}>XP</div>
        </div>
      </div>
      <div className="mission-bar">
        <div className="mission-fill" style={{ width:`${pct}%` }}/>
      </div>
      {pct > 0 && pct < 100 && (
        <div style={{ fontSize:11, color:"rgba(255,255,255,0.3)", marginTop:6, textAlign:"right" }}>{pct}%</div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// BADGE CARD
// ─────────────────────────────────────────────
function BadgeCard({ badge, earned }) {
  const rarity = RARITY_COLORS[badge.rarity] || RARITY_COLORS.common;
  return (
    <div className={`badge-card ${earned ? "earned" : "locked"}`} style={{
      background: earned ? `rgba(0,245,160,0.03)` : "rgba(255,255,255,0.018)",
      border: `1px solid ${earned ? rarity.color + "35" : "rgba(255,255,255,0.055)"}`,
      boxShadow: earned ? `0 4px 28px ${rarity.glow}, inset 0 1px 0 rgba(255,255,255,0.06)` : "none",
    }}>
      <div style={{
        width:52, height:52, borderRadius:16, fontSize:28,
        background: earned ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)",
        border:`1px solid ${earned ? rarity.color + "30" : "rgba(255,255,255,0.05)"}`,
        display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0,
        boxShadow: earned ? `0 0 20px ${rarity.glow}` : "none",
      }}>
        {badge.icon}
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:4 }}>
          <span style={{ fontWeight:700, fontSize:14, color: earned ? rarity.color : "rgba(255,255,255,0.28)" }}>{badge.title}</span>
          <span style={{ fontSize:10, padding:"2px 9px", borderRadius:20, background:`${rarity.color}18`, color:rarity.color, border:`1px solid ${rarity.color}28`, fontWeight:600 }}>
            {rarity.label}
          </span>
        </div>
        <div style={{ fontSize:12, color:"rgba(255,255,255,0.32)" }}>{badge.desc}</div>
      </div>
      {earned && (
        <div style={{ width:28, height:28, borderRadius:"50%", background:"rgba(0,245,160,0.15)", border:"1px solid rgba(0,245,160,0.3)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, color:"#00f5a0", flexShrink:0 }}>✓</div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// FLOATING XP PARTICLES
// ─────────────────────────────────────────────
function XPBurst({ amount, onDone }) {
  const particles = Array.from({ length: 8 }, (_, i) => ({
    angle: (i / 8) * 360,
    dist:  40 + Math.random() * 40,
    delay: Math.random() * 0.3,
  }));

  useEffect(() => {
    const t = setTimeout(onDone, 1400);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div style={{ position:"fixed", bottom:90, right:36, zIndex:9999, pointerEvents:"none" }}>
      {/* Main XP number */}
      <div style={{
        fontSize:24, fontWeight:800, color:"#00f5a0",
        fontFamily:"'Bricolage Grotesque',sans-serif",
        textShadow:"0 0 30px rgba(0,245,160,0.9), 0 0 60px rgba(0,245,160,0.4)",
        animation:"xp-float 1.4s ease forwards",
      }}>+{amount} XP</div>
      {/* Particles */}
      {particles.map((p, i) => (
        <div key={i} style={{
          position:"absolute", top:"50%", left:"50%",
          width:6, height:6, borderRadius:"50%",
          background: i % 2 === 0 ? "#00f5a0" : "#00d9f5",
          boxShadow:`0 0 8px ${i % 2 === 0 ? "#00f5a0" : "#00d9f5"}`,
          "--dx": `${Math.cos(p.angle * Math.PI / 180) * p.dist}px`,
          animation:`particle-rise 1.2s ease ${p.delay}s forwards`,
          transform:"translate(-50%,-50%)",
        }}/>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
export default function GamificationTab({ stats, onAwardXP, setStats }) {
  const [section,        setSection]        = useState("overview");
  const [badgeFilter,    setBadgeFilter]    = useState("all");
  const [prestigeConfirm,setPrestigeConfirm]= useState(false);
  const [burst,          setBurst]          = useState(null);
  const [newBadgeAnim,   setNewBadgeAnim]   = useState(null);
  const [hoveredStat,    setHoveredStat]    = useState(null);
  const user = auth.currentUser;

  const level    = getLevel(stats.xp);
  const next     = getNextLevel(stats.xp);
  const progress = getLevelProgress(stats.xp);
  const xpToNext = next ? next.minXP - stats.xp : 0;
  const earned   = ALL_BADGES.filter(b => stats.badges?.includes(b.id));
  const locked   = ALL_BADGES.filter(b => !stats.badges?.includes(b.id));
  const missions = stats.missions || [];

  const filteredBadges = badgeFilter === "all" ? ALL_BADGES
    : badgeFilter === "earned" ? earned : locked;

  const handleXP = useCallback((key) => {
    onAwardXP(key);
    setBurst(XP_ACTIONS[key]?.xp);
    setTimeout(() => setBurst(null), 1500);
  }, [onAwardXP]);

  const handlePrestige = async () => {
    if (!user) return;
    const updated = doPrestige(stats);
    setStats(updated);
    await saveGamificationStats(user.uid, updated);
    setPrestigeConfirm(false);
  };

  const sections = [
    { id:"overview",  label:"Overview",  icon:"📊" },
    { id:"missions",  label:"Missions",  icon:"🎯" },
    { id:"badges",    label:"Badges",    icon:"🏅" },
    { id:"levels",    label:"Levels",    icon:"🏆" },
    { id:"analytics", label:"Analytics", icon:"📈" },
  ];

  const statCards = [
    { icon:"🏅", label:"Badges",       val:`${earned.length}/${ALL_BADGES.length}`, color:"#fbbf24" },
    { icon:"💬", label:"AI Chats",     val:stats.totalChats||0,                     color:"#00d9f5" },
    { icon:"📅", label:"Total Logins", val:stats.totalLogins||0,                    color:"#a78bfa" },
    { icon:"🎯", label:"Missions Done",val:stats.totalMissions||0,                  color:"#fb923c" },
    { icon:"🗺️", label:"Roadmap Steps",val:stats.roadmapSteps||0,                   color:"#00f5a0" },
    { icon:"🔥", label:"Best Streak",  val:`${stats.maxStreak||0}d`,               color:"#f472b6" },
  ];

  return (
    <div className="gam-wrap" style={{ animation:"fadeSlideUp 0.5s ease" }}>
      <style>{CSS}</style>

      {/* XP Burst animation */}
      {burst !== null && <XPBurst amount={burst} onDone={() => setBurst(null)}/>}

      {/* ── Header ── */}
      <div style={{ marginBottom:32 }}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:14 }}>
          <div>
            <h2 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:30, marginBottom:8, display:"flex", alignItems:"center", gap:12, flexWrap:"wrap" }}>
              🎮 Rewards & Progress
              {(stats.prestige || 0) > 0 && (
                <span style={{ fontSize:12, padding:"4px 13px", borderRadius:20, background:"rgba(251,191,36,0.14)", color:"#fbbf24", border:"1px solid rgba(251,191,36,0.28)", fontWeight:700, animation:"prestige-glow 2s ease-in-out infinite" }}>
                  ♾️ Prestige {stats.prestige}
                </span>
              )}
            </h2>
            <p style={{ color:"rgba(255,255,255,0.32)", fontSize:14 }}>
              XP kamao · badges unlock karo · level up karo!
            </p>
          </div>
          {/* Streak pill */}
          <div style={{ display:"flex", alignItems:"center", gap:10, padding:"12px 22px", borderRadius:50, background:"rgba(251,146,60,0.1)", border:"1px solid rgba(251,146,60,0.28)", boxShadow:"0 0 30px rgba(251,146,60,0.1)" }}>
            <span style={{ fontSize:22, animation:"streak-fire 1s ease-in-out infinite" }}>🔥</span>
            <div>
              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:20, color:"#fb923c", lineHeight:1 }}>{stats.currentStreak || 0}</div>
              <div style={{ fontSize:11, color:"rgba(255,255,255,0.32)" }}>day streak</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Section Tabs ── */}
      <div className="tab-scroll" style={{ marginBottom:32 }}>
        {sections.map(s => (
          <button key={s.id} className={`gam-tab-btn ${section === s.id ? "active" : ""}`} onClick={() => setSection(s.id)}>
            <span>{s.icon}</span> {s.label}
          </button>
        ))}
      </div>

      {/* ════════════════ OVERVIEW ════════════════ */}
      {section === "overview" && (
        <div className="section-content" style={{ display:"flex", flexDirection:"column", gap:22 }}>

          {/* 3D Hero level card */}
          <div className="hero-card"
            style={{
              "--lv-bg": level.bg,
              "--lv-color-25": level.color + "28",
              position:"relative", minHeight:180,
            }}
          >
            <ParticleCanvas active={true}/>
            {/* Orbs */}
            <div className="bg-orb" style={{ right:-60, top:-60, width:220, height:220, background:`radial-gradient(circle,${level.color}18,transparent 70%)` }}/>
            <div className="bg-orb" style={{ left:-40, bottom:-40, width:160, height:160, background:`radial-gradient(circle,#00d9f530,transparent 70%)`, animationDelay:"3s" }}/>

            <div style={{ display:"flex", gap:28, alignItems:"center", flexWrap:"wrap", position:"relative", zIndex:1 }}>
              <XPRing3D pct={progress} size={120} color={level.color}>
                <div style={{ fontSize:34, lineHeight:1, filter:`drop-shadow(0 0 10px ${level.color})` }}>{level.icon}</div>
                <div style={{ fontSize:12, color:"rgba(255,255,255,0.45)", marginTop:3, fontWeight:600 }}>{progress}%</div>
              </XPRing3D>

              <div style={{ flex:1, minWidth:160 }}>
                <div className="neon-label" style={{ marginBottom:6 }}>CURRENT LEVEL</div>
                <div className="shimmer-text" style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:30, lineHeight:1, marginBottom:5 }}>
                  {level.title}
                </div>
                <div style={{ fontSize:13, color:"rgba(255,255,255,0.38)", marginBottom:16 }}>Level {level.level} of {LEVELS.length}</div>
                {next && (
                  <div style={{ fontSize:13, color:"rgba(255,255,255,0.48)", display:"flex", alignItems:"center", gap:6 }}>
                    <span style={{ color:level.color, fontWeight:700 }}>{xpToNext} XP</span>
                    <span>more to reach</span>
                    <span style={{ color:next.color, fontWeight:600 }}>{next.icon} {next.title}</span>
                  </div>
                )}
              </div>

              <div style={{ textAlign:"right" }}>
                <div className="neon-label" style={{ textAlign:"right", marginBottom:4 }}>TOTAL XP</div>
                <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:42, background:"linear-gradient(135deg,#00f5a0,#00d9f5)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", lineHeight:1, filter:"drop-shadow(0 0 20px rgba(0,245,160,0.4))" }}>
                  {stats.xp}
                </div>
                <div style={{ fontSize:12, color:"rgba(255,255,255,0.28)", marginTop:4 }}>of {stats.totalXPEarned || stats.xp} total earned</div>
              </div>
            </div>

            {/* XP Bar at bottom */}
            <div style={{ marginTop:20, position:"relative", zIndex:1 }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"rgba(255,255,255,0.3)", marginBottom:6 }}>
                <span>Level {level.level}</span>
                {next && <span>Level {next.level} · {next.minXP} XP</span>}
              </div>
              <div style={{ height:6, borderRadius:6, background:"rgba(255,255,255,0.06)", overflow:"hidden" }}>
                <div style={{
                  height:"100%", width:`${progress}%`,
                  background:`linear-gradient(90deg,${level.color},#00d9f5)`,
                  borderRadius:6, transition:"width 1.4s cubic-bezier(0.34,1.56,0.64,1)",
                  boxShadow:`0 0 12px ${level.color}80`,
                  position:"relative", overflow:"hidden",
                }}>
                  <div style={{ position:"absolute", inset:0, background:"linear-gradient(90deg,transparent 40%,rgba(255,255,255,0.25),transparent)", animation:"shimmer 2s linear infinite" }}/>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:14 }}>
            {statCards.map((s, i) => (
              <div key={i} className="stat-mini"
                onMouseEnter={() => setHoveredStat(i)}
                onMouseLeave={() => setHoveredStat(null)}
                style={{ borderColor: hoveredStat === i ? s.color + "30" : "rgba(255,255,255,0.065)" }}
              >
                <div style={{
                  width:46, height:46, borderRadius:14, fontSize:22,
                  background: hoveredStat === i ? `${s.color}15` : "rgba(255,255,255,0.04)",
                  display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0,
                  boxShadow: hoveredStat === i ? `0 0 20px ${s.color}30` : "none",
                  transition:"all 0.3s", border:`1px solid ${hoveredStat===i ? s.color+"28" : "rgba(255,255,255,0.05)"}`,
                }}>{s.icon}</div>
                <div>
                  <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:24, color:s.color, animation: hoveredStat===i?"number-pop 0.3s ease":"none" }}>{s.val}</div>
                  <div style={{ fontSize:12, color:"rgba(255,255,255,0.32)", marginTop:1 }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* 7-day streak */}
          <div className="gam-card">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
              <div style={{ fontSize:14, fontWeight:700, color:"rgba(255,255,255,0.65)", display:"flex", alignItems:"center", gap:8 }}>
                🔥 7-Day Streak
              </div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.28)" }}>Best: <span style={{ color:"#fb923c", fontWeight:700 }}>{stats.maxStreak || 0} days</span></div>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              {Array.from({ length:7 }, (_, i) => {
                const active  = i < Math.min(stats.currentStreak || 0, 7);
                const isToday = (stats.currentStreak || 0) > 0 && i === Math.min((stats.currentStreak || 0) - 1, 6);
                return (
                  <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
                    <div style={{
                      width:"100%", aspectRatio:"1", borderRadius:12, maxWidth:44,
                      background: active ? "linear-gradient(135deg,#fb923c,#fbbf24)" : "rgba(255,255,255,0.05)",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:isToday ? 20 : 16,
                      boxShadow: active ? "0 4px 20px rgba(251,146,60,0.4)" : "none",
                      transition:"all 0.3s",
                      border: isToday ? "2px solid rgba(251,191,36,0.6)" : "1px solid rgba(255,255,255,0.06)",
                      animation: isToday ? "streak-fire 1s ease-in-out infinite" : "none",
                    }}>
                      {active ? "🔥" : "·"}
                    </div>
                    <div style={{ fontSize:10, color: active ? "#fb923c" : "rgba(255,255,255,0.18)", fontWeight: active ? 700 : 400 }}>D{i + 1}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick XP earn */}
          <div className="gam-card">
            <div className="neon-label">⚡ EARN XP NOW</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:10 }}>
              {Object.entries(XP_ACTIONS).slice(0, 9).map(([key, action]) => (
                <button key={key} onClick={() => handleXP(key)} style={{
                  padding:"11px 18px", borderRadius:14,
                  border:"1px solid rgba(255,255,255,0.08)",
                  background:"rgba(255,255,255,0.03)",
                  cursor:"pointer", transition:"all 0.22s",
                  display:"flex", alignItems:"center", gap:9,
                  color:"rgba(255,255,255,0.62)", fontSize:13,
                  fontFamily:"'DM Sans',sans-serif",
                }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = "rgba(0,245,160,0.38)";
                    e.currentTarget.style.background  = "rgba(0,245,160,0.08)";
                    e.currentTarget.style.color       = "#00f5a0";
                    e.currentTarget.style.transform   = "translateY(-2px)";
                    e.currentTarget.style.boxShadow   = "0 8px 24px rgba(0,245,160,0.1)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                    e.currentTarget.style.background  = "rgba(255,255,255,0.03)";
                    e.currentTarget.style.color       = "rgba(255,255,255,0.62)";
                    e.currentTarget.style.transform   = "translateY(0)";
                    e.currentTarget.style.boxShadow   = "none";
                  }}
                >
                  <span style={{ fontSize:18 }}>{action.icon}</span>
                  <span>{action.label}</span>
                  <span style={{ color:"#00f5a0", fontWeight:800, fontSize:13 }}>+{action.xp}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Prestige */}
          {canPrestige(stats) && (
            <div className="gam-card" style={{ border:"1px solid rgba(251,191,36,0.32)", background:"rgba(251,191,36,0.035)" }}>
              <div style={{ fontSize:11, color:"#fbbf24", letterSpacing:"0.12em", marginBottom:14, fontWeight:600 }}>✨ PRESTIGE AVAILABLE</div>
              <p style={{ color:"rgba(255,255,255,0.48)", fontSize:14, marginBottom:18, lineHeight:1.65 }}>
                Max level reach kar liya! Prestige karo — XP reset hoga lekin badges, chats aur streak safe rahenge. +1 Prestige star milega.
              </p>
              {!prestigeConfirm ? (
                <button className="prestige-btn" onClick={() => setPrestigeConfirm(true)}>♾️ Prestige Karo</button>
              ) : (
                <div style={{ display:"flex", gap:12 }}>
                  <button onClick={handlePrestige} style={{ flex:1, padding:"15px", borderRadius:14, border:"none", background:"linear-gradient(135deg,#fbbf24,#fb923c)", color:"#030608", fontWeight:800, cursor:"pointer", fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:15 }}>
                    Confirm ✓
                  </button>
                  <button onClick={() => setPrestigeConfirm(false)} style={{ flex:1, padding:"15px", borderRadius:14, border:"1px solid rgba(255,255,255,0.1)", background:"rgba(255,255,255,0.04)", color:"rgba(255,255,255,0.45)", cursor:"pointer", fontSize:14 }}>
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ════════════════ MISSIONS ════════════════ */}
      {section === "missions" && (
        <div className="section-content" style={{ display:"flex", flexDirection:"column", gap:20 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
            <div>
              <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:24, marginBottom:5 }}>🎯 Daily Missions</h3>
              <p style={{ color:"rgba(255,255,255,0.32)", fontSize:13 }}>Roz naye missions — complete karo, XP kamao</p>
            </div>
            <div style={{ padding:"9px 18px", borderRadius:14, background:"rgba(0,245,160,0.08)", border:"1px solid rgba(0,245,160,0.22)", fontSize:13, color:"#00f5a0", fontWeight:700 }}>
              {missions.filter(m => m.completed).length}/{missions.length} Done
            </div>
          </div>

          {missions.length > 0 ? (
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {missions.map((m, i) => <MissionCard key={i} mission={m}/>)}
            </div>
          ) : (
            <div className="gam-card" style={{ textAlign:"center", padding:"52px 24px" }}>
              <div style={{ fontSize:52, marginBottom:14 }}>📋</div>
              <p style={{ color:"rgba(255,255,255,0.38)", fontSize:14 }}>Kal ke missions kal milenge — daily login karo!</p>
            </div>
          )}

          <div className="gam-card" style={{ display:"flex", alignItems:"center", gap:20 }}>
            <div style={{ width:60, height:60, borderRadius:18, background:"rgba(251,146,60,0.1)", border:"1px solid rgba(251,146,60,0.22)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:30, flexShrink:0, boxShadow:"0 0 24px rgba(251,146,60,0.15)" }}>🎖️</div>
            <div>
              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:30, color:"#fb923c" }}>{stats.totalMissions || 0}</div>
              <div style={{ fontSize:13, color:"rgba(255,255,255,0.38)" }}>Total missions ever completed</div>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════ BADGES ════════════════ */}
      {section === "badges" && (
        <div className="section-content" style={{ display:"flex", flexDirection:"column", gap:20 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
            <div>
              <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:24, marginBottom:5 }}>🏅 Badge Collection</h3>
              <p style={{ color:"rgba(255,255,255,0.32)", fontSize:13 }}>{earned.length} / {ALL_BADGES.length} unlocked</p>
            </div>
            <div className="tab-scroll" style={{ gap:8, marginBottom:0 }}>
              {["all","earned","locked"].map(f => (
                <button key={f} className={`gam-tab-btn ${badgeFilter === f ? "active" : ""}`} onClick={() => setBadgeFilter(f)} style={{ fontSize:12 }}>
                  {f === "all" ? "All" : f === "earned" ? `✅ Earned (${earned.length})` : `🔒 Locked (${locked.length})`}
                </button>
              ))}
            </div>
          </div>

          {/* Rarity legend */}
          <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
            {Object.entries(RARITY_COLORS).map(([key, { label, color }]) => (
              <span key={key} style={{ fontSize:11, padding:"4px 12px", borderRadius:20, background:`${color}14`, color, border:`1px solid ${color}28`, fontWeight:600 }}>{label}</span>
            ))}
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {filteredBadges.map(badge => (
              <BadgeCard key={badge.id} badge={badge} earned={stats.badges?.includes(badge.id)}/>
            ))}
          </div>
        </div>
      )}

      {/* ════════════════ LEVELS ════════════════ */}
      {section === "levels" && (
        <div className="section-content" style={{ display:"flex", flexDirection:"column", gap:20 }}>
          <div>
            <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:24, marginBottom:5 }}>🏆 Level Journey</h3>
            <p style={{ color:"rgba(255,255,255,0.32)", fontSize:13 }}>10 levels · har level ka unique perk hai</p>
          </div>

          {/* Current level mini hero */}
          <div style={{ background:`linear-gradient(135deg,${level.bg},rgba(3,6,8,0.96))`, border:`1px solid ${level.color}30`, borderRadius:22, padding:28, position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", right:-50, top:-50, width:200, height:200, borderRadius:"50%", background:`radial-gradient(circle,${level.color}15,transparent 70%)`, pointerEvents:"none" }}/>
            <div style={{ display:"flex", alignItems:"center", gap:22, flexWrap:"wrap", position:"relative" }}>
              <XPRing3D pct={progress} size={92} color={level.color}>
                <div style={{ fontSize:28 }}>{level.icon}</div>
              </XPRing3D>
              <div>
                <div className="neon-label" style={{ marginBottom:4 }}>YOU ARE HERE</div>
                <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:26, color:level.color }}>{level.title}</div>
                {next && <div style={{ fontSize:13, color:"rgba(255,255,255,0.38)", marginTop:5 }}>Next: {next.icon} {next.title} at {next.minXP} XP</div>}
              </div>
            </div>
          </div>

          {/* Level nodes */}
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {LEVELS.map((lv, i) => {
              const reached   = stats.xp >= lv.minXP;
              const isCurrent = getLevel(stats.xp).level === lv.level;
              const cls = isCurrent ? "current" : reached ? "reached" : "locked";
              return (
                <div key={i} className={`level-node ${cls}`}>
                  <div className="lv-icon" style={{
                    width:46, height:46, borderRadius:15, fontSize:24,
                    background: reached ? lv.bg : "rgba(255,255,255,0.03)",
                    border:`1px solid ${reached ? lv.color + "45" : "rgba(255,255,255,0.055)"}`,
                    display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0,
                    boxShadow: isCurrent ? `0 0 24px ${lv.color}55` : "none",
                  }}>{lv.icon}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:3 }}>
                      <span style={{ fontWeight:700, fontSize:15, color: reached ? lv.color : "rgba(255,255,255,0.22)" }}>Lv.{lv.level} — {lv.title}</span>
                      {isCurrent && <span style={{ fontSize:11, padding:"2px 10px", borderRadius:20, background:"rgba(0,245,160,0.1)", color:"#00f5a0", border:"1px solid rgba(0,245,160,0.25)", fontWeight:600 }}>← Current</span>}
                    </div>
                    <div style={{ fontSize:12, color:"rgba(255,255,255,0.28)" }}>{lv.minXP} XP required</div>
                  </div>
                  <div style={{
                    width:28, height:28, borderRadius:"50%",
                    background: reached ? `linear-gradient(135deg,${lv.color},${lv.color}99)` : "rgba(255,255,255,0.05)",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:13, color:"#030608", fontWeight:800, flexShrink:0,
                    boxShadow: reached ? `0 0 16px ${lv.color}60` : "none",
                  }}>{reached ? "✓" : ""}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ════════════════ ANALYTICS ════════════════ */}
      {section === "analytics" && (
        <div className="section-content" style={{ display:"flex", flexDirection:"column", gap:20 }}>
          <div>
            <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:24, marginBottom:5 }}>📈 XP Analytics</h3>
            <p style={{ color:"rgba(255,255,255,0.32)", fontSize:13 }}>Tumhari learning patterns aur activity</p>
          </div>

          {/* Weekly chart */}
          <div className="gam-card">
            <div className="neon-label">THIS WEEK'S XP</div>
            <WeeklyChart weeklyXP={stats.weeklyXP || [0,0,0,0,0,0,0]}/>
            <div style={{ display:"flex", justifyContent:"space-between", marginTop:14, fontSize:12, color:"rgba(255,255,255,0.28)" }}>
              <span>Today: <span style={{ color:"#00f5a0", fontWeight:700 }}>{stats.dailyXP || 0} XP</span></span>
              <span>Week: <span style={{ color:"#00d9f5", fontWeight:700 }}>{(stats.weeklyXP || []).reduce((a, b) => a + b, 0)} XP</span></span>
            </div>
          </div>

          {/* Category breakdown */}
          <div className="gam-card">
            <div className="neon-label">XP BY CATEGORY</div>
            <CategoryBreakdown xpHistory={stats.xpHistory}/>
          </div>

          {/* All-time stats */}
          <div className="gam-card">
            <div className="neon-label">ALL-TIME STATS</div>
            {[
              { label:"Total XP Earned",   val:stats.totalXPEarned||stats.xp, color:"#00f5a0", icon:"⚡" },
              { label:"Current XP",        val:stats.xp,                       color:"#00d9f5", icon:"💎" },
              { label:"Badges Unlocked",   val:`${earned.length}/${ALL_BADGES.length}`, color:"#fbbf24", icon:"🏅" },
              { label:"Total Logins",      val:stats.totalLogins||0,           color:"#fb923c", icon:"📅" },
              { label:"Missions Done",     val:stats.totalMissions||0,         color:"#f472b6", icon:"🎯" },
              { label:"Best Streak",       val:`${stats.maxStreak||0} days`,   color:"#a78bfa", icon:"🔥" },
            ].map((s, i) => (
              <div key={i} className="stat-row">
                <span style={{ fontSize:13, color:"rgba(255,255,255,0.42)", display:"flex", alignItems:"center", gap:9 }}>
                  <span>{s.icon}</span>{s.label}
                </span>
                <span style={{ fontWeight:800, color:s.color, fontSize:15, fontFamily:"'Bricolage Grotesque',sans-serif" }}>{s.val}</span>
              </div>
            ))}
          </div>

          {/* XP History */}
          {(stats.xpHistory?.length || 0) > 0 && (
            <div className="gam-card">
              <div className="neon-label">RECENT ACTIVITY</div>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {[...stats.xpHistory].reverse().slice(0, 12).map((h, i) => {
                  const catColor = h.category==="streak"?"#fb923c":h.category==="social"?"#00d9f5":h.category==="learning"?"#00f5a0":h.category==="profile"?"#a78bfa":"#fbbf24";
                  return (
                    <div key={i} className="xp-history-row" style={{ animationDelay:`${i * 0.04}s` }}>
                      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                        <div style={{ width:36, height:36, borderRadius:10, background:`${catColor}12`, border:`1px solid ${catColor}28`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:17, flexShrink:0 }}>{h.icon}</div>
                        <div>
                          <div style={{ fontSize:13, color:"rgba(255,255,255,0.72)", fontWeight:500 }}>{h.label}</div>
                          <div style={{ fontSize:11, color:"rgba(255,255,255,0.22)", marginTop:1 }}>
                            {new Date(h.time).toLocaleString("en-IN", { day:"numeric", month:"short", hour:"2-digit", minute:"2-digit" })}
                          </div>
                        </div>
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <span style={{ fontSize:11, padding:"3px 9px", borderRadius:8, background:`${catColor}14`, color:catColor, fontWeight:600 }}>{h.category}</span>
                        <span style={{ fontWeight:800, color:"#00f5a0", fontSize:16, fontFamily:"'Bricolage Grotesque',sans-serif" }}>+{h.xp}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}