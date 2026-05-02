import { useState, useEffect } from "react";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebase";

// Fallback mock data if Firestore mein enough users nahi hain
const MOCK_USERS = [
  { rank: 1, name: "Priya Sharma",  xp: 4820, streak: 21, badges: 12, avatar: "PS", field: "Web Dev" },
  { rank: 2, name: "Rohan Gupta",   xp: 4310, streak: 15, badges: 10, avatar: "RG", field: "Data Science" },
  { rank: 3, name: "Ananya Singh",  xp: 3980, streak: 18, badges: 9,  avatar: "AS", field: "UI/UX" },
  { rank: 4, name: "Vikram Nair",   xp: 3200, streak: 9,  badges: 7,  avatar: "VN", field: "DevOps" },
  { rank: 5, name: "Sneha Joshi",   xp: 2980, streak: 7,  badges: 6,  avatar: "SJ", field: "ML/AI" },
  { rank: 6, name: "Arjun Mehta",   xp: 2750, streak: 5,  badges: 5,  avatar: "AM", field: "Backend" },
  { rank: 7, name: "Divya Rao",     xp: 2400, streak: 4,  badges: 4,  avatar: "DR", field: "Mobile Dev" },
  { rank: 8, name: "Karan Patel",   xp: 2100, streak: 3,  badges: 3,  avatar: "KP", field: "Cybersecurity" },
  { rank: 9, name: "Meera Iyer",    xp: 1850, streak: 2,  badges: 2,  avatar: "MI", field: "Cloud" },
  { rank: 10, name: "Dev Sharma",   xp: 1600, streak: 1,  badges: 1,  avatar: "DS", field: "Android" },
];

const FILTERS = ["All Time", "This Week", "This Month"];

const RANK_STYLES = {
  1: { bg: "rgba(255,215,0,0.12)",   border: "rgba(255,215,0,0.35)",   text: "#FFD700", glow: "rgba(255,215,0,0.3)" },
  2: { bg: "rgba(192,192,192,0.12)", border: "rgba(192,192,192,0.35)", text: "#C0C0C0", glow: "rgba(192,192,192,0.2)" },
  3: { bg: "rgba(205,127,50,0.12)",  border: "rgba(205,127,50,0.35)",  text: "#CD7F32", glow: "rgba(205,127,50,0.25)" },
};

export default function Leaderboard({ stats }) {
  const [filter, setFilter]       = useState("All Time");
  const [users, setUsers]         = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [visible, setVisible]     = useState(false);

  const firebaseUser = auth.currentUser;

  useEffect(() => {
    setTimeout(() => setVisible(true), 80);
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      // Firestore se real users fetch karo
      const snap = await getDocs(collection(db, "users"));
      const firestoreUsers = [];

      snap.forEach((docSnap) => {
        const d = docSnap.data();
        const gamData = d.gamification || {};
        firestoreUsers.push({
          uid:    docSnap.id,
          name:   d.name || d.email?.split("@")[0] || "Student",
          xp:     gamData.xp || 0,
          streak: gamData.currentStreak || 0,
          badges: (gamData.badges || []).length,
          avatar: (d.name || "S").substring(0, 2).toUpperCase(),
          field:  d.goal?.split(" ").slice(1, 3).join(" ") || "Student",
          isCurrentUser: docSnap.id === firebaseUser?.uid,
        });
      });

      // Agar real users hain toh use karo, warna mock data mein current user inject karo
      let finalList = firestoreUsers.length >= 3
        ? firestoreUsers
        : buildMixedList(firestoreUsers);

      // Sort by XP
      finalList.sort((a, b) => b.xp - a.xp);
      finalList = finalList.map((u, i) => ({ ...u, rank: i + 1 }));

      const me = finalList.find((u) => u.isCurrentUser);
      setCurrentUser(me || null);
      setUsers(finalList.slice(0, 10));
    } catch (err) {
      console.error("Leaderboard load error:", err);
      // Fallback: mock data + current user stats inject
      buildFallback();
    } finally {
      setLoading(false);
    }
  };

  const buildMixedList = (realUsers) => {
    const realUids = realUsers.map((u) => u.uid);
    const mocks = MOCK_USERS.filter((_, i) => i < 9).map((m) => ({ ...m, uid: `mock_${m.rank}` }));
    return [...realUsers, ...mocks];
  };

  const buildFallback = () => {
    const me = {
      uid: firebaseUser?.uid || "me",
      name: firebaseUser?.displayName || firebaseUser?.email?.split("@")[0] || "Ankur Pandey",
      xp: stats?.xp || 0,
      streak: stats?.currentStreak || 0,
      badges: (stats?.badges || []).length,
      avatar: ((firebaseUser?.displayName || "AP").substring(0, 2)).toUpperCase(),
      field: "Full Stack",
      isCurrentUser: true,
    };
    let list = [...MOCK_USERS.map((m) => ({ ...m, uid: `mock_${m.rank}` })), me];
    list.sort((a, b) => b.xp - a.xp);
    list = list.map((u, i) => ({ ...u, rank: i + 1 }));
    setCurrentUser(list.find((u) => u.isCurrentUser));
    setUsers(list.slice(0, 10));
    setLoading(false);
  };

  const maxXP = users[0]?.xp || 1;

  if (loading) return (
    <div style={{ textAlign: "center", padding: "80px 0", color: "rgba(255,255,255,0.4)" }}>
      <div style={{ fontSize: 40, marginBottom: 12, animation: "spin 1s linear infinite", display: "inline-block" }}>⚙️</div>
      <p>Leaderboard load ho raha hai...</p>
    </div>
  );

  return (
    <div style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(16px)",
      transition: "all 0.5s ease",
      fontFamily: "'DM Sans', sans-serif",
    }}>

      {/* ── HEADER ── */}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{
          fontFamily: "'Bricolage Grotesque', sans-serif",
          fontWeight: 800, fontSize: 28, margin: 0,
          background: "linear-gradient(135deg, #00f5a0, #00d9f5)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>🏆 Leaderboard</h2>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, margin: "6px 0 0" }}>
          XP ke hisaab se top learners
        </p>
      </div>

      {/* ── YOUR RANK CARD ── */}
      {currentUser && (
        <div style={{
          background: "linear-gradient(135deg, rgba(0,245,160,0.08), rgba(0,217,245,0.06))",
          border: "1px solid rgba(0,245,160,0.25)", borderRadius: 16,
          padding: "18px 24px", marginBottom: 24,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexWrap: "wrap", gap: 12,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{
              width: 48, height: 48, borderRadius: "50%",
              background: "linear-gradient(135deg, #00f5a0, #00d9f5)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 800, fontSize: 16, color: "#030608",
            }}>{currentUser.avatar}</div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>
                {currentUser.name}
                <span style={{ marginLeft: 8, fontSize: 11, color: "#00f5a0", fontWeight: 500,
                  background: "rgba(0,245,160,0.1)", border: "1px solid rgba(0,245,160,0.25)",
                  borderRadius: 50, padding: "2px 8px" }}>You</span>
              </div>
              <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, marginTop: 2 }}>{currentUser.field}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
            {[
              { label: "RANK",   val: `#${currentUser.rank}` },
              { label: "XP",     val: currentUser.xp.toLocaleString() },
              { label: "STREAK", val: `${currentUser.streak} 🔥` },
              { label: "BADGES", val: currentUser.badges },
            ].map((s) => (
              <div key={s.label} style={{ textAlign: "center" }}>
                <div style={{ color: "#00f5a0", fontWeight: 800, fontSize: 20 }}>{s.val}</div>
                <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 10, letterSpacing: "0.5px", marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── FILTER TABS ── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "7px 18px", borderRadius: 20, cursor: "pointer",
            border: filter === f ? "1px solid rgba(0,245,160,0.45)" : "1px solid rgba(255,255,255,0.1)",
            background: filter === f ? "rgba(0,245,160,0.1)" : "rgba(255,255,255,0.03)",
            color: filter === f ? "#00f5a0" : "rgba(255,255,255,0.45)",
            fontSize: 13, fontWeight: filter === f ? 600 : 400,
            transition: "all 0.2s", fontFamily: "'DM Sans', sans-serif",
          }}>{f}</button>
        ))}
      </div>

      {/* ── TOP 3 PODIUM ── */}
      <div style={{
        display: "flex", justifyContent: "center", alignItems: "flex-end",
        gap: 16, marginBottom: 32, padding: "24px 0",
        background: "rgba(255,255,255,0.02)", borderRadius: 20,
        border: "1px solid rgba(255,255,255,0.06)",
      }}>
        {[users[1], users[0], users[2]].filter(Boolean).map((user, idx) => {
          const podiumH  = [100, 130, 85];
          const avatarSz = [52, 68, 48];
          const isFirst  = user.rank === 1;
          const rs       = RANK_STYLES[user.rank] || {};
          return (
            <div key={user.uid || user.rank} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              {isFirst && (
                <div style={{ fontSize: 28, animation: "bounce 2s ease infinite" }}>👑</div>
              )}
              {/* Avatar */}
              <div style={{
                width: avatarSz[idx], height: avatarSz[idx], borderRadius: "50%",
                background: `linear-gradient(135deg, ${rs.text || "#00f5a0"}, ${rs.border || "#00d9f5"})`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 800, fontSize: avatarSz[idx] * 0.3, color: "#030608",
                border: `2px solid ${rs.text || "#00f5a0"}`,
                boxShadow: `0 0 24px ${rs.glow || "rgba(0,245,160,0.3)"}`,
              }}>{user.avatar}</div>
              {/* Name + XP */}
              <div style={{ textAlign: "center" }}>
                <div style={{ color: user.isCurrentUser ? "#00f5a0" : "#fff", fontSize: 13, fontWeight: 600 }}>
                  {user.name.split(" ")[0]}
                </div>
                <div style={{ color: rs.text || "rgba(255,255,255,0.4)", fontSize: 12, fontWeight: 700 }}>
                  {user.xp.toLocaleString()} XP
                </div>
              </div>
              {/* Podium bar */}
              <div style={{
                width: 80, height: podiumH[idx],
                background: rs.bg || "rgba(0,245,160,0.08)",
                border: `1px solid ${rs.border || "rgba(0,245,160,0.2)"}`,
                borderRadius: "8px 8px 0 0",
                display: "flex", alignItems: "flex-start", justifyContent: "center",
                paddingTop: 10,
              }}>
                <span style={{ color: rs.text || "#00f5a0", fontWeight: 800, fontSize: 18 }}>
                  {user.rank === 1 ? "1st" : user.rank === 2 ? "2nd" : "3rd"}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── FULL RANKED LIST ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {users.map((user) => {
          const rs = RANK_STYLES[user.rank];
          const barWidth = (user.xp / maxXP) * 100;
          return (
            <div key={user.uid || user.rank} style={{
              background: user.isCurrentUser
                ? "linear-gradient(135deg, rgba(0,245,160,0.07), rgba(0,217,245,0.05))"
                : rs ? rs.bg : "rgba(255,255,255,0.03)",
              border: `1px solid ${user.isCurrentUser ? "rgba(0,245,160,0.3)" : rs ? rs.border : "rgba(255,255,255,0.07)"}`,
              borderRadius: 14, padding: "14px 20px",
              display: "flex", alignItems: "center", gap: 16,
              transition: "all 0.2s",
            }}>
              {/* Rank */}
              <div style={{
                minWidth: 36, textAlign: "center",
                fontFamily: "'Bricolage Grotesque', sans-serif",
                fontWeight: 800, fontSize: rs ? 18 : 15,
                color: rs ? rs.text : "rgba(255,255,255,0.3)",
              }}>
                {user.rank <= 3 ? ["🥇","🥈","🥉"][user.rank - 1] : `#${user.rank}`}
              </div>

              {/* Avatar */}
              <div style={{
                width: 40, height: 40, borderRadius: "50%", flexShrink: 0,
                background: user.isCurrentUser
                  ? "linear-gradient(135deg, #00f5a0, #00d9f5)"
                  : rs ? `linear-gradient(135deg, ${rs.text}, ${rs.border})` : "rgba(255,255,255,0.1)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, fontSize: 14,
                color: (user.isCurrentUser || rs) ? "#030608" : "rgba(255,255,255,0.6)",
              }}>{user.avatar}</div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{
                    fontWeight: 600, fontSize: 14,
                    color: user.isCurrentUser ? "#00f5a0" : "#fff",
                  }}>
                    {user.name}
                    {user.isCurrentUser && (
                      <span style={{ marginLeft: 8, fontSize: 10, color: "#00f5a0",
                        background: "rgba(0,245,160,0.1)", borderRadius: 50, padding: "1px 7px",
                        border: "1px solid rgba(0,245,160,0.2)" }}>You</span>
                    )}
                  </span>
                  <span style={{ color: "#00f5a0", fontWeight: 700, fontSize: 14 }}>
                    {user.xp.toLocaleString()} XP
                  </span>
                </div>
                {/* XP progress bar */}
                <div style={{ height: 4, background: "rgba(255,255,255,0.06)", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{
                    height: "100%", borderRadius: 2,
                    width: `${barWidth}%`,
                    background: user.isCurrentUser
                      ? "linear-gradient(90deg, #00f5a0, #00d9f5)"
                      : rs ? rs.text : "rgba(255,255,255,0.2)",
                    transition: "width 1s ease",
                  }}/>
                </div>
                <div style={{ display: "flex", gap: 16, marginTop: 6 }}>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>🔥 {user.streak} day streak</span>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>🏅 {user.badges} badges</span>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>{user.field}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── MOTIVATIONAL FOOTER ── */}
      <div style={{
        marginTop: 28, padding: "18px 24px", borderRadius: 14, textAlign: "center",
        background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
      }}>
        <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 13, margin: 0 }}>
          {currentUser && currentUser.rank > 1
            ? `🚀 Top pe pahunchne ke liye ${(users[currentUser.rank - 2]?.xp || 0) - currentUser.xp + 1} aur XP chahiye!`
            : currentUser?.rank === 1
              ? "🏆 Waah! Tum #1 pe ho — keep it up!"
              : "💪 Daily tasks complete karo aur XP kamao!"}
        </p>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}