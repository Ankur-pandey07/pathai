// src/pages/Dashboard/Dashboard.jsx
import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { signOut } from "firebase/auth";
import * as THREE from "three";
import { extractTextFromPDF, parseResumeLocally } from "../../utils/pdfExtract";
import {
  loadGamificationStats, saveGamificationStats,
  processLogin, awardXP,
  getLevel, getNextLevel,
  ALL_BADGES, XP_ACTIONS, getDefaultStats,
} from "../../utils/gamification";
import GamificationTab from "../../components/GamificationTab";
import ProgressTab from "../../components/ProgressTab";
import StudyTimer from "../../components/StudyTimer";
import JobFinder from "../../components/JobFinder";
import Leaderboard from "../../components/Leaderboard";
import CertificateTracker from "../../components/CertificateTracker";

// ─────────────────────────────────────────
// 🌌 GALAXY BACKGROUND (No DNA)
// ─────────────────────────────────────────
function GalaxyBG() {
  const ref = useRef(null);
  useEffect(() => {
    const mount = ref.current;
    if (!mount) return;
    const w = mount.clientWidth, h = mount.clientHeight;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 1000);
    camera.position.set(0, 0, 6);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // ── GALAXY STARS ──
    const starCount = 1800;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 6 + Math.random() * 16;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i * 3 + 2] = r * Math.cos(phi);
      const t = Math.random();
      if (t < 0.33) { starColors[i*3]=0; starColors[i*3+1]=0.96; starColors[i*3+2]=0.63; }
      else if (t < 0.66) { starColors[i*3]=0; starColors[i*3+1]=0.85; starColors[i*3+2]=0.96; }
      else { starColors[i*3]=0.8; starColors[i*3+1]=0.8; starColors[i*3+2]=1.0; }
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.045, vertexColors: true, transparent: true, opacity: 0.8 }));
    scene.add(stars);

    // ── NEBULA RINGS ──
    const rings = [
      { r: 4.2, tube: 0.05, color: 0x00f5a0, opacity: 0.07, rx: Math.PI/4, ry: 0, rz: 0 },
      { r: 5.8, tube: 0.03, color: 0x00d9f5, opacity: 0.045, rx: -Math.PI/5, ry: Math.PI/6, rz: 0 },
      { r: 7.2, tube: 0.025, color: 0xa78bfa, opacity: 0.03, rx: Math.PI/3, ry: -Math.PI/4, rz: Math.PI/8 },
    ];
    const ringMeshes = rings.map(cfg => {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.r, cfg.tube, 8, 120),
        new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: cfg.opacity, wireframe: false })
      );
      m.rotation.set(cfg.rx, cfg.ry, cfg.rz);
      scene.add(m);
      return m;
    });

    // ── FLOATING PARTICLES (close) ──
    const floatCount = 120;
    const floatGeo = new THREE.BufferGeometry();
    const floatPos = new Float32Array(floatCount * 3);
    for (let i = 0; i < floatCount; i++) {
      floatPos[i*3] = (Math.random()-0.5)*10;
      floatPos[i*3+1] = (Math.random()-0.5)*8;
      floatPos[i*3+2] = (Math.random()-0.5)*4;
    }
    floatGeo.setAttribute("position", new THREE.BufferAttribute(floatPos, 3));
    const floats = new THREE.Points(floatGeo, new THREE.PointsMaterial({ size: 0.02, color: 0x00f5a0, transparent: true, opacity: 0.35 }));
    scene.add(floats);

    let mx = 0, my = 0, tx = 0, ty = 0;
    const onMouse = (e) => { mx = (e.clientX/window.innerWidth-0.5)*2; my = -(e.clientY/window.innerHeight-0.5)*2; };
    window.addEventListener("mousemove", onMouse);

    let t = 0, id;
    const animate = () => {
      id = requestAnimationFrame(animate); t += 0.004;
      tx += (mx*0.25 - tx) * 0.04;
      ty += (my*0.25 - ty) * 0.04;
      stars.rotation.y = t * 0.06;
      stars.rotation.x = t * 0.02;
      floats.rotation.y = -t * 0.08;
      ringMeshes[0].rotation.z += 0.0006;
      ringMeshes[1].rotation.y += 0.0004;
      ringMeshes[2].rotation.x += 0.0003;
      camera.position.x += (tx*0.5 - camera.position.x) * 0.04;
      camera.position.y += (ty*0.5 - camera.position.y) * 0.04;
      camera.lookAt(scene.position);
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w2 = mount.clientWidth, h2 = mount.clientHeight;
      renderer.setSize(w2, h2); camera.aspect = w2/h2; camera.updateProjectionMatrix();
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
  return <div ref={ref} style={{ position: "absolute", inset: 0 }} />;
}

// ─────────────────────────────────────────
// 🎨 ABSTRACT 3D CSS ART PER CARD
// ─────────────────────────────────────────
function CardArt({ type }) {
  const arts = {
    roadmap: (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", width: 70, height: 70, borderRadius: "50%", border: "2px solid rgba(0,245,160,0.5)", boxShadow: "0 0 20px rgba(0,245,160,0.2)", animation: "spin3d 8s linear infinite" }} />
        <div style={{ position: "absolute", width: 45, height: 45, borderRadius: "50%", border: "1.5px solid rgba(0,217,245,0.6)", animation: "spin3d 5s linear infinite reverse" }} />
        <div style={{ width: 18, height: 18, borderRadius: "50%", background: "linear-gradient(135deg,#00f5a0,#00d9f5)", boxShadow: "0 0 16px rgba(0,245,160,0.6)" }} />
        {[0,1,2,3].map(i => (
          <div key={i} style={{ position: "absolute", width: 6, height: 6, borderRadius: "50%", background: "#00f5a0", opacity: 0.7,
            top: `${50 + 38*Math.sin(i*Math.PI/2)}%`, left: `${50 + 38*Math.cos(i*Math.PI/2)}%`, transform: "translate(-50%,-50%)", boxShadow: "0 0 8px #00f5a0" }} />
        ))}
      </div>
    ),
    skills: (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {[0,1,2,3,4,5].map(i => (
          <div key={i} style={{ position: "absolute", width: `${28+i*8}px`, height: `${28+i*8}px`,
            border: `1px solid rgba(0,${150+i*15},${200+i*8},${0.5-i*0.06})`,
            borderRadius: `${10+i*4}px`, transform: `rotate(${i*15}deg)`, animation: `floatArt ${3+i*0.5}s ease-in-out infinite alternate` }} />
        ))}
        <div style={{ width: 14, height: 14, background: "linear-gradient(135deg,#00d9f5,#a78bfa)", borderRadius: 4, boxShadow: "0 0 14px rgba(0,217,245,0.8)" }} />
      </div>
    ),
    rewards: (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {[0,1,2].map(i => (
          <div key={i} style={{ position: "absolute", width: `${24+i*18}px`, height: `${24+i*18}px`,
            background: `linear-gradient(${135+i*45}deg,rgba(251,191,36,${0.3-i*0.08}),rgba(251,146,60,${0.2-i*0.05}))`,
            borderRadius: "50%", filter: "blur(2px)", animation: `pulse3d ${2+i}s ease-in-out infinite alternate` }} />
        ))}
        <div style={{ position: "relative", zIndex: 1, width: 26, height: 26, background: "linear-gradient(135deg,#fbbf24,#fb923c)", borderRadius: "50%", boxShadow: "0 0 20px rgba(251,191,36,0.7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>✦</div>
      </div>
    ),
    leaderboard: (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 5, padding: "10px 14px 14px" }}>
        {[60,85,100,72,50].map((h,i) => (
          <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: "4px 4px 0 0",
            background: i===2 ? "linear-gradient(to top,#fbbf24,#fb923c)" : i===1||i===3 ? "linear-gradient(to top,#00d9f5,#00f5a0)" : "linear-gradient(to top,rgba(0,245,160,0.3),rgba(0,217,245,0.2))",
            boxShadow: i===2 ? "0 0 12px rgba(251,191,36,0.5)" : "none",
            animation: `barRise 0.6s ${i*0.1}s ease both` }} />
        ))}
      </div>
    ),
    certificates: (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 72, height: 52, border: "1.5px solid rgba(167,139,250,0.6)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 4, boxShadow: "0 0 20px rgba(167,139,250,0.2)", background: "rgba(167,139,250,0.05)" }}>
          <div style={{ width: 32, height: 3, borderRadius: 2, background: "linear-gradient(90deg,#a78bfa,#00d9f5)" }} />
          <div style={{ width: 24, height: 2, borderRadius: 2, background: "rgba(255,255,255,0.2)" }} />
          <div style={{ width: 28, height: 2, borderRadius: 2, background: "rgba(255,255,255,0.15)" }} />
        </div>
        <div style={{ position: "absolute", bottom: 10, right: 10, width: 20, height: 20, borderRadius: "50%", background: "linear-gradient(135deg,#fbbf24,#fb923c)", boxShadow: "0 0 12px rgba(251,191,36,0.6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9 }}>★</div>
      </div>
    ),
    timer: (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", border: "2px solid rgba(244,114,182,0.4)", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", width: "100%", height: "100%", borderRadius: "50%", border: "2px solid transparent", borderTopColor: "#f472b6", animation: "spin3d 3s linear infinite", boxShadow: "0 0 12px rgba(244,114,182,0.4)" }} />
          <div style={{ fontFamily: "monospace", fontSize: 13, color: "#f472b6", fontWeight: 700 }}>25:00</div>
        </div>
        {[0,1,2,3,4,5,6,7].map(i => (
          <div key={i} style={{ position: "absolute", width: 4, height: 4, borderRadius: "50%", background: "rgba(244,114,182,0.5)",
            top: `${50 + 44*Math.sin(i*Math.PI/4)}%`, left: `${50 + 44*Math.cos(i*Math.PI/4)}%`, transform: "translate(-50%,-50%)" }} />
        ))}
      </div>
    ),
    jobs: (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, flexDirection: "column", padding: 12 }}>
        {[["Senior Dev","🟢"],["ML Engineer","🟡"],["UI Designer","🟢"]].map(([title,dot],i) => (
          <div key={i} style={{ width: "100%", padding: "5px 8px", borderRadius: 6, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 6, animation: `fadeUpCard 0.4s ${i*0.1}s ease both` }}>
            <span style={{ fontSize: 7 }}>{dot}</span>
            <span style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>{title}</span>
          </div>
        ))}
      </div>
    ),
    profile: (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#00f5a0,#00d9f5)", boxShadow: "0 0 16px rgba(0,245,160,0.5)" }} />
          <div style={{ width: 50, height: 3, borderRadius: 2, background: "linear-gradient(90deg,#00f5a0,#00d9f5)", opacity: 0.8 }} />
          <div style={{ width: 36, height: 2, borderRadius: 2, background: "rgba(255,255,255,0.2)" }} />
          <div style={{ width: 42, height: 2, borderRadius: 2, background: "rgba(255,255,255,0.15)" }} />
        </div>
        <div style={{ position: "absolute", top: 8, right: 8, width: 16, height: 16, borderRadius: 4, background: "rgba(0,245,160,0.15)", border: "1px solid rgba(0,245,160,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, color: "#00f5a0" }}>✓</div>
      </div>
    ),
    progress: (
      <div style={{ position: "relative", width: "100%", height: "100%", padding: 12, display: "flex", flexDirection: "column", justifyContent: "center", gap: 7 }}>
        {[["Daily Goal","78%","#00f5a0"],["Weekly","55%","#00d9f5"],["Monthly","32%","#a78bfa"]].map(([label,pct,color],i) => (
          <div key={i}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ fontSize: 9, color: "rgba(255,255,255,0.4)" }}>{label}</span>
              <span style={{ fontSize: 9, color }}>{pct}</span>
            </div>
            <div style={{ height: 3, borderRadius: 2, background: "rgba(255,255,255,0.08)" }}>
              <div style={{ height: "100%", width: pct, borderRadius: 2, background: color, boxShadow: `0 0 6px ${color}80`, animation: `barRise 0.8s ${i*0.15}s ease both` }} />
            </div>
          </div>
        ))}
      </div>
    ),
    resources: (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5, padding: 10 }}>
          {["YT","📖","🎓","💻"].map((icon,i) => (
            <div key={i} style={{ width: 28, height: 28, borderRadius: 6, background: "rgba(0,245,160,0.08)", border: "1px solid rgba(0,245,160,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, animation: `fadeUpCard 0.4s ${i*0.08}s ease both` }}>
              {icon}
            </div>
          ))}
        </div>
      </div>
    ),
    chat: (
      <div style={{ position: "relative", width: "100%", height: "100%", padding: "10px 12px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 }}>
        {[{text:"Career advice?",user:true},{text:"Sure! Let's plan...",user:false}].map((msg,i) => (
          <div key={i} style={{ display: "flex", justifyContent: msg.user ? "flex-end" : "flex-start" }}>
            <div style={{ padding: "4px 8px", borderRadius: msg.user ? "10px 10px 2px 10px" : "10px 10px 10px 2px", background: msg.user ? "linear-gradient(135deg,rgba(0,245,160,0.3),rgba(0,217,245,0.2))" : "rgba(255,255,255,0.06)", fontSize: 9, color: msg.user ? "#00f5a0" : "rgba(255,255,255,0.6)", border: "1px solid", borderColor: msg.user ? "rgba(0,245,160,0.3)" : "rgba(255,255,255,0.08)", maxWidth: "80%", animation: `fadeUpCard 0.4s ${i*0.15}s ease both` }}>
              {msg.text}
            </div>
          </div>
        ))}
        <div style={{ position: "absolute", bottom: 8, left: 12, right: 12, height: 20, borderRadius: 10, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", padding: "0 8px" }}>
          <div style={{ width: 60, height: 2, borderRadius: 1, background: "rgba(255,255,255,0.15)", animation: "pulse 2s infinite" }} />
        </div>
      </div>
    ),
  };
  return arts[type] || arts.chat;
}

// ─────────────────────────────────────────
// 🃏 FEATURE CARD with 3D CSS Art
// ─────────────────────────────────────────
function FeatureCard3D({ artKey, title, desc, tab, onTabChange, accentColor = "#00f5a0", delay = 0 }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={() => onTabChange(tab)} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        borderRadius: 20, cursor: "pointer", overflow: "hidden",
        background: "rgba(255,255,255,0.025)",
        border: `1px solid ${hov ? accentColor + "40" : "rgba(255,255,255,0.07)"}`,
        transition: "all 0.35s cubic-bezier(0.23,1,0.32,1)",
        transform: hov ? "translateY(-8px) scale(1.02)" : "none",
        boxShadow: hov ? `0 24px 60px rgba(0,0,0,0.4), 0 0 0 1px ${accentColor}20` : "0 4px 16px rgba(0,0,0,0.2)",
        animation: `fadeUpCard 0.6s ${delay}s ease both`,
        backdropFilter: "blur(12px)",
        display: "flex", flexDirection: "column",
      }}>
      {/* Art area */}
      <div style={{
        height: 120, position: "relative", overflow: "hidden",
        background: `radial-gradient(ellipse at center, ${accentColor}12 0%, rgba(3,6,8,0.8) 70%)`,
        borderBottom: `1px solid ${hov ? accentColor + "25" : "rgba(255,255,255,0.05)"}`,
      }}>
        {/* Glow blob */}
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 50%, ${accentColor}18, transparent 70%)`, opacity: hov ? 1 : 0.5, transition: "opacity 0.3s" }} />
        <CardArt type={artKey} />
      </div>

      {/* Text area */}
      <div style={{ padding: "16px 18px 18px", flex: 1 }}>
        <h3 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 6, color: hov ? accentColor : "#fff", transition: "color 0.25s" }}>{title}</h3>
        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.38)", lineHeight: 1.6, margin: 0 }}>{desc}</p>
        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: accentColor, fontWeight: 600, opacity: hov ? 1 : 0, transform: hov ? "translateX(0)" : "translateX(-8px)", transition: "all 0.25s" }}>
          Open <span>→</span>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 🔔 XP TOAST
// ─────────────────────────────────────────
function XPToast({ toast, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  if (!toast) return null;
  return (
    <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 9999, background: "rgba(3,6,8,0.97)", border: "1px solid rgba(0,245,160,0.45)", borderRadius: 20, padding: "16px 24px", minWidth: 250, boxShadow: "0 8px 48px rgba(0,245,160,0.25)", animation: "slideInRight 0.45s cubic-bezier(0.34,1.56,0.64,1)", display: "flex", alignItems: "center", gap: 14, backdropFilter: "blur(20px)" }}>
      <div style={{ fontSize: 34 }}>{toast.icon}</div>
      <div>
        <div style={{ fontWeight: 800, fontSize: 14, color: "#00f5a0", fontFamily: "'Bricolage Grotesque',sans-serif" }}>{toast.title}</div>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 3 }}>{toast.desc}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 📊 LEVEL BAR
// ─────────────────────────────────────────
function LevelBar({ gamStats }) {
  const cur = getLevel(gamStats.xp);
  const next = getNextLevel?.(gamStats.xp);
  const pct = next ? Math.min(100, ((gamStats.xp - cur.minXP) / (next.minXP - cur.minXP)) * 100) : 100;
  return (
    <div style={{ padding: "16px 22px", borderRadius: 16, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(12px)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 24 }}>{cur.icon}</span>
          <div>
            <div style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 700, fontSize: 15, color: cur.color || "#00f5a0" }}>{cur.title}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>{gamStats.xp} XP total</div>
          </div>
        </div>
        {next && <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", textAlign: "right" }}>Next: <span style={{ color: "#00f5a0" }}>{next.title}</span> {next.icon}<br /><span style={{ color: "rgba(255,255,255,0.2)" }}>{next.minXP - gamStats.xp} XP away</span></div>}
      </div>
      <div style={{ height: 5, borderRadius: 3, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg,${cur.color || "#00f5a0"},#00d9f5)`, borderRadius: 3, transition: "width 1.2s ease", boxShadow: "0 0 10px rgba(0,245,160,0.4)" }} />
      </div>
      {next && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.22)", marginTop: 6, textAlign: "right" }}>{Math.round(pct)}% to {next.title}</div>}
    </div>
  );
}

// ─────────────────────────────────────────
// 📌 STAT CARD
// ─────────────────────────────────────────
function StatCard({ icon, value, label, color = "#00f5a0", onClick, delay = 0 }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background: hov ? "rgba(0,245,160,0.06)" : "rgba(255,255,255,0.03)", border: `1px solid ${hov ? "rgba(0,245,160,0.3)" : "rgba(255,255,255,0.07)"}`, borderRadius: 18, padding: "20px 16px", cursor: onClick ? "pointer" : "default", transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)", transform: hov ? "translateY(-5px)" : "none", boxShadow: hov ? "0 16px 40px rgba(0,245,160,0.1)" : "none", animation: `fadeUpCard 0.6s ${delay}s ease both`, backdropFilter: "blur(10px)" }}>
      <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 22, background: `linear-gradient(135deg,${color},#00d9f5)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 3 }}>{value}</div>
      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", letterSpacing: "0.04em" }}>{label}</div>
      {onClick && <div style={{ marginTop: 6, fontSize: 11, color: "#00f5a0", opacity: hov ? 1 : 0, transition: "opacity 0.2s" }}>View →</div>}
    </div>
  );
}

// ─────────────────────────────────────────
// 🦶 PREMIUM FOOTER
// ─────────────────────────────────────────
function DashboardFooter({ gamStats, userData }) {
  const cur = getLevel(gamStats?.xp || 0);
  return (
    <footer style={{ marginTop: 80, borderTop: "1px solid rgba(255,255,255,0.06)", background: "rgba(3,6,8,0.95)", backdropFilter: "blur(20px)", padding: "60px 24px 32px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>

        {/* Top row */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 40, marginBottom: 56, flexWrap: "wrap" }}>

          {/* Brand column */}
          <div>
            <div style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 28, marginBottom: 14 }}>
              <span style={{ background: "linear-gradient(135deg,#00f5a0,#00d9f5)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Path</span>
              <span style={{ color: "#fff" }}>AI</span>
            </div>
            <p style={{ color: "rgba(255,255,255,0.38)", fontSize: 13, lineHeight: 1.8, marginBottom: 20, maxWidth: 280 }}>
              Your AI-powered career companion. Personalized roadmaps, skill tracking, and 24/7 guidance — built for the next generation of Indian professionals.
            </p>
            {/* Social links */}
            <div style={{ display: "flex", gap: 10 }}>
              {[
                { icon: "𝕏", label: "Twitter", color: "#1DA1F2" },
                { icon: "in", label: "LinkedIn", color: "#0077B5" },
                { icon: "gh", label: "GitHub", color: "#fff" },
                { icon: "▶", label: "YouTube", color: "#FF0000" },
              ].map((s, i) => (
                <div key={i} title={s.label} style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.5)", transition: "all 0.2s", fontFamily: "monospace" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = s.color + "60"; e.currentTarget.style.color = s.color; e.currentTarget.style.background = s.color + "15"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "rgba(255,255,255,0.5)"; e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                >{s.icon}</div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.15em", color: "#00f5a0", marginBottom: 18 }}>PLATFORM</div>
            {["Roadmap", "Skills Tracker", "AI Chat", "Study Timer", "Job Finder", "Leaderboard"].map((link, i) => (
              <div key={i} style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", marginBottom: 10, cursor: "pointer", transition: "color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.color = "#00f5a0"}
                onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.4)"}
              >{link}</div>
            ))}
          </div>

          {/* Resources */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.15em", color: "#00d9f5", marginBottom: 18 }}>RESOURCES</div>
            {["Free Courses", "Interview Prep", "Resume Tips", "Career Blog", "Certificates", "Community"].map((link, i) => (
              <div key={i} style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", marginBottom: 10, cursor: "pointer", transition: "color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.color = "#00d9f5"}
                onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.4)"}
              >{link}</div>
            ))}
          </div>

          {/* Contact */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.15em", color: "#a78bfa", marginBottom: 18 }}>CONTACT</div>
            {["hello@pathai.in", "support@pathai.in", "careers@pathai.in"].map((email, i) => (
              <div key={i} style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 10, cursor: "pointer", transition: "color 0.2s", wordBreak: "break-all" }}
                onMouseEnter={e => e.currentTarget.style.color = "#a78bfa"}
                onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.35)"}
              >{email}</div>
            ))}
            <div style={{ marginTop: 20, padding: "10px 14px", borderRadius: 10, background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.2)" }}>
              <div style={{ fontSize: 10, color: "#a78bfa", fontWeight: 700, letterSpacing: "0.1em", marginBottom: 4 }}>MADE WITH</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>💙 React + Vite + Firebase + Groq AI</div>
            </div>
          </div>
        </div>

        {/* Stats showcase */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 40, padding: "24px", borderRadius: 20, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
          {[
            { val: "10K+", label: "Students Guided", color: "#00f5a0" },
            { val: "50+", label: "Career Paths", color: "#00d9f5" },
            { val: "500+", label: "Free Resources", color: "#a78bfa" },
            { val: "24/7", label: "AI Availability", color: "#fbbf24" },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 26, color: s.color, marginBottom: 4, textShadow: `0 0 20px ${s.color}50` }}>{s.val}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: "0.05em" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tagline banner */}
        <div style={{ textAlign: "center", padding: "24px", borderRadius: 16, background: "linear-gradient(135deg,rgba(0,245,160,0.06),rgba(0,217,245,0.04))", border: "1px solid rgba(0,245,160,0.12)", marginBottom: 32 }}>
          <div style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 18, marginBottom: 8, background: "linear-gradient(135deg,#00f5a0,#00d9f5)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            "Your career journey, powered by AI"
          </div>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 13, margin: 0 }}>
            PathAI helps you go from confusion to clarity — one step at a time.
          </p>
          {userData && (
            <div style={{ marginTop: 12, display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 50, background: "rgba(0,245,160,0.08)", border: "1px solid rgba(0,245,160,0.2)" }}>
              <span style={{ fontSize: 14 }}>{cur.icon}</span>
              <span style={{ fontSize: 12, color: "#00f5a0", fontWeight: 600 }}>{userData.name?.split(" ")[0]} — {cur.title} • {gamStats?.xp || 0} XP</span>
            </div>
          )}
        </div>

        {/* Bottom bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.2)" }}>© {new Date().getFullYear()} PathAI. All rights reserved.</div>
          <div style={{ display: "flex", gap: 20 }}>
            {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((link, i) => (
              <div key={i} style={{ fontSize: 12, color: "rgba(255,255,255,0.25)", cursor: "pointer", transition: "color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.color = "#00f5a0"}
                onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.25)"}
              >{link}</div>
            ))}
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.15)" }}>v2.0 · Built in India 🇮🇳</div>
        </div>
      </div>
    </footer>
  );
}

// ─────────────────────────────────────────
// 💊 TAB CONFIG
// ─────────────────────────────────────────
const PRIMARY_TABS = [
  { id: "home",     icon: "⌂",  label: "Home" },
  { id: "roadmap",  icon: "◈",  label: "Roadmap" },
  { id: "skills",   icon: "◎",  label: "Skills" },
  { id: "rewards",  icon: "✦",  label: "Rewards" },
  { id: "chat",     icon: "◉",  label: "AI Chat" },
  { id: "profile",  icon: "◑",  label: "Profile" },
];
const MORE_TABS = [
  { id: "progress",     icon: "📊", label: "Progress" },
  { id: "leaderboard",  icon: "🏆", label: "Leaderboard" },
  { id: "certificates", icon: "📜", label: "Certificates" },
  { id: "timer",        icon: "⏱️", label: "Study Timer" },
  { id: "jobs",         icon: "💼", label: "Jobs" },
  { id: "resources",    icon: "📚", label: "Resources" },
];

// ─────────────────────────────────────────
// 🧭 FLOATING NAVBAR
// ─────────────────────────────────────────
function FloatingNav({ activeTab, setActiveTab, gamStats, userData, user, onLogout, saveMsg }) {
  const [showMore, setShowMore] = useState(false);
  const cur = getLevel(gamStats?.xp || 0);
  const isMoreActive = MORE_TABS.some(t => t.id === activeTab);

  useEffect(() => {
    const close = () => setShowMore(false);
    if (showMore) window.addEventListener("click", close, { once: true });
    return () => window.removeEventListener("click", close);
  }, [showMore]);

  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 200,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "10px 24px",
      background: "rgba(3,6,8,0.75)",
      backdropFilter: "blur(32px)",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      gap: 16,
    }}>
      {/* Logo */}
      <div onClick={() => setActiveTab("home")} style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 20, cursor: "pointer", flexShrink: 0 }}>
        <span style={{ background: "linear-gradient(135deg,#00f5a0,#00d9f5)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Path</span>
        <span style={{ color: "#fff" }}>AI</span>
      </div>

      {/* ── CENTER PILL BAR ── */}
      <div style={{
        display: "flex", alignItems: "center", gap: 4,
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 50, padding: "5px 8px",
        backdropFilter: "blur(20px)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.07)",
      }}>
        {PRIMARY_TABS.map(tab => {
          const active = activeTab === tab.id;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} title={tab.label}
              style={{
                display: "flex", alignItems: "center", gap: active ? 7 : 0,
                padding: active ? "8px 18px" : "8px 14px",
                borderRadius: 50, border: "none", cursor: "pointer",
                background: active ? "linear-gradient(135deg,rgba(0,245,160,0.22),rgba(0,217,245,0.15))" : "transparent",
                color: active ? "#00f5a0" : "rgba(255,255,255,0.45)",
                fontFamily: "'DM Sans',sans-serif", fontWeight: active ? 700 : 400,
                fontSize: 13, letterSpacing: active ? "0.01em" : 0,
                transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)",
                boxShadow: active ? "0 0 18px rgba(0,245,160,0.2), inset 0 1px 0 rgba(255,255,255,0.1)" : "none",
                whiteSpace: "nowrap", overflow: "hidden",
              }}>
              <span style={{ fontSize: active ? 15 : 16, fontFamily: "monospace", color: active ? "#00f5a0" : "rgba(255,255,255,0.45)", filter: active ? "drop-shadow(0 0 5px #00f5a0)" : "none", transition: "all 0.3s", lineHeight: 1 }}>{tab.icon}</span>
              {active && <span style={{ animation: "fadeInLabel 0.25s ease" }}>{tab.label}</span>}
            </button>
          );
        })}

        {/* More */}
        <div style={{ position: "relative" }}>
          <button onClick={e => { e.stopPropagation(); setShowMore(p => !p); }}
            style={{
              display: "flex", alignItems: "center", gap: isMoreActive ? 7 : 0,
              padding: isMoreActive ? "8px 18px" : "8px 14px",
              borderRadius: 50, border: "none", cursor: "pointer",
              background: isMoreActive ? "linear-gradient(135deg,rgba(0,245,160,0.22),rgba(0,217,245,0.15))" : "transparent",
              color: isMoreActive ? "#00f5a0" : "rgba(255,255,255,0.45)",
              fontSize: 13, fontFamily: "'DM Sans',sans-serif", fontWeight: 600,
              transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)", whiteSpace: "nowrap",
            }}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>⋯</span>
            {isMoreActive && <span style={{ animation: "fadeInLabel 0.25s ease" }}>{MORE_TABS.find(t => t.id === activeTab)?.label}</span>}
          </button>

          {showMore && (
            <div onClick={e => e.stopPropagation()} style={{
              position: "absolute", top: "calc(100% + 14px)", right: 0,
              background: "rgba(8,12,18,0.97)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 18, padding: "10px", minWidth: 200,
              boxShadow: "0 24px 64px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,245,160,0.08)",
              backdropFilter: "blur(30px)", animation: "dropIn 0.2s ease", zIndex: 300,
            }}>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.25)", letterSpacing: "0.12em", padding: "4px 12px 8px", fontWeight: 700 }}>MORE TOOLS</div>
              {MORE_TABS.map(tab => {
                const active = activeTab === tab.id;
                return (
                  <button key={tab.id} onClick={() => { setActiveTab(tab.id); setShowMore(false); }}
                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 12, border: "none", cursor: "pointer", background: active ? "rgba(0,245,160,0.12)" : "transparent", color: active ? "#00f5a0" : "rgba(255,255,255,0.55)", fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: active ? 600 : 400, textAlign: "left", transition: "all 0.15s" }}
                    onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "#fff"; } }}
                    onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.55)"; } }}
                  >
                    <span style={{ fontSize: 16 }}>{tab.icon}</span>
                    <span>{tab.label}</span>
                    {active && <span style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: "#00f5a0" }} />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        {saveMsg && <span style={{ fontSize: 11, color: saveMsg.includes("✅") || saveMsg.includes("✨") ? "#00f5a0" : "#ff8080" }}>{saveMsg}</span>}
        <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 14px", borderRadius: 50, background: "rgba(0,245,160,0.08)", border: "1px solid rgba(0,245,160,0.18)", color: "#00f5a0", fontSize: 12, fontWeight: 700 }}>
          <span>{cur.icon}</span><span>{gamStats?.xp || 0} XP</span>
        </div>
        <div onClick={() => setActiveTab("profile")} style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#00f5a0,#00d9f5)", display: "flex", alignItems: "center", justifyContent: "center", color: "#030608", fontWeight: 800, fontSize: 13, cursor: "pointer", flexShrink: 0, fontFamily: "'Bricolage Grotesque',sans-serif", boxShadow: "0 0 14px rgba(0,245,160,0.3)" }}>
          {(userData?.name || user?.displayName || user?.email || "U")[0].toUpperCase()}
        </div>
        <button onClick={onLogout} style={{ padding: "6px 14px", borderRadius: 50, background: "rgba(255,60,60,0.08)", border: "1px solid rgba(255,60,60,0.18)", color: "rgba(255,120,120,0.8)", cursor: "pointer", fontSize: 12, fontWeight: 600, transition: "all 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,60,60,0.18)"}
          onMouseLeave={e => e.currentTarget.style.background = "rgba(255,60,60,0.08)"}
        >Exit</button>
      </div>
    </nav>
  );
}

// ─────────────────────────────────────────
// 🏠 HOME TAB
// ─────────────────────────────────────────
function HomeTab({ userData, user, gamStats, lp, setActiveTab, navigate }) {
  const cur = getLevel(gamStats?.xp || 0);

  const featureCards = [
    { artKey: "roadmap",      title: "AI Roadmap",        desc: "Personalized step-by-step learning path based on your goals",       tab: "roadmap",      accent: "#00f5a0", delay: 0.00 },
    { artKey: "skills",       title: "Skills Tracker",    desc: "Detect current skills & discover what to learn next",               tab: "skills",       accent: "#00d9f5", delay: 0.05 },
    { artKey: "rewards",      title: "Rewards & XP",      desc: "Earn XP, level up and unlock exclusive badges",                     tab: "rewards",      accent: "#fbbf24", delay: 0.10 },
    { artKey: "leaderboard",  title: "Leaderboard",       desc: "Compete with top learners and climb the ranks",                     tab: "leaderboard",  accent: "#fb923c", delay: 0.15 },
    { artKey: "certificates", title: "Certificates",      desc: "Track and showcase your earned certifications",                     tab: "certificates", accent: "#a78bfa", delay: 0.20 },
    { artKey: "timer",        title: "Study Timer",       desc: "Pomodoro-powered focus sessions for deep work",                     tab: "timer",        accent: "#f472b6", delay: 0.25 },
    { artKey: "jobs",         title: "Jobs & Internships",desc: "Discover opportunities matched to your skill set",                  tab: "jobs",         accent: "#34d399", delay: 0.30 },
    { artKey: "profile",      title: "Smart Profile",     desc: "Upload PDF resume — AI auto-fills your entire profile",             tab: "profile",      accent: "#00f5a0", delay: 0.35 },
    { artKey: "progress",     title: "Progress Tracker",  desc: "Daily goals, streaks, and detailed analytics",                      tab: "progress",     accent: "#00d9f5", delay: 0.40 },
    { artKey: "resources",    title: "Free Resources",    desc: "Curated free courses and tutorials per roadmap phase",              tab: "resources",    accent: "#fbbf24", delay: 0.45 },
    { artKey: "chat",         title: "AI Career Chat",    desc: "24/7 Groq-powered mentor — context-aware to your profile",          tab: "chat",         accent: "#a78bfa", delay: 0.50 },
  ];

  return (
    <div>
      {/* ── SPLIT HERO ── */}
      <div style={{ position: "relative", minHeight: "88vh", overflow: "hidden", display: "flex", alignItems: "center" }}>
        <GalaxyBG />
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(0,245,160,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,245,160,0.025) 1px,transparent 1px)", backgroundSize: "60px 60px", maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)" }} />
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse 55% 70% at 28% 50%, rgba(0,245,160,0.07) 0%, transparent 65%)" }} />

        <div style={{ position: "relative", zIndex: 2, width: "100%", maxWidth: 1100, margin: "0 auto", padding: "80px 24px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "center" }}>

          {/* LEFT */}
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 24, background: "rgba(0,245,160,0.08)", border: "1px solid rgba(0,245,160,0.2)", borderRadius: 50, padding: "7px 18px", fontSize: 12, color: "#00f5a0", fontWeight: 600, animation: "fadeUp 0.7s 0.1s ease both" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#00f5a0", boxShadow: "0 0 8px #00f5a0", animation: "pulse 2s infinite" }} />
              AI-Powered Career Platform
            </div>

            <h1 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: "clamp(26px,3.5vw,50px)", marginBottom: 14, lineHeight: 1.1, animation: "fadeUp 0.7s 0.15s ease both" }}>
              Welcome back,{" "}
              <span style={{ background: "linear-gradient(135deg,#00f5a0,#00d9f5)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {userData?.name?.split(" ")[0] || user?.displayName?.split(" ")[0] || "Student"}
              </span>
            </h1>
            <p style={{ color: "rgba(255,255,255,0.42)", fontSize: 15, marginBottom: 28, lineHeight: 1.7, maxWidth: 440, animation: "fadeUp 0.7s 0.18s ease both" }}>
              {userData?.goal || "Your personalized AI career journey starts here. Let's build something great."}
            </p>

            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 32, padding: "9px 20px", borderRadius: 50, background: "rgba(0,245,160,0.07)", border: "1px solid rgba(0,245,160,0.18)", animation: "fadeUp 0.7s 0.22s ease both" }}>
              <span style={{ fontSize: 18 }}>{cur.icon}</span>
              <span style={{ color: cur.color || "#00f5a0", fontWeight: 700, fontSize: 13, fontFamily: "'Bricolage Grotesque',sans-serif" }}>{cur.title}</span>
              <span style={{ width: 1, height: 14, background: "rgba(255,255,255,0.15)" }} />
              <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>{gamStats?.xp || 0} XP</span>
              <span style={{ width: 1, height: 14, background: "rgba(255,255,255,0.15)" }} />
              <span style={{ color: "#fb923c", fontSize: 12 }}>🔥 {gamStats?.currentStreak || 0} day streak</span>
            </div>

            <div style={{ display: "flex", gap: 24, marginBottom: 36, animation: "fadeUp 0.7s 0.25s ease both", flexWrap: "wrap" }}>
              {[
                { val: lp?.totalDuration || "—",          label: "Duration" },
                { val: `${lp?.roadmap?.length || 0}`,      label: "Phases" },
                { val: `${userData?.skills?.length || 0}`, label: "Skills" },
                { val: `${gamStats?.badges?.length || 0}`, label: "Badges" },
              ].map((s, i) => (
                <div key={i} style={{ textAlign: "center" }}>
                  <div style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 22, background: "linear-gradient(135deg,#00f5a0,#00d9f5)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{s.val}</div>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.32)", marginTop: 2, letterSpacing: "0.06em" }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", animation: "fadeUp 0.7s 0.3s ease both" }}>
              <button onClick={() => setActiveTab("roadmap")} style={{ padding: "12px 26px", borderRadius: 50, background: "linear-gradient(135deg,#00f5a0,#00d9f5)", color: "#030608", border: "none", cursor: "pointer", fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 700, fontSize: 14, boxShadow: "0 0 30px rgba(0,245,160,0.25)", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px) scale(1.02)"; e.currentTarget.style.boxShadow = "0 0 40px rgba(0,245,160,0.4)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 0 30px rgba(0,245,160,0.25)"; }}
              >◈ My Roadmap</button>
              <button onClick={() => navigate("/chat")} style={{ padding: "12px 26px", borderRadius: 50, background: "rgba(255,255,255,0.06)", color: "#fff", cursor: "pointer", border: "1px solid rgba(255,255,255,0.14)", fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 600, fontSize: 14, transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(0,245,160,0.4)"; e.currentTarget.style.color = "#00f5a0"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)"; e.currentTarget.style.color = "#fff"; }}
              >◉ AI Chat</button>
              <button onClick={() => navigate("/quiz")} style={{ padding: "12px 26px", borderRadius: 50, background: "rgba(255,255,255,0.03)", color: "rgba(255,255,255,0.5)", cursor: "pointer", border: "1px solid rgba(255,255,255,0.08)", fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 600, fontSize: 14, transition: "all 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.color = "#fff"}
                onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.5)"}
              >↺ New Roadmap</button>
            </div>
          </div>

          {/* RIGHT — Info cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14, animation: "fadeUp 0.7s 0.35s ease both" }}>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "22px 24px", backdropFilter: "blur(16px)" }}>
              <div style={{ fontSize: 11, color: "#00f5a0", fontWeight: 700, letterSpacing: "0.15em", marginBottom: 10 }}>WHAT IS PATHAI?</div>
              <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 13, lineHeight: 1.75, margin: 0 }}>
                PathAI is your <span style={{ color: "#00f5a0" }}>AI-powered career companion</span> — built for students who want a clear, personalized path. From resume parsing to AI guidance to gamified learning.
              </p>
            </div>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "22px 24px", backdropFilter: "blur(16px)" }}>
              <div style={{ fontSize: 11, color: "#00d9f5", fontWeight: 700, letterSpacing: "0.15em", marginBottom: 14 }}>WHAT YOU GET</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[["◈","Personalized AI learning roadmap"],["◎","Skills tracking & gap analysis"],["✦","XP, badges & gamified progress"],["◉","24/7 Groq AI career mentor"],["💼","Job & internship discovery"],["⏱️","Pomodoro study sessions"]].map(([icon, text], i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "rgba(255,255,255,0.55)" }}>
                    <span style={{ color: "#00f5a0", fontSize: 13, fontFamily: "monospace", flexShrink: 0 }}>{icon}</span>{text}
                  </div>
                ))}
              </div>
            </div>
            <div style={{ background: "linear-gradient(135deg,rgba(0,245,160,0.06),rgba(0,217,245,0.04))", border: "1px solid rgba(0,245,160,0.14)", borderRadius: 16, padding: "16px 20px", backdropFilter: "blur(12px)" }}>
              <div style={{ fontSize: 11, color: "#00f5a0", fontWeight: 700, letterSpacing: "0.15em", marginBottom: 8 }}>💡 DAILY TIP</div>
              <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, lineHeight: 1.65, margin: 0 }}>Consistency beats intensity. Even 30 minutes of focused learning daily compounds into massive growth over months.</p>
            </div>
          </div>
        </div>

        <div style={{ position: "absolute", bottom: 24, left: "50%", transform: "translateX(-50%)", textAlign: "center", color: "rgba(255,255,255,0.2)", zIndex: 2 }}>
          <div style={{ fontSize: 9, marginBottom: 5, letterSpacing: "0.18em" }}>SCROLL</div>
          <div style={{ width: 1, height: 26, background: "linear-gradient(to bottom,rgba(0,245,160,0.5),transparent)", margin: "0 auto" }} />
        </div>
      </div>

      {/* STATS */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 20px 0" }}><LevelBar gamStats={gamStats} /></div>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "16px 20px 0" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))", gap: 12 }}>
          <StatCard icon="✦" value={`${gamStats?.xp || 0}`} label="Total XP" delay={0.00} onClick={() => setActiveTab("rewards")} />
          <StatCard icon="🔥" value={`${gamStats?.currentStreak || 0}`} label="Day Streak" color="#fb923c" delay={0.05} onClick={() => setActiveTab("progress")} />
          <StatCard icon="🏅" value={`${gamStats?.badges?.length || 0}`} label="Badges" color="#fbbf24" delay={0.10} onClick={() => setActiveTab("rewards")} />
          <StatCard icon="◎" value={`${userData?.skills?.length || 0}`} label="Skills" delay={0.15} onClick={() => setActiveTab("skills")} />
          <StatCard icon="◈" value={`${lp?.roadmap?.length || 0}`} label= "Phases" delay={0.20} onClick={() => setActiveTab("roadmap")} />
          <StatCard icon="📅" value={`${gamStats?.totalLogins || 1}`} label="Total Logins" color="#a78bfa" delay={0.25} />
        </div>
      </div>

      {/* FEATURE CARDS */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 20px 0" }}>
        <div style={{ marginBottom: 28 }}>
          <p style={{ color: "#00f5a0", fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", marginBottom: 6 }}>EXPLORE</p>
          <h2 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: "clamp(18px,2.5vw,28px)" }}>Everything in one place</h2>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 13, marginTop: 6 }}>All the tools you need to accelerate your career growth</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))", gap: 16 }}>
          {featureCards.map((f, i) => (
            <FeatureCard3D key={i} artKey={f.artKey} title={f.title} desc={f.desc} tab={f.tab} onTabChange={setActiveTab} accentColor={f.accent} delay={f.delay} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 🚀 MAIN DASHBOARD
// ─────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();
  const user = auth.currentUser;
  const [userData, setUserData] = useState(null);
  const [activeTab, setActiveTab] = useState("home");
  const [loading, setLoading] = useState(true);
  const [gamStats, setGamStats] = useState(getDefaultStats());
  const [toast, setToast] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const fileRef = useRef(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const showToast = useCallback((icon, title, desc) => { setToast({ icon, title, desc }); setTimeout(() => setToast(null), 3200); }, []);

  const handleAwardXP = useCallback(async (actionKey) => {
    if (!user) return;
    setGamStats(prev => {
      const km = { DAILY_LOGIN: "daily_login", CHAT_MESSAGE: "chat_ai", PROFILE_COMPLETE: "profile_complete", QUIZ_COMPLETE: "complete_quiz", ROADMAP_STEP: "complete_step", STREAK_7: "streak_7", STREAK_30: "streak_30", EXPORT_CHAT: "resource_open" };
      const mk = km[actionKey] || actionKey;
      const action = XP_ACTIONS?.[mk];
      if (!action) return prev;
      const updated = awardXP(prev, mk);
      const newBadges = (updated.badges || []).filter(id => !(prev.badges || []).includes(id));
      if (newBadges.length) { const badge = ALL_BADGES.find(b => b.id === newBadges[0]); if (badge) setTimeout(() => showToast(badge.icon, `Badge: ${badge.title}`, badge.desc), 500); }
      saveGamificationStats(user.uid, updated);
      return updated;
    });
    const km = { DAILY_LOGIN: "daily_login", CHAT_MESSAGE: "chat_ai", PROFILE_COMPLETE: "profile_complete", QUIZ_COMPLETE: "complete_quiz", ROADMAP_STEP: "complete_step" };
    const action = XP_ACTIONS?.[km[actionKey] || actionKey];
    if (action) showToast("⚡", "XP Earned!", `+${action.xp} XP`);
  }, [user, showToast]);

  const fetchUser = async () => {
    if (!user) return;
    try {
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) { const d = snap.data(); setUserData(d); setForm({ name: d.name || "", phone: d.phone || "", city: d.city || "", goal: d.goal || "", currentStatus: d.currentStatus || "" }); }
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => {
    if (!user) return;
    (async () => {
      const stats = await loadGamificationStats(user.uid);
      const updated = processLogin(stats);
      const isNew = stats.lastLogin !== new Date().toDateString();
      setGamStats(updated);
      if (isNew) { await saveGamificationStats(user.uid, updated); showToast("🌅", `Day ${updated.currentStreak} Streak!`, "+10 XP — Daily login!"); }
    })();
  }, [user]);

  useEffect(() => { fetchUser(); }, [user]);
  useEffect(() => { if (!loading && !user) navigate("/auth"); }, [loading, user]);

  const handleLogout = async () => { await signOut(auth); navigate("/"); };
  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, "users", user.uid), { ...userData, ...form }, { merge: true });
      setUserData(prev => ({ ...prev, ...form }));
      setEditMode(false); setSaveMsg("✅ Saved!"); setTimeout(() => setSaveMsg(""), 2000);
      handleAwardXP("PROFILE_COMPLETE");
    } catch { setSaveMsg("❌ Error"); } finally { setSaving(false); }
  };
  const handlePDF = async (file) => {
    if (!file || file.type !== "application/pdf") return;
    setPdfFile(file); setParsing(true);
    try {
      const text = await extractTextFromPDF(file);
      const parsed = parseResumeLocally(text);
      const updated = { ...userData, skills: parsed.skills?.length ? parsed.skills : userData?.skills || [], experience: parsed.experience?.length ? parsed.experience : userData?.experience || [], education: parsed.education?.length ? parsed.education : userData?.education || [], summary: parsed.summary || userData?.summary || "" };
      if (parsed.name && !form.name) setForm(f => ({ ...f, name: parsed.name }));
      if (parsed.phone && !form.phone) setForm(f => ({ ...f, phone: parsed.phone }));
      setUserData(updated);
      await setDoc(doc(db, "users", user.uid), updated, { merge: true });
      setSaveMsg("✨ Resume parsed!"); setTimeout(() => setSaveMsg(""), 3000);
    } catch { setSaveMsg("❌ PDF error"); } finally { setParsing(false); }
  };

  const lp = userData?.learningPath;
  const goals = ["💻 Software Developer", "📊 Data Scientist / AI / ML", "🎨 UI/UX Designer", "📱 Mobile App Developer", "🚀 Startup / Entrepreneur", "🏛️ Government Job / UPSC"];

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#030608", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 20 }}>
      <div style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 36, color: "#fff" }}><span style={{ color: "#00f5a0" }}>Path</span>AI</div>
      <div style={{ width: 180, height: 3, borderRadius: 2, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}><div style={{ height: "100%", background: "linear-gradient(90deg,#00f5a0,#00d9f5)", animation: "loadBar 1.2s ease-in-out infinite" }} /></div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#030608", color: "#fff", fontFamily: "'DM Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-thumb{background:rgba(0,245,160,0.25);border-radius:2px}
        .res-link:hover{background:rgba(0,245,160,0.06)!important;border-color:rgba(0,245,160,0.2)!important}
        .skill-pill{display:inline-flex;align-items:center;background:rgba(0,245,160,0.08);border:1px solid rgba(0,245,160,0.2);color:#00f5a0;border-radius:20px;padding:4px 12px;font-size:12px;margin:3px}
        .dash-input{width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:10px 13px;color:#fff;font-family:'DM Sans',sans-serif;font-size:13px;outline:none;transition:border-color 0.2s}
        .dash-input:focus{border-color:rgba(0,245,160,0.4)!important}
        .dash-input::placeholder{color:rgba(255,255,255,0.2)}
        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeUpCard{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeInLabel{from{opacity:0;width:0}to{opacity:1;width:auto}}
        @keyframes slideInRight{from{opacity:0;transform:translateX(60px)}to{opacity:1;transform:translateX(0)}}
        @keyframes dropIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes loadBar{0%{width:0%;margin-left:0}50%{width:100%;margin-left:0}100%{width:0%;margin-left:100%}}
        @keyframes pulse{0%,100%{opacity:0.5}50%{opacity:1}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes spin3d{to{transform:rotate(360deg)}}
        @keyframes floatArt{from{transform:rotate(0deg) translateY(0)}to{transform:rotate(360deg) translateY(-4px)}}
        @keyframes pulse3d{0%,100%{transform:scale(1);opacity:0.6}50%{transform:scale(1.15);opacity:1}}
        @keyframes barRise{from{width:0}to{width:var(--w,100%)}}
        .fade-up{animation:fadeUp 0.5s ease forwards}
        .pulse{animation:pulse 2s ease-in-out infinite}
        .spin{display:inline-block;animation:spin 1s linear infinite}
      `}</style>

      {toast && <XPToast toast={toast} onClose={() => setToast(null)} />}

      <FloatingNav activeTab={activeTab} setActiveTab={setActiveTab} gamStats={gamStats} userData={userData} user={user} onLogout={handleLogout} saveMsg={saveMsg} />

      {activeTab === "home" && <HomeTab userData={userData} user={user} gamStats={gamStats} lp={lp} setActiveTab={setActiveTab} navigate={navigate} />}

      <div style={{ maxWidth: 900, margin: "0 auto", padding: activeTab === "home" ? 0 : "40px 24px 40px" }}>

        {activeTab === "roadmap" && (
          <div className="fade-up">
            <h2 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 28, marginBottom: 6 }}>Your Learning Roadmap ◈</h2>
            <p style={{ color: "rgba(255,255,255,0.4)", marginBottom: 28, fontSize: 13 }}>{lp?.totalDuration || "Complete the quiz to generate your roadmap"}</p>
            {lp?.roadmap ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {lp.roadmap.map((phase, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 18, padding: 22, transition: "all 0.3s" }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(0,245,160,0.25)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = "none"; }}>
                    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                      <div style={{ width: 44, height: 44, borderRadius: "50%", flexShrink: 0, background: "linear-gradient(135deg,#00f5a0,#00d9f5)", display: "flex", alignItems: "center", justifyContent: "center", color: "#030608", fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 17 }}>{phase.phase}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
                          <h3 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 16 }}>{phase.title}</h3>
                          <span style={{ fontSize: 11, padding: "3px 11px", borderRadius: 50, background: "rgba(0,245,160,0.1)", color: "#00f5a0", border: "1px solid rgba(0,245,160,0.2)" }}>⏱ {phase.duration}</span>
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                          {phase.topics.map((t, j) => <span key={j} style={{ fontSize: 12, padding: "3px 10px", borderRadius: 20, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)", color: "rgba(255,255,255,0.6)" }}>{t}</span>)}
                        </div>
                        <div style={{ padding: "8px 12px", borderRadius: 9, background: "rgba(0,245,160,0.05)", borderLeft: "3px solid #00f5a0", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 10 }}>🏆 {phase.milestone}</div>
                        <button onClick={() => handleAwardXP("ROADMAP_STEP")} style={{ padding: "6px 14px", borderRadius: 9, background: "rgba(0,245,160,0.08)", border: "1px solid rgba(0,245,160,0.2)", color: "#00f5a0", cursor: "pointer", fontSize: 11, fontWeight: 600, transition: "all 0.2s" }}
                          onMouseEnter={e => e.currentTarget.style.background = "rgba(0,245,160,0.15)"}
                          onMouseLeave={e => e.currentTarget.style.background = "rgba(0,245,160,0.08)"}
                        >✅ Mark Complete +25 XP</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "60px 0" }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>📋</div>
                <p style={{ color: "rgba(255,255,255,0.4)", marginBottom: 24 }}>Take the quiz — AI will generate your personalized roadmap</p>
                <button onClick={() => navigate("/quiz")} style={{ padding: "13px 32px", borderRadius: 12, background: "linear-gradient(135deg,#00f5a0,#00d9f5)", color: "#030608", border: "none", cursor: "pointer", fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 700 }}>Take Quiz →</button>
              </div>
            )}
          </div>
        )}

        {activeTab === "skills" && (
          <div className="fade-up">
            <h2 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 28, marginBottom: 6 }}>Your Skills ◎</h2>
            <p style={{ color: "rgba(255,255,255,0.4)", marginBottom: 28, fontSize: 13 }}>Resume-detected skills + recommended next skills</p>
            {userData?.skills?.length > 0 ? (
              <>
                <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 18, padding: 24, marginBottom: 16 }}>
                  <h3 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 14, color: "#00f5a0" }}>✅ Current Skills ({userData.skills.length})</h3>
                  <div>{userData.skills.map((sk, i) => <span key={i} className="skill-pill">{sk}</span>)}</div>
                </div>
                {lp?.skillsToLearn?.length > 0 && (
                  <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 18, padding: 24 }}>
                    <h3 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 14, color: "rgba(255,255,255,0.45)" }}>📈 Skills to Learn</h3>
                    <div>{lp.skillsToLearn.map((sk, i) => <span key={i} style={{ display: "inline-flex", margin: 3, padding: "4px 12px", borderRadius: 20, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", color: "rgba(255,255,255,0.45)", fontSize: 12 }}>+ {sk}</span>)}</div>
                  </div>
                )}
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "60px 0" }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>📄</div>
                <p style={{ color: "rgba(255,255,255,0.4)", marginBottom: 24 }}>Upload your resume in Profile to detect skills</p>
                <button onClick={() => setActiveTab("profile")} style={{ padding: "13px 32px", borderRadius: 12, background: "linear-gradient(135deg,#00f5a0,#00d9f5)", color: "#030608", border: "none", cursor: "pointer", fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 700 }}>Go to Profile →</button>
              </div>
            )}
          </div>
        )}

        {activeTab === "resources" && (
          <div className="fade-up">
            <h2 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 28, marginBottom: 6 }}>Free Resources 📚</h2>
            <p style={{ color: "rgba(255,255,255,0.4)", marginBottom: 28, fontSize: 13 }}>Curated free courses per roadmap phase</p>
            {lp?.roadmap ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                {lp.roadmap.map((phase, i) => (
                  <div key={i}>
                    <h3 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 700, fontSize: 13, marginBottom: 10, color: "#00f5a0" }}>Phase {phase.phase}: {phase.title}</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                      {phase.resources?.map((res, j) => (
                        <a key={j} href={res.url} target="_blank" rel="noreferrer" className="res-link" onClick={() => handleAwardXP("resource_open")}
                          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderRadius: 11, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", textDecoration: "none", transition: "all 0.2s" }}>
                          <div><div style={{ color: "#fff", fontSize: 13, fontWeight: 500, marginBottom: 2 }}>{res.name}</div><div style={{ fontSize: 11, color: "#00f5a0" }}>{res.type}</div></div>
                          <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 16 }}>↗</span>
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : <div style={{ textAlign: "center", padding: "60px 0" }}><p style={{ color: "rgba(255,255,255,0.4)" }}>Complete the quiz first to unlock resources</p></div>}
          </div>
        )}

        {activeTab === "progress"     && <ProgressTab stats={gamStats} userData={userData} />}
        {activeTab === "timer"        && <div className="fade-up"><StudyTimer onAwardXP={handleAwardXP} /></div>}
        {activeTab === "jobs"         && <div className="fade-up"><JobFinder userData={userData} /></div>}
        {activeTab === "leaderboard"  && <div className="fade-up"><Leaderboard stats={gamStats} /></div>}
        {activeTab === "certificates" && <div className="fade-up"><CertificateTracker userData={userData} /></div>}
        {activeTab === "rewards"      && <GamificationTab stats={gamStats} onAwardXP={handleAwardXP} setStats={setGamStats} />}

        {activeTab === "chat" && (
          <div className="fade-up" style={{ textAlign: "center", padding: "80px 20px" }}>
            <div style={{ fontSize: 72, marginBottom: 20 }}>◉</div>
            <h2 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 30, marginBottom: 10 }}>AI Career Assistant</h2>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 15, marginBottom: 30, lineHeight: 1.7 }}>Career guidance, interview prep, roadmap advice — all powered by Groq AI.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginBottom: 36 }}>
              {["◈ Roadmap", "💼 Interview", "◎ Skills", "📚 Resources", "💰 Salary"].map((tag, i) => (
                <span key={i} style={{ padding: "6px 14px", borderRadius: 50, fontSize: 12, background: "rgba(0,245,160,0.07)", border: "1px solid rgba(0,245,160,0.2)", color: "#00f5a0" }}>{tag}</span>
              ))}
            </div>
            <button onClick={() => navigate("/chat")} style={{ padding: "14px 40px", borderRadius: 14, background: "linear-gradient(135deg,#00f5a0,#00d9f5)", color: "#030608", border: "none", cursor: "pointer", fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 16, boxShadow: "0 0 40px rgba(0,245,160,0.2)" }}>
              Open AI Chat →
            </button>
          </div>
        )}

        {activeTab === "profile" && (
          <div className="fade-up">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
              <div>
                <h2 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 26, marginBottom: 3 }}>My Profile ◑</h2>
                <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>Upload resume or edit manually</p>
              </div>
              {saveMsg && <span style={{ fontSize: 13, color: saveMsg.includes("✅") || saveMsg.includes("✨") ? "#00f5a0" : "#ff8080" }}>{saveMsg}</span>}
            </div>
            <div style={{ marginBottom: 18 }}>
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", color: "rgba(255,255,255,0.3)", marginBottom: 8 }}>RESUME UPLOAD (PDF)</p>
              <div onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={e => { e.preventDefault(); setDragOver(false); handlePDF(e.dataTransfer.files[0]); }} onClick={() => fileRef.current?.click()}
                style={{ border: `2px dashed ${dragOver ? "#00f5a0" : pdfFile ? "rgba(0,245,160,0.4)" : "rgba(255,255,255,0.1)"}`, borderRadius: 14, padding: "24px 20px", textAlign: "center", cursor: "pointer", background: dragOver ? "rgba(0,245,160,0.05)" : pdfFile ? "rgba(0,245,160,0.02)" : "rgba(255,255,255,0.02)", transition: "all 0.25s" }}>
                <input ref={fileRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={e => handlePDF(e.target.files[0])} />
                <div style={{ fontSize: 30, marginBottom: 8 }}>{pdfFile ? "✅" : "📄"}</div>
                {pdfFile ? (<div><p style={{ color: "#00f5a0", fontWeight: 600, marginBottom: 3, fontSize: 13 }}>{pdfFile.name}</p><p style={{ color: "rgba(255,255,255,0.35)", fontSize: 12 }}>{parsing ? "Parsing..." : "Parsed & saved!"}</p></div>) : (<div><p style={{ fontWeight: 600, marginBottom: 3, fontSize: 13 }}>Drop PDF or click to upload</p><p style={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>AI will auto-extract your skills & info</p></div>)}
                {parsing && <div style={{ marginTop: 8, color: "#00f5a0", fontSize: 12 }}><span className="spin">⚙️</span> Parsing...</div>}
              </div>
            </div>
            {userData?.skills?.length > 0 && (<div style={{ marginBottom: 16, background: "rgba(0,245,160,0.04)", border: "1px solid rgba(0,245,160,0.14)", borderRadius: 12, padding: 14 }}><p style={{ color: "#00f5a0", fontWeight: 700, fontSize: 11, marginBottom: 8, letterSpacing: "0.08em" }}>✨ DETECTED SKILLS</p><div>{userData.skills.map((sk, i) => <span key={i} className="skill-pill">{sk}</span>)}</div></div>)}
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <h3 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 700, fontSize: 15 }}>Profile Details</h3>
                <button onClick={() => setEditMode(!editMode)} style={{ padding: "6px 14px", borderRadius: 9, cursor: "pointer", fontSize: 12, fontWeight: 600, background: editMode ? "rgba(255,255,255,0.05)" : "rgba(0,245,160,0.08)", border: editMode ? "1px solid rgba(255,255,255,0.09)" : "1px solid rgba(0,245,160,0.22)", color: editMode ? "rgba(255,255,255,0.45)" : "#00f5a0" }}>{editMode ? "Cancel" : "✏️ Edit"}</button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
                {[{ label: "FULL NAME", key: "name", placeholder: "Your name" }, { label: "PHONE", key: "phone", placeholder: "+91 98765 43210" }, { label: "CITY", key: "city", placeholder: "Delhi, Mumbai..." }].map(field => (
                  <div key={field.key}>
                    <label style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", color: "rgba(255,255,255,0.28)", display: "block", marginBottom: 5 }}>{field.label}</label>
                    {editMode ? <input className="dash-input" placeholder={field.placeholder} value={form[field.key] || ""} onChange={e => setForm({ ...form, [field.key]: e.target.value })} /> : <div style={{ padding: "9px 12px", borderRadius: 9, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", fontSize: 13, color: form[field.key] ? "#fff" : "rgba(255,255,255,0.22)" }}>{form[field.key] || "—"}</div>}
                  </div>
                ))}
                <div>
                  <label style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", color: "rgba(255,255,255,0.28)", display: "block", marginBottom: 5 }}>CAREER GOAL</label>
                  {editMode ? (<div style={{ display: "flex", flexDirection: "column", gap: 6 }}>{goals.map(g => <button key={g} onClick={() => setForm({ ...form, goal: g })} style={{ padding: "9px 12px", borderRadius: 9, border: "1px solid", borderColor: form.goal === g ? "rgba(0,245,160,0.5)" : "rgba(255,255,255,0.07)", background: form.goal === g ? "rgba(0,245,160,0.1)" : "rgba(255,255,255,0.02)", color: form.goal === g ? "#00f5a0" : "rgba(255,255,255,0.45)", cursor: "pointer", textAlign: "left", fontSize: 13 }}>{g}</button>)}</div>) : <div style={{ padding: "9px 12px", borderRadius: 9, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", fontSize: 13, color: form.goal ? "#fff" : "rgba(255,255,255,0.22)" }}>{form.goal || "—"}</div>}
                </div>
                <div>
                  <label style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", color: "rgba(255,255,255,0.28)", display: "block", marginBottom: 5 }}>EMAIL</label>
                  <div style={{ padding: "9px 12px", borderRadius: 9, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", fontSize: 13, color: "rgba(255,255,255,0.38)" }}>{user?.email}</div>
                </div>
              </div>
              {editMode && <button onClick={handleSaveProfile} disabled={saving} style={{ width: "100%", marginTop: 16, padding: "12px", borderRadius: 11, background: "linear-gradient(135deg,#00f5a0,#00d9f5)", color: "#030608", border: "none", cursor: "pointer", fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 700, fontSize: 14, opacity: saving ? 0.7 : 1 }}>{saving ? "Saving..." : "💾 Save Profile"}</button>}
            </div>
            <button onClick={() => navigate("/quiz")} style={{ width: "100%", marginTop: 10, padding: "11px", borderRadius: 11, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 600, fontSize: 13 }}>↺ Retake Quiz (New Roadmap)</button>
          </div>
        )}
      </div>

      {/* FOOTER — shown on home + all tabs */}
      <DashboardFooter gamStats={gamStats} userData={userData} />
    </div>
  );
}