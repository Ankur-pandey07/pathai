import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, auth } from "../firebase";

const PLATFORMS = ["All", "Coursera", "Udemy", "YouTube", "LinkedIn", "Other"];

const SUGGESTED = [
  { name: "The Web Developer Bootcamp",     platform: "Udemy",    category: "Web Dev",     url: "https://udemy.com" },
  { name: "Meta Front-End Developer",        platform: "Coursera", category: "Web Dev",     url: "https://coursera.org" },
  { name: "Google Data Analytics",           platform: "Coursera", category: "Data Science",url: "https://coursera.org" },
  { name: "CS50: Intro to Programming",      platform: "YouTube",  category: "Programming", url: "https://youtube.com" },
  { name: "JavaScript Algorithms & DS",      platform: "Udemy",    category: "Web Dev",     url: "https://udemy.com" },
  { name: "React - The Complete Guide",      platform: "Udemy",    category: "Web Dev",     url: "https://udemy.com" },
  { name: "Python for Everybody",            platform: "Coursera", category: "Programming", url: "https://coursera.org" },
  { name: "AWS Cloud Practitioner",          platform: "Coursera", category: "Cloud",       url: "https://coursera.org" },
];

const STATUS_CONFIG = {
  completed:   { label: "Completed",   color: "#00f5a0", bg: "rgba(0,245,160,0.1)",  border: "rgba(0,245,160,0.25)",  icon: "✅" },
  inprogress:  { label: "In Progress", color: "#00d9f5", bg: "rgba(0,217,245,0.1)",  border: "rgba(0,217,245,0.25)",  icon: "⏳" },
  planned:     { label: "Planned",     color: "#a78bfa", bg: "rgba(167,139,250,0.1)", border: "rgba(167,139,250,0.25)", icon: "📌" },
};

const EMPTY_FORM = { name: "", platform: "Coursera", category: "", url: "", status: "planned", issueDate: "", credentialId: "", notes: "" };

export default function CertificateTracker({ userData }) {
  const [certs, setCerts]         = useState([]);
  const [filter, setFilter]       = useState("All");
  const [showForm, setShowForm]   = useState(false);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [editId, setEditId]       = useState(null);
  const [saving, setSaving]       = useState(false);
  const [loading, setLoading]     = useState(true);
  const [visible, setVisible]     = useState(false);
  const [showSuggested, setShowSuggested] = useState(false);
  const [deleteId, setDeleteId]   = useState(null);

  const user = auth.currentUser;

  useEffect(() => {
    setTimeout(() => setVisible(true), 80);
    loadCerts();
  }, []);

  const loadCerts = async () => {
    if (!user) return;
    try {
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) {
        const data = snap.data();
        setCerts(data.certificates || []);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const saveCerts = async (updatedCerts) => {
    if (!user) return;
    await setDoc(doc(db, "users", user.uid), { certificates: updatedCerts }, { merge: true });
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      let updated;
      if (editId !== null) {
        updated = certs.map((c) => c.id === editId ? { ...form, id: editId } : c);
      } else {
        const newCert = { ...form, id: Date.now().toString() };
        updated = [...certs, newCert];
      }
      setCerts(updated);
      await saveCerts(updated);
      setShowForm(false);
      setForm(EMPTY_FORM);
      setEditId(null);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleEdit = (cert) => {
    setForm({ ...cert });
    setEditId(cert.id);
    setShowForm(true);
    setShowSuggested(false);
  };

  const handleDelete = async (id) => {
    const updated = certs.filter((c) => c.id !== id);
    setCerts(updated);
    await saveCerts(updated);
    setDeleteId(null);
  };

  const handleStatusChange = async (id, newStatus) => {
    const updated = certs.map((c) => c.id === id ? { ...c, status: newStatus } : c);
    setCerts(updated);
    await saveCerts(updated);
  };

  const addSuggested = (s) => {
    setForm({ ...EMPTY_FORM, name: s.name, platform: s.platform, category: s.category, url: s.url });
    setShowForm(true);
    setShowSuggested(false);
    setEditId(null);
  };

  const filtered = filter === "All" ? certs : certs.filter((c) => c.platform === filter);

  const stats = {
    total:      certs.length,
    completed:  certs.filter((c) => c.status === "completed").length,
    inprogress: certs.filter((c) => c.status === "inprogress").length,
    planned:    certs.filter((c) => c.status === "planned").length,
  };
  const completionPct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  if (loading) return (
    <div style={{ textAlign: "center", padding: "80px 0", color: "rgba(255,255,255,0.4)" }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
      <p>Load ho raha hai...</p>
    </div>
  );

  return (
    <div style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(16px)",
      transition: "all 0.5s ease",
      fontFamily: "'DM Sans', sans-serif",
      paddingBottom: 40,
    }}>

      {/* ── HEADER ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{
            fontFamily: "'Bricolage Grotesque', sans-serif",
            fontWeight: 800, fontSize: 28, margin: 0,
            background: "linear-gradient(135deg, #00f5a0, #00d9f5)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>📜 Certificate Tracker</h2>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, margin: "6px 0 0" }}>
            Apni certificates track karo — completed, in-progress, planned
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => { setShowSuggested(!showSuggested); setShowForm(false); }} style={{
            padding: "9px 18px", borderRadius: 10, cursor: "pointer",
            background: "rgba(0,245,160,0.06)", border: "1px solid rgba(0,245,160,0.2)",
            color: "#00f5a0", fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
          }}>💡 Suggestions</button>
          <button onClick={() => { setShowForm(!showForm); setShowSuggested(false); setEditId(null); setForm(EMPTY_FORM); }} style={{
            padding: "9px 18px", borderRadius: 10, cursor: "pointer",
            background: showForm ? "rgba(255,255,255,0.05)" : "linear-gradient(135deg, #00f5a0, #00d9f5)",
            border: "none", color: showForm ? "rgba(255,255,255,0.5)" : "#030608",
            fontSize: 13, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
          }}>{showForm ? "✕ Cancel" : "+ Add New"}</button>
        </div>
      </div>

      {/* ── STATS OVERVIEW ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12, marginBottom: 24 }}>
        {[
          { label: "Total", val: stats.total, icon: "📋", color: "#fff" },
          { label: "Completed", val: stats.completed, icon: "✅", color: "#00f5a0" },
          { label: "In Progress", val: stats.inprogress, icon: "⏳", color: "#00d9f5" },
          { label: "Planned", val: stats.planned, icon: "📌", color: "#a78bfa" },
        ].map((s) => (
          <div key={s.label} style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 14, padding: "16px 18px", textAlign: "center",
          }}>
            <div style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 24, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Completion bar */}
      {stats.total > 0 && (
        <div style={{ marginBottom: 24, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "16px 20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.5)" }}>Overall Progress</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#00f5a0" }}>{completionPct}% Completed</span>
          </div>
          <div style={{ height: 8, background: "rgba(255,255,255,0.07)", borderRadius: 4, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 4,
              width: `${completionPct}%`,
              background: "linear-gradient(90deg, #00f5a0, #00d9f5)",
              transition: "width 1s ease",
            }}/>
          </div>
        </div>
      )}

      {/* ── SUGGESTED COURSES PANEL ── */}
      {showSuggested && (
        <div style={{
          marginBottom: 24, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 16, padding: "20px 24px",
          animation: "fadeUp 0.3s ease",
        }}>
          <h3 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 16, color: "#00f5a0" }}>
            💡 Recommended Courses
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 10 }}>
            {SUGGESTED.map((s, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "12px 16px", borderRadius: 10,
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#fff", marginBottom: 3 }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>{s.platform} • {s.category}</div>
                </div>
                <button onClick={() => addSuggested(s)} style={{
                  padding: "6px 12px", borderRadius: 8, cursor: "pointer", flexShrink: 0, marginLeft: 10,
                  background: "rgba(0,245,160,0.1)", border: "1px solid rgba(0,245,160,0.2)",
                  color: "#00f5a0", fontSize: 12, fontFamily: "'DM Sans', sans-serif",
                }}>+ Add</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── ADD / EDIT FORM ── */}
      {showForm && (
        <div style={{
          marginBottom: 24, background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(0,245,160,0.2)", borderRadius: 16, padding: "24px",
          animation: "fadeUp 0.3s ease",
        }}>
          <h3 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 20, color: "#00f5a0" }}>
            {editId ? "✏️ Edit Certificate" : "➕ New Certificate"}
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {/* Name */}
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>COURSE / CERTIFICATE NAME *</label>
              <input style={inputStyle} placeholder="e.g. The Web Developer Bootcamp"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            {/* Platform */}
            <div>
              <label style={labelStyle}>PLATFORM</label>
              <select style={inputStyle} value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                {["Coursera","Udemy","YouTube","LinkedIn","edX","freeCodeCamp","Other"].map((p) => (
                  <option key={p} value={p} style={{ background: "#1a1a2e" }}>{p}</option>
                ))}
              </select>
            </div>
            {/* Category */}
            <div>
              <label style={labelStyle}>CATEGORY</label>
              <input style={inputStyle} placeholder="e.g. Web Dev, Data Science"
                value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            {/* Status */}
            <div>
              <label style={labelStyle}>STATUS</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <button key={key} onClick={() => setForm({ ...form, status: key })} style={{
                    padding: "8px 14px", borderRadius: 8, cursor: "pointer",
                    background: form.status === key ? cfg.bg : "rgba(255,255,255,0.03)",
                    border: `1px solid ${form.status === key ? cfg.border : "rgba(255,255,255,0.1)"}`,
                    color: form.status === key ? cfg.color : "rgba(255,255,255,0.4)",
                    fontSize: 13, fontFamily: "'DM Sans', sans-serif",
                  }}>{cfg.icon} {cfg.label}</button>
                ))}
              </div>
            </div>
            {/* Issue Date */}
            <div>
              <label style={labelStyle}>COMPLETION DATE</label>
              <input type="date" style={{ ...inputStyle, colorScheme: "dark" }}
                value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} />
            </div>
            {/* URL */}
            <div>
              <label style={labelStyle}>CERTIFICATE URL</label>
              <input style={inputStyle} placeholder="https://..."
                value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
            </div>
            {/* Credential ID */}
            <div>
              <label style={labelStyle}>CREDENTIAL ID</label>
              <input style={inputStyle} placeholder="ABC123XYZ"
                value={form.credentialId} onChange={(e) => setForm({ ...form, credentialId: e.target.value })} />
            </div>
            {/* Notes */}
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>NOTES (OPTIONAL)</label>
              <textarea style={{ ...inputStyle, resize: "vertical", minHeight: 60 }} placeholder="Key learnings, skills..."
                value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
            <button onClick={handleSubmit} disabled={saving || !form.name.trim()} style={{
              padding: "12px 28px", borderRadius: 10, cursor: "pointer",
              background: "linear-gradient(135deg, #00f5a0, #00d9f5)",
              border: "none", color: "#030608",
              fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 14,
              opacity: (saving || !form.name.trim()) ? 0.6 : 1,
            }}>{saving ? "Saving..." : editId ? "💾 Update" : "💾 Save"}</button>
            <button onClick={() => { setShowForm(false); setEditId(null); setForm(EMPTY_FORM); }} style={{
              padding: "12px 20px", borderRadius: 10, cursor: "pointer",
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif", fontSize: 14,
            }}>Cancel</button>
          </div>
        </div>
      )}

      {/* ── PLATFORM FILTER ── */}
      {certs.length > 0 && (
        <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
          {PLATFORMS.map((p) => (
            <button key={p} onClick={() => setFilter(p)} style={{
              padding: "6px 16px", borderRadius: 20, cursor: "pointer",
              border: filter === p ? "1px solid rgba(0,245,160,0.4)" : "1px solid rgba(255,255,255,0.1)",
              background: filter === p ? "rgba(0,245,160,0.1)" : "rgba(255,255,255,0.03)",
              color: filter === p ? "#00f5a0" : "rgba(255,255,255,0.4)",
              fontSize: 12, fontFamily: "'DM Sans', sans-serif",
              transition: "all 0.2s",
            }}>{p}</button>
          ))}
        </div>
      )}

      {/* ── CERTIFICATES LIST ── */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>📜</div>
          <p style={{ color: "rgba(255,255,255,0.4)", marginBottom: 8, fontSize: 16 }}>
            {certs.length === 0 ? "Abhi koi certificate nahi hai" : "Is platform ka koi certificate nahi"}
          </p>
          <p style={{ color: "rgba(255,255,255,0.25)", fontSize: 13, marginBottom: 24 }}>
            Apni certificates add karo ya suggestions dekho
          </p>
          <button onClick={() => { setShowForm(true); setShowSuggested(false); }} style={{
            padding: "11px 24px", borderRadius: 10, cursor: "pointer",
            background: "linear-gradient(135deg, #00f5a0, #00d9f5)",
            border: "none", color: "#030608",
            fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700,
          }}>+ Pehli Certificate Add Karo</button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map((cert) => {
            const cfg = STATUS_CONFIG[cert.status] || STATUS_CONFIG.planned;
            return (
              <div key={cert.id} style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 14, padding: "18px 22px",
                transition: "all 0.2s",
                borderLeft: `3px solid ${cfg.color}`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: 15, color: "#fff" }}>{cert.name}</span>
                      <span style={{
                        fontSize: 11, padding: "3px 10px", borderRadius: 50,
                        background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color,
                      }}>{cfg.icon} {cfg.label}</span>
                    </div>
                    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>📦 {cert.platform}</span>
                      {cert.category && <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>🏷️ {cert.category}</span>}
                      {cert.issueDate && <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>📅 {cert.issueDate}</span>}
                      {cert.credentialId && <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>🔑 {cert.credentialId}</span>}
                    </div>
                    {cert.notes && (
                      <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginTop: 8, fontStyle: "italic" }}>"{cert.notes}"</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 8, flexShrink: 0, alignItems: "center", flexWrap: "wrap" }}>
                    {/* Quick status toggle */}
                    {Object.entries(STATUS_CONFIG).filter(([k]) => k !== cert.status).map(([key, c]) => (
                      <button key={key} onClick={() => handleStatusChange(cert.id, key)} style={{
                        padding: "5px 11px", borderRadius: 8, cursor: "pointer", fontSize: 11,
                        background: c.bg, border: `1px solid ${c.border}`, color: c.color,
                        fontFamily: "'DM Sans', sans-serif",
                      }}>{c.icon}</button>
                    ))}
                    {cert.url && (
                      <a href={cert.url} target="_blank" rel="noreferrer" style={{
                        padding: "5px 11px", borderRadius: 8, fontSize: 11, textDecoration: "none",
                        background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                        color: "rgba(255,255,255,0.5)",
                      }}>↗</a>
                    )}
                    <button onClick={() => handleEdit(cert)} style={{
                      padding: "5px 11px", borderRadius: 8, cursor: "pointer", fontSize: 11,
                      background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                      color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif",
                    }}>✏️</button>
                    <button onClick={() => setDeleteId(cert.id)} style={{
                      padding: "5px 11px", borderRadius: 8, cursor: "pointer", fontSize: 11,
                      background: "rgba(255,80,80,0.08)", border: "1px solid rgba(255,80,80,0.2)",
                      color: "rgba(255,120,120,0.8)", fontFamily: "'DM Sans', sans-serif",
                    }}>🗑</button>
                  </div>
                </div>

                {/* Delete confirm */}
                {deleteId === cert.id && (
                  <div style={{
                    marginTop: 12, padding: "12px 16px", borderRadius: 10,
                    background: "rgba(255,80,80,0.07)", border: "1px solid rgba(255,80,80,0.2)",
                    display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
                  }}>
                    <span style={{ fontSize: 13, color: "rgba(255,150,150,0.9)", flex: 1 }}>
                      Sure ho? Yeh certificate delete ho jayega.
                    </span>
                    <button onClick={() => handleDelete(cert.id)} style={{
                      padding: "6px 16px", borderRadius: 8, cursor: "pointer",
                      background: "rgba(255,80,80,0.2)", border: "1px solid rgba(255,80,80,0.35)",
                      color: "#ff8080", fontSize: 13, fontFamily: "'DM Sans', sans-serif",
                    }}>Delete</button>
                    <button onClick={() => setDeleteId(null)} style={{
                      padding: "6px 16px", borderRadius: 8, cursor: "pointer",
                      background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                      color: "rgba(255,255,255,0.5)", fontSize: 13, fontFamily: "'DM Sans', sans-serif",
                    }}>Cancel</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  );
}

// Shared styles
const labelStyle = {
  fontSize: 10, fontWeight: 700, letterSpacing: "0.1em",
  color: "rgba(255,255,255,0.35)", display: "block", marginBottom: 7,
};
const inputStyle = {
  width: "100%", boxSizing: "border-box",
  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 10, padding: "10px 14px", color: "#fff",
  fontFamily: "'DM Sans', sans-serif", fontSize: 14, outline: "none",
};