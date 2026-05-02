// src/components/StudyTimer.jsx
// PathAI — Advanced Pomodoro Study Timer

import { useState, useEffect, useRef, useCallback } from "react";

// ── CONSTANTS ──
const MODES = {
  work:       { label:"Focus",       color:"#00f5a0", bg:"rgba(0,245,160,0.08)",  defaultMin:25 },
  shortBreak: { label:"Short Break", color:"#00d9f5", bg:"rgba(0,217,245,0.08)",  defaultMin:5  },
  longBreak:  { label:"Long Break",  color:"#a78bfa", bg:"rgba(167,139,250,0.08)",defaultMin:15 },
};

const AMBIENCES = [
  { id:"none",   label:"Silent",   icon:"🔇", src:null },
  { id:"lofi",   label:"Lo-fi",    icon:"🎵", freq:220,  type:"lofi"   },
  { id:"rain",   label:"Rain",     icon:"🌧️", freq:100,  type:"noise"  },
  { id:"forest", label:"Forest",   icon:"🌲", freq:150,  type:"forest" },
  { id:"cafe",   label:"Café",     icon:"☕", freq:180,  type:"cafe"   },
  { id:"space",  label:"Space",    icon:"🚀", freq:60,   type:"space"  },
];

const CATEGORIES = ["💻 Coding","📖 Study","📝 Writing","🎨 Design","📊 Research","🎯 Practice"];

const SOUNDS = ["🔔 Bell","🎵 Chime","🎶 Ding","🎺 Trumpet"];

// ── WEB AUDIO ENGINE ──
class AudioEngine {
  constructor() { this.ctx = null; this.nodes = []; this.volume = 0.3; }
  init() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === "suspended") this.ctx.resume();
  }
  stop() { this.nodes.forEach(n => { try { n.stop?.(); n.disconnect?.(); } catch{} }); this.nodes = []; }

  playAmbience(type, vol = 0.3) {
    this.init(); this.stop();
    if (!type || type === "none") return;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.connect(this.ctx.destination);

    if (type === "noise" || type === "forest" || type === "cafe") {
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = type === "noise" ? "lowpass" : type === "forest" ? "bandpass" : "highpass";
      filter.frequency.value = type === "noise" ? 800 : type === "forest" ? 600 : 1200;
      src.connect(filter); filter.connect(gain);
      src.start(); this.nodes.push(src);
    } else if (type === "lofi") {
      [220, 330, 440, 165].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g2  = this.ctx.createGain();
        osc.frequency.value = freq;
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        g2.gain.value = vol * 0.15;
        osc.connect(g2); g2.connect(this.ctx.destination);
        osc.start(); this.nodes.push(osc);
      });
    } else if (type === "space") {
      const osc = this.ctx.createOscillator();
      osc.type = "sine"; osc.frequency.value = 60;
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.1;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 20;
      lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
      osc.connect(gain); osc.start(); lfo.start();
      this.nodes.push(osc, lfo);
    }
  }

  playDone(vol = 0.5) {
    this.init();
    const ctx = this.ctx;
    [523, 659, 784, 1047].forEach((freq, i) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.type = "sine";
      const t = ctx.currentTime + i * 0.18;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.6);
    });
  }
}

const audioEngine = new AudioEngine();

// ── CIRCULAR TIMER RING ──
function TimerRing({ pct, color, size = 260, children }) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div style={{ position:"relative", width:size, height:size, margin:"0 auto" }}>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)", position:"absolute", inset:0 }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition:"stroke-dashoffset 0.5s ease", filter:`drop-shadow(0 0 8px ${color}88)` }}/>
      </svg>
      <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column" }}>
        {children}
      </div>
    </div>
  );
}

// ── TASK ITEM ──
function TaskItem({ task, onToggle, onDelete }) {
  return (
    <div style={{
      display:"flex", alignItems:"center", gap:10,
      padding:"10px 14px", borderRadius:10,
      background: task.done ? "rgba(0,245,160,0.05)" : "rgba(255,255,255,0.03)",
      border:`1px solid ${task.done ? "rgba(0,245,160,0.15)" : "rgba(255,255,255,0.07)"}`,
      marginBottom:8, transition:"all 0.2s",
    }}>
      <button onClick={() => onToggle(task.id)} style={{
        width:20, height:20, borderRadius:6, border:"none", cursor:"pointer", flexShrink:0,
        background: task.done ? "linear-gradient(135deg,#00f5a0,#00d9f5)" : "rgba(255,255,255,0.08)",
        display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, color:"#030608",
      }}>{task.done ? "✓" : ""}</button>
      <span style={{
        flex:1, fontSize:13, color: task.done ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.8)",
        textDecoration: task.done ? "line-through" : "none",
      }}>{task.text}</span>
      <span style={{ fontSize:11, color:"rgba(255,255,255,0.25)" }}>{task.category}</span>
      <button onClick={() => onDelete(task.id)} style={{
        background:"none", border:"none", cursor:"pointer",
        color:"rgba(255,255,255,0.2)", fontSize:14, padding:"0 2px",
      }}>×</button>
    </div>
  );
}

// ── SESSION LOG ITEM ──
function SessionLog({ session }) {
  const mode = MODES[session.mode];
  return (
    <div style={{
      display:"flex", alignItems:"center", justifyContent:"space-between",
      padding:"8px 0", borderBottom:"1px solid rgba(255,255,255,0.05)",
    }}>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <div style={{ width:8, height:8, borderRadius:"50%", background:mode?.color || "#fff", flexShrink:0 }}/>
        <div>
          <div style={{ fontSize:13, color:"rgba(255,255,255,0.75)" }}>
            {mode?.label} • {session.category || "General"}
          </div>
          <div style={{ fontSize:11, color:"rgba(255,255,255,0.25)", marginTop:1 }}>{session.time}</div>
        </div>
      </div>
      <div style={{ fontSize:13, fontWeight:700, color: mode?.color }}>{session.duration}m</div>
    </div>
  );
}

// ── MAIN COMPONENT ──
export default function StudyTimer({ onAwardXP }) {
  // Timer state
  const [mode, setMode]             = useState("work");
  const [running, setRunning]       = useState(false);
  const [secondsLeft, setSeconds]   = useState(MODES.work.defaultMin * 60);
  const [customMins, setCustomMins] = useState({ work:25, shortBreak:5, longBreak:15 });
  const [pomodoroCount, setPomCount]= useState(0);
  const [sessionTarget, setTarget]  = useState(4);
  const [fullscreen, setFullscreen] = useState(false);

  // Ambience
  const [ambience, setAmbience]     = useState("none");
  const [volume, setVolume]         = useState(0.3);
  const [soundIdx, setSoundIdx]     = useState(0);

  // Tasks
  const [tasks, setTasks]           = useState([]);
  const [taskInput, setTaskInput]   = useState("");
  const [taskCat, setTaskCat]       = useState(CATEGORIES[0]);

  // Sessions log
  const [sessions, setSessions]     = useState([]);

  // Stats
  const [totalFocusToday, setFocusToday]    = useState(0);
  const [totalFocusLifetime, setFocusLife]  = useState(() => {
    return parseInt(localStorage.getItem("pathai_focus_lifetime") || "0");
  });
  const [dailyStreak, setDailyStreak]       = useState(() => {
    return parseInt(localStorage.getItem("pathai_timer_streak") || "0");
  });

  // Category for current session
  const [activeCategory, setActiveCat]      = useState(CATEGORIES[0]);
  const [showSettings, setShowSettings]     = useState(false);
  const [showTasks, setShowTasks]           = useState(false);
  const [showStats, setShowStats]           = useState(false);

  const intervalRef = useRef(null);
  const modeData    = MODES[mode];
  const totalSecs   = customMins[mode] * 60;
  const pct         = ((totalSecs - secondsLeft) / totalSecs) * 100;
  const mins        = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs        = String(secondsLeft % 60).padStart(2, "0");

  // Weekly focus data
  const [weeklyFocus, setWeeklyFocus] = useState(() => {
    try { return JSON.parse(localStorage.getItem("pathai_weekly_focus") || "[0,0,0,0,0,0,0]"); }
    catch { return [0,0,0,0,0,0,0]; }
  });

  // Timer tick
  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) { handleSessionComplete(); return 0; }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, mode]);

  // Ambience change
  useEffect(() => {
    const a = AMBIENCES.find(x => x.id === ambience);
    if (a?.type) audioEngine.playAmbience(a.type, volume);
    else audioEngine.stop();
  }, [ambience, volume]);

  const handleSessionComplete = useCallback(() => {
    setRunning(false);
    audioEngine.playDone(0.5);

    if (mode === "work") {
      const dur = customMins.work;
      setPomCount(c => c + 1);
      setFocusToday(t => t + dur);

      // Update lifetime + weekly
      const newLife = totalFocusLifetime + dur;
      setFocusLife(newLife);
      localStorage.setItem("pathai_focus_lifetime", String(newLife));

      const day = new Date().getDay();
      const wf  = [...weeklyFocus];
      wf[day]   = (wf[day] || 0) + dur;
      setWeeklyFocus(wf);
      localStorage.setItem("pathai_weekly_focus", JSON.stringify(wf));

      // Session log
      const now = new Date();
      setSessions(prev => [{
        id: Date.now(), mode, duration: dur,
        category: activeCategory.replace(/^[^ ]+ /, ""),
        time: now.toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" }),
      }, ...prev].slice(0, 20));

      // XP
      onAwardXP?.("complete_step");

      // Auto switch to break
      const isLong = (pomodoroCount + 1) % 4 === 0;
      switchMode(isLong ? "longBreak" : "shortBreak");
    } else {
      switchMode("work");
    }
  }, [mode, customMins, totalFocusLifetime, weeklyFocus, pomodoroCount, activeCategory]);

  const switchMode = (newMode) => {
    setMode(newMode);
    setSeconds(customMins[newMode] * 60);
    setRunning(false);
  };

  const handleReset = () => { setRunning(false); setSeconds(customMins[mode] * 60); };
  const handleSkip  = () => handleSessionComplete();

  const addTask = () => {
    if (!taskInput.trim()) return;
    setTasks(prev => [...prev, { id:Date.now(), text:taskInput.trim(), category:taskCat.replace(/^[^ ]+ /,""), done:false }]);
    setTaskInput("");
  };
  const toggleTask  = id => setTasks(prev => prev.map(t => t.id===id ? {...t,done:!t.done} : t));
  const deleteTask  = id => setTasks(prev => prev.filter(t => t.id!==id));

  const completedTasks = tasks.filter(t => t.done).length;
  const weeklyTotal    = weeklyFocus.reduce((a,b)=>a+b,0);
  const days           = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const today          = new Date().getDay();

  // ── FSM WRAPPER ──
  const container = {
    position: fullscreen ? "fixed" : "relative",
    inset:    fullscreen ? 0 : "auto",
    zIndex:   fullscreen ? 9998 : "auto",
    background: fullscreen ? "#030608" : "transparent",
    overflowY: fullscreen ? "auto" : "visible",
    padding:   fullscreen ? "24px" : 0,
  };

  return (
    <div style={container}>
      <style>{`
        .timer-btn{transition:all 0.2s;cursor:pointer}
        .timer-btn:hover{transform:translateY(-2px);opacity:0.85}
        .mode-pill:hover{background:rgba(255,255,255,0.08)!important}
        .amb-btn:hover{border-color:rgba(0,245,160,0.4)!important;background:rgba(0,245,160,0.08)!important}
        .panel-tab{transition:all 0.2s;cursor:pointer}
        .panel-tab:hover{color:#fff!important}
        @keyframes timerPulse{0%,100%{box-shadow:0 0 0 0 rgba(0,245,160,0.3)}50%{box-shadow:0 0 0 20px rgba(0,245,160,0)}}
        .running-ring{animation:timerPulse 2s ease-in-out infinite}
      `}</style>

      {/* ── HEADER ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28 }}>
        <div>
          <h2 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:28, marginBottom:4 }}>
            Study Timer ⏱️
          </h2>
          <p style={{ color:"rgba(255,255,255,0.4)", fontSize:14 }}>
            Aaj: {totalFocusToday}m focused • {pomodoroCount} sessions
          </p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={()=>setShowStats(!showStats)} className="timer-btn" style={{
            padding:"8px 14px", borderRadius:10, fontSize:13, fontWeight:600,
            background: showStats ? "rgba(0,245,160,0.12)" : "rgba(255,255,255,0.05)",
            border:`1px solid ${showStats ? "rgba(0,245,160,0.3)" : "rgba(255,255,255,0.1)"}`,
            color: showStats ? "#00f5a0" : "rgba(255,255,255,0.5)",
          }}>📊 Stats</button>
          <button onClick={()=>setShowTasks(!showTasks)} className="timer-btn" style={{
            padding:"8px 14px", borderRadius:10, fontSize:13, fontWeight:600,
            background: showTasks ? "rgba(0,245,160,0.12)" : "rgba(255,255,255,0.05)",
            border:`1px solid ${showTasks ? "rgba(0,245,160,0.3)" : "rgba(255,255,255,0.1)"}`,
            color: showTasks ? "#00f5a0" : "rgba(255,255,255,0.5)",
          }}>✅ Tasks {tasks.length>0 ? `(${completedTasks}/${tasks.length})` : ""}</button>
          <button onClick={()=>setFullscreen(!fullscreen)} className="timer-btn" style={{
            padding:"8px 14px", borderRadius:10, fontSize:13,
            background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)",
            color:"rgba(255,255,255,0.5)",
          }}>{fullscreen ? "⊠ Exit" : "⛶ Focus"}</button>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns: showStats || showTasks ? "1fr 340px" : "1fr", gap:20 }}>

        {/* ── LEFT: MAIN TIMER ── */}
        <div>
          {/* Mode Switcher */}
          <div style={{
            display:"flex", gap:8, marginBottom:28,
            background:"rgba(255,255,255,0.03)",
            border:"1px solid rgba(255,255,255,0.08)",
            borderRadius:14, padding:6,
          }}>
            {Object.entries(MODES).map(([key, m]) => (
              <button key={key} className="mode-pill" onClick={() => switchMode(key)} style={{
                flex:1, padding:"10px 8px", borderRadius:10, border:"none", cursor:"pointer",
                fontSize:13, fontWeight:600, transition:"all 0.2s",
                background: mode===key ? m.bg : "transparent",
                color: mode===key ? m.color : "rgba(255,255,255,0.4)",
                borderBottom: mode===key ? `2px solid ${m.color}` : "2px solid transparent",
              }}>{m.label}</button>
            ))}
          </div>

          {/* Timer Ring */}
          <div style={{
            background:"rgba(255,255,255,0.03)",
            border:`1px solid rgba(255,255,255,0.08)`,
            borderRadius:24, padding:"40px 24px 32px", marginBottom:20, textAlign:"center",
          }}>
            <div className={running ? "running-ring" : ""} style={{
              width:280, height:280, borderRadius:"50%",
              margin:"0 auto 32px", position:"relative",
            }}>
              <TimerRing pct={pct} color={modeData.color} size={280}>
                <div style={{
                  fontFamily:"'Bricolage Grotesque',sans-serif",
                  fontWeight:800, fontSize:56, color:"#fff",
                  letterSpacing:"-2px",
                }}>{mins}:{secs}</div>
                <div style={{ fontSize:13, color:modeData.color, fontWeight:700, marginTop:4 }}>
                  {modeData.label}
                </div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.3)", marginTop:6 }}>
                  {activeCategory}
                </div>
              </TimerRing>
            </div>

            {/* Pomodoro dots */}
            <div style={{ display:"flex", gap:8, justifyContent:"center", marginBottom:28 }}>
              {Array.from({ length: sessionTarget }).map((_, i) => (
                <div key={i} style={{
                  width:10, height:10, borderRadius:"50%",
                  background: i < pomodoroCount % sessionTarget
                    ? "linear-gradient(135deg,#00f5a0,#00d9f5)"
                    : "rgba(255,255,255,0.1)",
                  boxShadow: i < pomodoroCount % sessionTarget ? "0 0 8px rgba(0,245,160,0.5)" : "none",
                  transition:"all 0.3s",
                }}/>
              ))}
            </div>

            {/* Controls */}
            <div style={{ display:"flex", gap:12, justifyContent:"center", marginBottom:20 }}>
              <button onClick={handleReset} className="timer-btn" style={{
                width:48, height:48, borderRadius:14,
                background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                color:"rgba(255,255,255,0.5)", fontSize:18, cursor:"pointer",
              }}>↺</button>
              <button onClick={() => setRunning(r => !r)} className="timer-btn" style={{
                width:120, height:48, borderRadius:14, border:"none", cursor:"pointer",
                background:`linear-gradient(135deg,${modeData.color},${modeData.color}aa)`,
                color:"#030608", fontFamily:"'Bricolage Grotesque',sans-serif",
                fontWeight:800, fontSize:16,
                boxShadow:`0 8px 32px ${modeData.color}44`,
              }}>{running ? "⏸ Pause" : "▶ Start"}</button>
              <button onClick={handleSkip} className="timer-btn" style={{
                width:48, height:48, borderRadius:14,
                background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                color:"rgba(255,255,255,0.5)", fontSize:18, cursor:"pointer",
              }}>⏭</button>
            </div>

            {/* Category */}
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", justifyContent:"center" }}>
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setActiveCat(cat)} style={{
                  padding:"5px 12px", borderRadius:20, fontSize:12, cursor:"pointer", border:"none",
                  background: activeCategory===cat ? modeData.bg : "rgba(255,255,255,0.04)",
                  color: activeCategory===cat ? modeData.color : "rgba(255,255,255,0.4)",
                  border:`1px solid ${activeCategory===cat ? modeData.color+"44" : "rgba(255,255,255,0.07)"}`,
                  transition:"all 0.2s",
                }}>{cat}</button>
              ))}
            </div>
          </div>

          {/* ── SETTINGS ── */}
          <div style={{
            background:"rgba(255,255,255,0.03)",
            border:"1px solid rgba(255,255,255,0.08)",
            borderRadius:18, padding:20, marginBottom:20,
          }}>
            <button onClick={()=>setShowSettings(!showSettings)} style={{
              display:"flex", alignItems:"center", justifyContent:"space-between",
              width:"100%", background:"none", border:"none", cursor:"pointer",
              color:"#fff", padding:0,
            }}>
              <span style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:16 }}>
                ⚙️ Timer Settings
              </span>
              <span style={{ color:"rgba(255,255,255,0.3)", fontSize:18 }}>{showSettings?"▲":"▼"}</span>
            </button>

            {showSettings && (
              <div style={{ marginTop:20 }}>
                {/* Custom times */}
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:20 }}>
                  {Object.entries(MODES).map(([key, m]) => (
                    <div key={key}>
                      <label style={{ fontSize:11, color:"rgba(255,255,255,0.35)", fontWeight:700, letterSpacing:"0.1em", display:"block", marginBottom:6 }}>
                        {m.label.toUpperCase()} (min)
                      </label>
                      <input
                        type="number" min={1} max={120}
                        value={customMins[key]}
                        onChange={e => {
                          const val = Math.max(1, Math.min(120, parseInt(e.target.value)||1));
                          setCustomMins(p => ({ ...p, [key]:val }));
                          if (mode===key && !running) setSeconds(val*60);
                        }}
                        style={{
                          width:"100%", background:"rgba(255,255,255,0.06)",
                          border:`1px solid ${m.color}33`, borderRadius:10,
                          padding:"10px 12px", color:m.color,
                          fontFamily:"'Bricolage Grotesque',sans-serif",
                          fontWeight:800, fontSize:18, outline:"none", textAlign:"center",
                        }}
                      />
                    </div>
                  ))}
                </div>

                {/* Session target */}
                <div style={{ marginBottom:20 }}>
                  <label style={{ fontSize:11, color:"rgba(255,255,255,0.35)", fontWeight:700, letterSpacing:"0.1em", display:"block", marginBottom:8 }}>
                    DAILY SESSION TARGET
                  </label>
                  <div style={{ display:"flex", gap:8 }}>
                    {[2,4,6,8,10].map(n => (
                      <button key={n} onClick={()=>setTarget(n)} style={{
                        flex:1, padding:"8px 4px", borderRadius:10, cursor:"pointer",
                        background: sessionTarget===n ? "rgba(0,245,160,0.12)" : "rgba(255,255,255,0.04)",
                        border:`1px solid ${sessionTarget===n ? "rgba(0,245,160,0.3)" : "rgba(255,255,255,0.08)"}`,
                        color: sessionTarget===n ? "#00f5a0" : "rgba(255,255,255,0.4)",
                        fontSize:14, fontWeight:700,
                      }}>{n}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── AMBIENCE ── */}
          <div style={{
            background:"rgba(255,255,255,0.03)",
            border:"1px solid rgba(255,255,255,0.08)",
            borderRadius:18, padding:20,
          }}>
            <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:16, marginBottom:16 }}>
              🎵 Ambience
            </div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
              {AMBIENCES.map(a => (
                <button key={a.id} className="amb-btn" onClick={() => setAmbience(a.id)} style={{
                  padding:"8px 14px", borderRadius:12, fontSize:13, cursor:"pointer",
                  background: ambience===a.id ? "rgba(0,245,160,0.1)" : "rgba(255,255,255,0.04)",
                  border:`1px solid ${ambience===a.id ? "rgba(0,245,160,0.35)" : "rgba(255,255,255,0.08)"}`,
                  color: ambience===a.id ? "#00f5a0" : "rgba(255,255,255,0.5)",
                  transition:"all 0.2s",
                }}>{a.icon} {a.label}</button>
              ))}
            </div>
            {ambience !== "none" && (
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <span style={{ fontSize:12, color:"rgba(255,255,255,0.35)" }}>🔈</span>
                <input type="range" min={0} max={1} step={0.05} value={volume}
                  onChange={e => setVolume(parseFloat(e.target.value))}
                  style={{ flex:1, accentColor:"#00f5a0", height:4 }}/>
                <span style={{ fontSize:12, color:"rgba(255,255,255,0.35)" }}>🔊</span>
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        {(showStats || showTasks) && (
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

            {/* STATS */}
            {showStats && (
              <div style={{
                background:"rgba(255,255,255,0.03)",
                border:"1px solid rgba(255,255,255,0.08)",
                borderRadius:18, padding:20,
              }}>
                <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:16, marginBottom:16 }}>
                  📊 Focus Stats
                </div>

                {/* Stat pills */}
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:20 }}>
                  {[
                    { label:"Aaj", val:`${totalFocusToday}m`, color:"#00f5a0" },
                    { label:"Sessions", val:pomodoroCount, color:"#00d9f5" },
                    { label:"Lifetime", val:`${Math.round(totalFocusLifetime/60)}h`, color:"#a78bfa" },
                    { label:"Best Streak", val:`${dailyStreak}d`, color:"#fb923c" },
                  ].map((s,i) => (
                    <div key={i} style={{
                      padding:"12px 14px", borderRadius:12,
                      background:"rgba(255,255,255,0.03)",
                      border:"1px solid rgba(255,255,255,0.07)", textAlign:"center",
                    }}>
                      <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:22, color:s.color }}>{s.val}</div>
                      <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", marginTop:3 }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Weekly chart */}
                <div style={{ marginBottom:16 }}>
                  <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", fontWeight:700, letterSpacing:"0.1em", marginBottom:10 }}>
                    WEEKLY FOCUS (min)
                  </div>
                  <div style={{ display:"flex", gap:5, alignItems:"flex-end", height:80 }}>
                    {weeklyFocus.map((m, i) => {
                      const maxW = Math.max(...weeklyFocus, 1);
                      const h    = (m / maxW) * 100;
                      return (
                        <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                          <div style={{ fontSize:9, color: m>0?"#00f5a0":"rgba(255,255,255,0.2)" }}>{m>0?m:""}</div>
                          <div style={{
                            width:"100%", borderRadius:4, minHeight:3,
                            height:`${Math.max(h,4)}%`,
                            background: i===today
                              ? "linear-gradient(180deg,#00f5a0,#00d9f5)"
                              : m>0 ? "rgba(0,245,160,0.3)" : "rgba(255,255,255,0.05)",
                            transition:"height 1s ease",
                          }}/>
                          <div style={{ fontSize:9, color: i===today?"#00f5a0":"rgba(255,255,255,0.25)", fontWeight:700 }}>
                            {days[i].slice(0,2)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Session log */}
                <div>
                  <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", fontWeight:700, letterSpacing:"0.1em", marginBottom:10 }}>
                    RECENT SESSIONS
                  </div>
                  {sessions.length > 0 ? (
                    sessions.slice(0,6).map((s,i) => <SessionLog key={i} session={s}/>)
                  ) : (
                    <div style={{ textAlign:"center", padding:"20px 0", color:"rgba(255,255,255,0.25)", fontSize:13 }}>
                      Abhi koi session nahi
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TASKS */}
            {showTasks && (
              <div style={{
                background:"rgba(255,255,255,0.03)",
                border:"1px solid rgba(255,255,255,0.08)",
                borderRadius:18, padding:20,
              }}>
                <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:16, marginBottom:16 }}>
                  ✅ Focus Tasks
                  {tasks.length>0 && (
                    <span style={{ marginLeft:8, fontSize:13, color:"rgba(255,255,255,0.35)", fontWeight:400 }}>
                      {completedTasks}/{tasks.length} done
                    </span>
                  )}
                </div>

                {/* Add task */}
                <div style={{ marginBottom:16 }}>
                  <input
                    placeholder="Kya karna hai aaj..."
                    value={taskInput}
                    onChange={e=>setTaskInput(e.target.value)}
                    onKeyDown={e=>e.key==="Enter"&&addTask()}
                    style={{
                      width:"100%", background:"rgba(255,255,255,0.04)",
                      border:"1px solid rgba(255,255,255,0.1)", borderRadius:10,
                      padding:"10px 14px", color:"#fff", fontSize:13,
                      outline:"none", marginBottom:8, boxSizing:"border-box",
                      fontFamily:"'DM Sans',sans-serif",
                    }}
                  />
                  <div style={{ display:"flex", gap:6, marginBottom:8, flexWrap:"wrap" }}>
                    {CATEGORIES.map(cat => (
                      <button key={cat} onClick={()=>setTaskCat(cat)} style={{
                        padding:"4px 10px", borderRadius:20, fontSize:11, cursor:"pointer",
                        background: taskCat===cat ? "rgba(0,245,160,0.1)" : "rgba(255,255,255,0.04)",
                        border:`1px solid ${taskCat===cat ? "rgba(0,245,160,0.3)" : "rgba(255,255,255,0.07)"}`,
                        color: taskCat===cat ? "#00f5a0" : "rgba(255,255,255,0.4)",
                      }}>{cat}</button>
                    ))}
                  </div>
                  <button onClick={addTask} style={{
                    width:"100%", padding:"10px", borderRadius:10,
                    background:"linear-gradient(135deg,#00f5a0,#00d9f5)",
                    color:"#030608", border:"none", cursor:"pointer",
                    fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:14,
                  }}>+ Add Task</button>
                </div>

                {/* Task list */}
                <div style={{ maxHeight:300, overflowY:"auto" }}>
                  {tasks.length > 0 ? (
                    tasks.map(t => <TaskItem key={t.id} task={t} onToggle={toggleTask} onDelete={deleteTask}/>)
                  ) : (
                    <div style={{ textAlign:"center", padding:"20px 0", color:"rgba(255,255,255,0.25)", fontSize:13 }}>
                      Koi task nahi — add karo!
                    </div>
                  )}
                </div>

                {tasks.length > 0 && (
                  <div style={{ marginTop:12, height:4, borderRadius:10, background:"rgba(255,255,255,0.06)", overflow:"hidden" }}>
                    <div style={{
                      height:"100%", borderRadius:10,
                      width:`${(completedTasks/tasks.length)*100}%`,
                      background:"linear-gradient(90deg,#00f5a0,#00d9f5)",
                      transition:"width 0.5s ease",
                    }}/>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}