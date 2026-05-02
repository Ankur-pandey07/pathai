// src/components/ProgressTab.jsx
// PathAI — Progress Tracker Tab
// Existing gamStats se daily goals, completion %, weekly XP chart

import { useState, useEffect } from "react";
import { XP_ACTIONS, getLevel, getNextLevel, getLevelProgress } from "../utils/gamification";

// ── WEEKLY XP BAR CHART ──
function WeeklyChart({ weeklyXP = [0,0,0,0,0,0,0] }) {
  const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const today = new Date().getDay();
  const max = Math.max(...weeklyXP, 1);
  return (
    <div style={{ display:"flex", gap:8, alignItems:"flex-end", height:100 }}>
      {weeklyXP.map((xp, i) => {
        const pct = (xp / max) * 100;
        const isToday = i === today;
        return (
          <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
            <div style={{ fontSize:10, color: xp > 0 ? "#00f5a0" : "rgba(255,255,255,0.2)", fontWeight:700 }}>
              {xp > 0 ? xp : ""}
            </div>
            <div style={{
              width:"100%", borderRadius:6,
              height: `${Math.max(pct, 4)}%`,
              minHeight:4,
              background: isToday
                ? "linear-gradient(180deg,#00f5a0,#00d9f5)"
                : xp > 0
                  ? "rgba(0,245,160,0.35)"
                  : "rgba(255,255,255,0.06)",
              transition:"height 1s cubic-bezier(0.34,1.56,0.64,1)",
              boxShadow: isToday ? "0 0 12px rgba(0,245,160,0.4)" : "none",
              position:"relative",
            }}>
              {isToday && (
                <div style={{
                  position:"absolute", top:-6, left:"50%", transform:"translateX(-50%)",
                  width:6, height:6, borderRadius:"50%",
                  background:"#00f5a0", boxShadow:"0 0 8px #00f5a0",
                }}/>
              )}
            </div>
            <div style={{
              fontSize:10, fontWeight:700,
              color: isToday ? "#00f5a0" : "rgba(255,255,255,0.3)",
            }}>
              {days[i]}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── CIRCULAR RING ──
function Ring({ pct=0, size=80, stroke=7, color="#00f5a0", label, sublabel }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(pct,100) / 100) * circ;
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
      <div style={{ position:"relative", width:size, height:size }}>
        <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
          <circle cx={size/2} cy={size/2} r={r} fill="none"
            stroke="rgba(255,255,255,0.06)" strokeWidth={stroke}/>
          <circle cx={size/2} cy={size/2} r={r} fill="none"
            stroke={color} strokeWidth={stroke}
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition:"stroke-dashoffset 1.2s cubic-bezier(0.34,1.56,0.64,1)" }}/>
        </svg>
        <div style={{
          position:"absolute", inset:0, display:"flex",
          alignItems:"center", justifyContent:"center",
          flexDirection:"column",
        }}>
          <span style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:16, color:"#fff" }}>
            {Math.round(pct)}%
          </span>
        </div>
      </div>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:12, fontWeight:700, color:"rgba(255,255,255,0.8)" }}>{label}</div>
        <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", marginTop:2 }}>{sublabel}</div>
      </div>
    </div>
  );
}

// ── GOAL ROW ──
function GoalRow({ icon, title, current, target, color="#00f5a0", xpReward }) {
  const pct = Math.min((current / target) * 100, 100);
  const done = pct >= 100;
  return (
    <div style={{
      background: done ? "rgba(0,245,160,0.05)" : "rgba(255,255,255,0.03)",
      border: `1px solid ${done ? "rgba(0,245,160,0.2)" : "rgba(255,255,255,0.07)"}`,
      borderRadius:14, padding:"16px 20px",
      transition:"all 0.3s",
    }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:22 }}>{icon}</span>
          <div>
            <div style={{
              fontSize:14, fontWeight:600,
              color: done ? "#00f5a0" : "#fff",
              textDecoration: done ? "line-through" : "none",
              opacity: done ? 0.7 : 1,
            }}>{title}</div>
            <div style={{ fontSize:12, color:"rgba(255,255,255,0.35)", marginTop:2 }}>
              {current} / {target} {done ? "✅" : ""}
            </div>
          </div>
        </div>
        <div style={{
          fontSize:12, padding:"4px 12px", borderRadius:20,
          background: done ? "rgba(0,245,160,0.15)" : "rgba(255,255,255,0.05)",
          border: `1px solid ${done ? "rgba(0,245,160,0.3)" : "rgba(255,255,255,0.1)"}`,
          color: done ? "#00f5a0" : "rgba(255,255,255,0.4)",
          fontWeight:700,
        }}>
          +{xpReward} XP
        </div>
      </div>
      <div style={{ height:5, borderRadius:10, background:"rgba(255,255,255,0.06)", overflow:"hidden" }}>
        <div style={{
          height:"100%", borderRadius:10,
          width:`${pct}%`,
          background: done
            ? "linear-gradient(90deg,#00f5a0,#00d9f5)"
            : `linear-gradient(90deg,${color},${color}88)`,
          transition:"width 1s cubic-bezier(0.34,1.56,0.64,1)",
          boxShadow: done ? "0 0 10px rgba(0,245,160,0.5)" : "none",
        }}/>
      </div>
    </div>
  );
}

// ── XP HISTORY ITEM ──
function XPHistoryItem({ entry }) {
  const action = XP_ACTIONS[entry.action];
  const time = new Date(entry.time);
  const timeStr = time.toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" });
  return (
    <div style={{
      display:"flex", alignItems:"center", justifyContent:"space-between",
      padding:"10px 0",
      borderBottom:"1px solid rgba(255,255,255,0.05)",
    }}>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <span style={{ fontSize:18 }}>{action?.icon || "⚡"}</span>
        <div>
          <div style={{ fontSize:13, color:"rgba(255,255,255,0.75)", fontWeight:500 }}>{entry.label}</div>
          <div style={{ fontSize:11, color:"rgba(255,255,255,0.25)", marginTop:1 }}>{timeStr}</div>
        </div>
      </div>
      <div style={{
        fontFamily:"'Bricolage Grotesque',sans-serif",
        fontWeight:800, fontSize:14, color:"#00f5a0",
      }}>
        +{entry.xp}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// MAIN PROGRESS TAB
// ──────────────────────────────────────────────
export default function ProgressTab({ stats, userData }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setTimeout(() => setMounted(true), 100); }, []);

  // ── Derived values ──
  const currentLevel  = getLevel(stats.xp || 0);
  const nextLevel     = getNextLevel(stats.xp || 0);
  const levelPct      = getLevelProgress(stats.xp || 0);
  const xpToNext      = nextLevel ? nextLevel.minXP - (stats.xp || 0) : 0;

  // Daily goal progress (from missions)
  const missions      = stats.missions || [];
  const completedM    = missions.filter(m => m.completed).length;
  const missionPct    = missions.length > 0 ? (completedM / missions.length) * 100 : 0;

  // Profile completion
  const profileFields = ["name","phone","city","goal"];
  const filledFields  = profileFields.filter(f => userData?.[f]).length;
  const profilePct    = (filledFields / profileFields.length) * 100;

  // Skills completion
  const skillCount    = userData?.skills?.length || 0;
  const skillTarget   = 10;
  const skillPct      = Math.min((skillCount / skillTarget) * 100, 100);

  // Roadmap completion
  const roadmapTotal  = userData?.learningPath?.roadmap?.length || 0;
  const roadmapDone   = stats.roadmapSteps || 0;
  const roadmapPct    = roadmapTotal > 0 ? Math.min((roadmapDone / roadmapTotal) * 100, 100) : 0;

  // Overall completion
  const overallPct    = Math.round((missionPct + profilePct + skillPct + roadmapPct) / 4);

  // Today's XP
  const todayXP       = stats.dailyXP || 0;
  const dailyXPTarget = 100;
  const dailyXPPct    = Math.min((todayXP / dailyXPTarget) * 100, 100);

  // XP History (last 8 entries)
  const recentXP      = [...(stats.xpHistory || [])].reverse().slice(0, 8);

  // Weekly total
  const weeklyTotal   = (stats.weeklyXP || []).reduce((a, b) => a + b, 0);

  // Daily goals list
  const dailyGoals = [
    { icon:"💬", title:"AI Se Baat Karo",          current: Math.min(stats.totalChats||0, 3),       target:3,  color:"#00d9f5", xp:45  },
    { icon:"🗺️", title:"Roadmap Steps Complete Karo", current: Math.min(stats.roadmapSteps||0, 2),   target:2,  color:"#00f5a0", xp:60  },
    { icon:"📚", title:"Resources Open Karo",       current: Math.min(stats.dailyResources||0, 3),   target:3,  color:"#a78bfa", xp:35  },
    { icon:"🔥", title:"Streak Maintain Karo",      current: (stats.currentStreak||0) >= 1 ? 1 : 0, target:1,  color:"#fb923c", xp:20  },
  ];

  return (
    <div style={{ animation: mounted ? "fadeUp 0.5s ease forwards" : "none", opacity: mounted ? 1 : 0 }}>

      {/* ── HEADER ── */}
      <div style={{ marginBottom:32 }}>
        <h2 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:28, marginBottom:6 }}>
          Progress Tracker 📊
        </h2>
        <p style={{ color:"rgba(255,255,255,0.4)", fontSize:14 }}>
          Aaj ka progress, weekly XP aur overall completion dekho
        </p>
      </div>

      {/* ── OVERALL COMPLETION BANNER ── */}
      <div style={{
        background:"rgba(255,255,255,0.03)",
        border:"1px solid rgba(255,255,255,0.08)",
        borderRadius:20, padding:28, marginBottom:24,
        display:"flex", alignItems:"center", gap:32, flexWrap:"wrap",
      }}>
        <div style={{ flex:1, minWidth:200 }}>
          <div style={{
            fontSize:11, fontWeight:700, letterSpacing:"0.15em",
            color:"rgba(255,255,255,0.35)", marginBottom:8,
          }}>OVERALL COMPLETION</div>
          <div style={{
            fontFamily:"'Bricolage Grotesque',sans-serif",
            fontWeight:800, fontSize:52,
            background:"linear-gradient(135deg,#00f5a0,#00d9f5)",
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
            lineHeight:1,
          }}>{overallPct}%</div>
          <div style={{ color:"rgba(255,255,255,0.35)", fontSize:13, marginTop:8 }}>
            {overallPct < 30 ? "Abhi shuru karo 🚀" : overallPct < 60 ? "Accha chal raha hai! 💪" : overallPct < 90 ? "Bahut badhiya! 🔥" : "Legendary! 👑"}
          </div>
          <div style={{ marginTop:16, height:6, borderRadius:10, background:"rgba(255,255,255,0.06)", overflow:"hidden" }}>
            <div style={{
              height:"100%", borderRadius:10, width:`${overallPct}%`,
              background:"linear-gradient(90deg,#00f5a0,#00d9f5)",
              transition:"width 1.5s cubic-bezier(0.34,1.56,0.64,1)",
              boxShadow:"0 0 16px rgba(0,245,160,0.4)",
            }}/>
          </div>
        </div>

        {/* Rings */}
        <div style={{ display:"flex", gap:24, flexWrap:"wrap", justifyContent:"center" }}>
          <Ring pct={missionPct}  label="Missions" sublabel={`${completedM}/${missions.length}`} color="#00f5a0"/>
          <Ring pct={profilePct}  label="Profile"  sublabel={`${filledFields}/4 fields`}          color="#00d9f5"/>
          <Ring pct={roadmapPct}  label="Roadmap"  sublabel={`${roadmapDone}/${roadmapTotal || "?"} steps`} color="#a78bfa"/>
          <Ring pct={skillPct}    label="Skills"   sublabel={`${skillCount}/${skillTarget} skills`}color="#fb923c"/>
        </div>
      </div>

      {/* ── LEVEL PROGRESS + DAILY XP ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))", gap:16, marginBottom:24 }}>

        {/* Level Card */}
        <div style={{
          background:"rgba(255,255,255,0.03)",
          border:"1px solid rgba(255,255,255,0.08)",
          borderRadius:18, padding:24,
        }}>
          <div style={{
            fontSize:11, fontWeight:700, letterSpacing:"0.15em",
            color:"rgba(255,255,255,0.35)", marginBottom:16,
          }}>LEVEL PROGRESS</div>
          <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:16 }}>
            <div style={{
              width:50, height:50, borderRadius:"50%",
              background: currentLevel.bg,
              border:`2px solid ${currentLevel.color}44`,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:24,
            }}>{currentLevel.icon}</div>
            <div>
              <div style={{
                fontFamily:"'Bricolage Grotesque',sans-serif",
                fontWeight:800, fontSize:18, color: currentLevel.color,
              }}>{currentLevel.title}</div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.35)" }}>
                Level {currentLevel.level} • {stats.xp || 0} XP
              </div>
            </div>
          </div>
          <div style={{ height:6, borderRadius:10, background:"rgba(255,255,255,0.06)", overflow:"hidden", marginBottom:8 }}>
            <div style={{
              height:"100%", borderRadius:10, width:`${levelPct}%`,
              background:`linear-gradient(90deg,${currentLevel.color},${currentLevel.color}88)`,
              transition:"width 1.2s ease",
            }}/>
          </div>
          {nextLevel ? (
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"rgba(255,255,255,0.3)" }}>
              <span>{levelPct}% done</span>
              <span>{xpToNext} XP to {nextLevel.icon} {nextLevel.title}</span>
            </div>
          ) : (
            <div style={{ fontSize:12, color:"#fbbf24", textAlign:"center" }}>👑 MAX LEVEL!</div>
          )}
        </div>

        {/* Daily XP Card */}
        <div style={{
          background:"rgba(255,255,255,0.03)",
          border:"1px solid rgba(255,255,255,0.08)",
          borderRadius:18, padding:24,
        }}>
          <div style={{
            fontSize:11, fontWeight:700, letterSpacing:"0.15em",
            color:"rgba(255,255,255,0.35)", marginBottom:16,
          }}>AAJ KA XP</div>
          <div style={{ display:"flex", alignItems:"flex-end", gap:8, marginBottom:16 }}>
            <div style={{
              fontFamily:"'Bricolage Grotesque',sans-serif",
              fontWeight:800, fontSize:44,
              background:"linear-gradient(135deg,#00f5a0,#00d9f5)",
              WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
              lineHeight:1,
            }}>{todayXP}</div>
            <div style={{ fontSize:13, color:"rgba(255,255,255,0.3)", marginBottom:6 }}>
              / {dailyXPTarget} XP
            </div>
          </div>
          <div style={{ height:6, borderRadius:10, background:"rgba(255,255,255,0.06)", overflow:"hidden", marginBottom:8 }}>
            <div style={{
              height:"100%", borderRadius:10, width:`${dailyXPPct}%`,
              background:"linear-gradient(90deg,#00f5a0,#00d9f5)",
              transition:"width 1.2s ease",
              boxShadow: dailyXPPct >= 100 ? "0 0 12px rgba(0,245,160,0.6)" : "none",
            }}/>
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"rgba(255,255,255,0.3)" }}>
            <span>🔥 {stats.currentStreak || 0} day streak</span>
            <span>This week: {weeklyTotal} XP</span>
          </div>
        </div>

        {/* Streak Card */}
        <div style={{
          background:"rgba(255,255,255,0.03)",
          border:"1px solid rgba(255,255,255,0.08)",
          borderRadius:18, padding:24,
        }}>
          <div style={{
            fontSize:11, fontWeight:700, letterSpacing:"0.15em",
            color:"rgba(255,255,255,0.35)", marginBottom:16,
          }}>STREAK & LOGINS</div>
          <div style={{ display:"flex", gap:20 }}>
            <div>
              <div style={{
                fontFamily:"'Bricolage Grotesque',sans-serif",
                fontWeight:800, fontSize:40, color:"#fb923c", lineHeight:1,
              }}>🔥{stats.currentStreak || 0}</div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.35)", marginTop:4 }}>Current Streak</div>
            </div>
            <div style={{ width:1, background:"rgba(255,255,255,0.08)" }}/>
            <div>
              <div style={{
                fontFamily:"'Bricolage Grotesque',sans-serif",
                fontWeight:800, fontSize:40, color:"#fbbf24", lineHeight:1,
              }}>{stats.maxStreak || 0}</div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.35)", marginTop:4 }}>Best Streak</div>
            </div>
            <div style={{ width:1, background:"rgba(255,255,255,0.08)" }}/>
            <div>
              <div style={{
                fontFamily:"'Bricolage Grotesque',sans-serif",
                fontWeight:800, fontSize:40, color:"#00d9f5", lineHeight:1,
              }}>{stats.totalLogins || 0}</div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.35)", marginTop:4 }}>Total Logins</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── WEEKLY CHART ── */}
      <div style={{
        background:"rgba(255,255,255,0.03)",
        border:"1px solid rgba(255,255,255,0.08)",
        borderRadius:18, padding:24, marginBottom:24,
      }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <div>
            <div style={{
              fontSize:11, fontWeight:700, letterSpacing:"0.15em",
              color:"rgba(255,255,255,0.35)", marginBottom:4,
            }}>WEEKLY XP CHART</div>
            <div style={{
              fontFamily:"'Bricolage Grotesque',sans-serif",
              fontWeight:700, fontSize:16,
            }}>Is hafte: <span style={{ color:"#00f5a0" }}>{weeklyTotal} XP</span></div>
          </div>
          <div style={{
            padding:"6px 14px", borderRadius:20,
            background:"rgba(0,245,160,0.08)",
            border:"1px solid rgba(0,245,160,0.2)",
            fontSize:12, color:"#00f5a0", fontWeight:700,
          }}>📅 This Week</div>
        </div>
        <WeeklyChart weeklyXP={stats.weeklyXP || [0,0,0,0,0,0,0]}/>
      </div>

      {/* ── DAILY GOALS ── */}
      <div style={{
        background:"rgba(255,255,255,0.03)",
        border:"1px solid rgba(255,255,255,0.08)",
        borderRadius:18, padding:24, marginBottom:24,
      }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <div>
            <div style={{
              fontSize:11, fontWeight:700, letterSpacing:"0.15em",
              color:"rgba(255,255,255,0.35)", marginBottom:4,
            }}>DAILY GOALS</div>
            <div style={{
              fontFamily:"'Bricolage Grotesque',sans-serif",
              fontWeight:700, fontSize:16,
            }}>Aaj ke tasks</div>
          </div>
          <div style={{
            padding:"6px 14px", borderRadius:20,
            background: missionPct >= 100 ? "rgba(0,245,160,0.15)" : "rgba(255,255,255,0.05)",
            border:`1px solid ${missionPct >= 100 ? "rgba(0,245,160,0.3)" : "rgba(255,255,255,0.1)"}`,
            fontSize:12,
            color: missionPct >= 100 ? "#00f5a0" : "rgba(255,255,255,0.4)",
            fontWeight:700,
          }}>
            {completedM}/{missions.length} Done
          </div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {dailyGoals.map((g, i) => (
            <GoalRow key={i} {...g}/>
          ))}
        </div>
      </div>

      {/* ── XP HISTORY ── */}
      <div style={{
        background:"rgba(255,255,255,0.03)",
        border:"1px solid rgba(255,255,255,0.08)",
        borderRadius:18, padding:24,
      }}>
        <div style={{
          fontSize:11, fontWeight:700, letterSpacing:"0.15em",
          color:"rgba(255,255,255,0.35)", marginBottom:4,
        }}>RECENT XP ACTIVITY</div>
        <div style={{
          fontFamily:"'Bricolage Grotesque',sans-serif",
          fontWeight:700, fontSize:16, marginBottom:20,
        }}>XP History</div>
        {recentXP.length > 0 ? (
          <div>
            {recentXP.map((entry, i) => (
              <XPHistoryItem key={i} entry={entry}/>
            ))}
          </div>
        ) : (
          <div style={{ textAlign:"center", padding:"32px 0", color:"rgba(255,255,255,0.25)", fontSize:14 }}>
            <div style={{ fontSize:40, marginBottom:12 }}>📭</div>
            Abhi koi XP activity nahi hai.<br/>Kuch actions karo!
          </div>
        )}
      </div>

    </div>
  );
}