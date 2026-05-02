// src/components/JobFinder.jsx
// PathAI — Advanced Job/Internship Finder

import { useState, useMemo } from "react";

// ── MOCK JOB DATA ──
const MOCK_JOBS = [
  // Software Developer
  { id:1,  title:"Frontend Developer",        company:"Razorpay",        logo:"💳", location:"Bangalore",  type:"Job",        experience:"1-2yr", salary:"8-14 LPA",    skills:["React","JavaScript","CSS","TypeScript"],  source:"LinkedIn",    url:"https://linkedin.com/jobs", tags:["Fast Growth","Remote Friendly","Great Culture"], description:"Build next-gen payment UIs with React. Work with top engineers.", featured:true  },
  { id:2,  title:"React Developer Intern",    company:"Zepto",           logo:"🛒", location:"Mumbai",     type:"Internship", experience:"Fresher",salary:"25-35k/mo",   skills:["React","JavaScript","REST API"],           source:"Internshala", url:"https://internshala.com",   tags:["Stipend","Certificate","PPO Chance"],            description:"Work on live product features for India's fastest delivery app.", featured:true  },
  { id:3,  title:"Full Stack Developer",      company:"CRED",            logo:"💎", location:"Bangalore",  type:"Job",        experience:"1-2yr", salary:"12-20 LPA",   skills:["Node.js","React","MongoDB","AWS"],         source:"Naukri",      url:"https://naukri.com",        tags:["Top Startup","ESOPs","Flexible Hours"],          description:"End-to-end ownership of features for India's premium credit app.", featured:false },
  { id:4,  title:"ML Engineer Intern",        company:"Lenskart",        logo:"👓", location:"Remote",     type:"Internship", experience:"Fresher",salary:"20-30k/mo",   skills:["Python","TensorFlow","ML","Data Analysis"], source:"Wellfound",   url:"https://wellfound.com",     tags:["Remote","AI/ML","Certificate"],                  description:"Build recommendation systems for India's #1 eyewear brand.", featured:false },
  { id:5,  title:"UI/UX Designer",            company:"Meesho",          logo:"🛍️", location:"Bangalore",  type:"Job",        experience:"Fresher",salary:"6-10 LPA",    skills:["Figma","UI Design","User Research","Prototyping"], source:"LinkedIn", url:"https://linkedin.com/jobs", tags:["Design Forward","Great Team","Learning Budget"], description:"Design experiences for 100M+ Meesho users.", featured:true  },
  { id:6,  title:"Data Science Intern",       company:"Swiggy",          logo:"🍔", location:"Bangalore",  type:"Internship", experience:"Fresher",salary:"30-40k/mo",   skills:["Python","SQL","Pandas","Machine Learning"], source:"Internshala", url:"https://internshala.com",   tags:["Free Food","PPO","Great Mentor"],                description:"Analyze food delivery patterns and build prediction models.", featured:false },
  { id:7,  title:"Backend Engineer",          company:"PhonePe",         logo:"📱", location:"Bangalore",  type:"Job",        experience:"1-2yr", salary:"10-18 LPA",   skills:["Java","Spring Boot","MySQL","Kafka"],      source:"Naukri",      url:"https://naukri.com",        tags:["Fintech","High Scale","ESOPs"],                  description:"Build APIs handling millions of transactions daily.", featured:false },
  { id:8,  title:"Android Developer",         company:"ShareChat",       logo:"💬", location:"Remote",     type:"Job",        experience:"1-2yr", salary:"8-15 LPA",    skills:["Kotlin","Android","REST API","Firebase"],  source:"LinkedIn",    url:"https://linkedin.com/jobs", tags:["Remote","Social Media","Flexible"],               description:"Build features for India's largest regional social platform.", featured:false },
  { id:9,  title:"DevOps Engineer Intern",    company:"Freshworks",      logo:"🌟", location:"Chennai",    type:"Internship", experience:"Fresher",salary:"20-25k/mo",   skills:["Docker","AWS","Linux","CI/CD"],            source:"Wellfound",   url:"https://wellfound.com",     tags:["Global Company","Certificate","Learning"],       description:"Automate infrastructure for SaaS products used globally.", featured:false },
  { id:10, title:"Product Manager",           company:"Ola",             logo:"🚗", location:"Bangalore",  type:"Job",        experience:"3+yr",  salary:"18-30 LPA",   skills:["Product Strategy","Analytics","Roadmap","SQL"], source:"LinkedIn", url:"https://linkedin.com/jobs", tags:["Leadership","High Impact","ESOPs"],              description:"Own product roadmap for Ola's electric vehicle platform.", featured:true  },
  { id:11, title:"Content & Growth Intern",   company:"Unacademy",       logo:"📚", location:"Remote",     type:"Internship", experience:"Fresher",salary:"10-15k/mo",   skills:["Content Writing","SEO","Social Media","Analytics"], source:"Internshala", url:"https://internshala.com", tags:["Remote","EdTech","Creative"],                   description:"Create engaging content for India's leading ed-tech platform.", featured:false },
  { id:12, title:"Cloud Engineer",            company:"Infosys",         logo:"🏢", location:"Multiple",   type:"Job",        experience:"Fresher",salary:"4-6 LPA",     skills:["AWS","Azure","Python","Linux"],            source:"Naukri",      url:"https://naukri.com",        tags:["Job Security","Training","Multiple Locations"],  description:"Work on enterprise cloud solutions for global clients.", featured:false },
  { id:13, title:"iOS Developer",             company:"Groww",           logo:"📈", location:"Bangalore",  type:"Job",        experience:"1-2yr", salary:"10-18 LPA",   skills:["Swift","iOS","Xcode","REST API"],          source:"LinkedIn",    url:"https://linkedin.com/jobs", tags:["Fintech","Fast Growth","Great Culture"],         description:"Build iOS app for 10M+ retail investors on Groww.", featured:false },
  { id:14, title:"Cybersecurity Intern",      company:"Paytm",           logo:"💰", location:"Noida",      type:"Internship", experience:"Fresher",salary:"15-25k/mo",   skills:["Network Security","Python","Ethical Hacking","Linux"], source:"Internshala", url:"https://internshala.com", tags:["Fintech","Certificate","PPO Chance"],          description:"Help secure payment systems for India's leading fintech.", featured:false },
  { id:15, title:"Graphic Designer Intern",   company:"Zomato",          logo:"🍕", location:"Remote",     type:"Internship", experience:"Fresher",salary:"12-18k/mo",   skills:["Photoshop","Illustrator","Figma","Canva"],  source:"Internshala", url:"https://internshala.com",  tags:["Remote","Creative","Brand Work"],                description:"Design viral marketing creatives for Zomato's social channels.", featured:false },
  { id:16, title:"Blockchain Developer",      company:"Polygon",         logo:"🔷", location:"Remote",     type:"Job",        experience:"1-2yr", salary:"15-25 LPA",   skills:["Solidity","Ethereum","Web3.js","JavaScript"], source:"Wellfound",  url:"https://wellfound.com",     tags:["Web3","Remote","Global Team","Crypto"],          description:"Build DeFi protocols on Polygon's layer-2 blockchain.", featured:true  },
  { id:17, title:"QA Engineer",               company:"BrowserStack",    logo:"🧪", location:"Mumbai",     type:"Job",        experience:"Fresher",salary:"5-8 LPA",     skills:["Selenium","Java","Test Automation","JIRA"], source:"Naukri",      url:"https://naukri.com",        tags:["Remote Friendly","Work-Life Balance","Learning"], description:"Ensure quality for a platform used by 50,000+ companies.", featured:false },
  { id:18, title:"Data Analyst Intern",       company:"Urban Company",   logo:"🔧", location:"Gurugram",   type:"Internship", experience:"Fresher",salary:"20-28k/mo",   skills:["Excel","SQL","Python","Power BI"],         source:"Internshala", url:"https://internshala.com",   tags:["Stipend","PPO","Real Projects"],                description:"Analyze service delivery data to improve customer experience.", featured:false },
];

const SALARY_INSIGHTS = [
  { role:"Frontend Developer",  fresher:"4-8 LPA",   mid:"10-18 LPA", senior:"20-40 LPA",  trend:"↑ 18%", hot:true  },
  { role:"Data Scientist",      fresher:"6-10 LPA",  mid:"12-22 LPA", senior:"25-50 LPA",  trend:"↑ 24%", hot:true  },
  { role:"UI/UX Designer",      fresher:"4-7 LPA",   mid:"8-15 LPA",  senior:"16-30 LPA",  trend:"↑ 12%", hot:false },
  { role:"DevOps Engineer",     fresher:"5-9 LPA",   mid:"12-20 LPA", senior:"22-45 LPA",  trend:"↑ 21%", hot:true  },
  { role:"Product Manager",     fresher:"8-12 LPA",  mid:"15-25 LPA", senior:"30-60 LPA",  trend:"↑ 15%", hot:false },
  { role:"Blockchain Dev",      fresher:"8-14 LPA",  mid:"18-30 LPA", senior:"35-70 LPA",  trend:"↑ 32%", hot:true  },
];

const SOURCES = [
  { name:"LinkedIn",    icon:"💼", color:"#0077b5", url:"https://linkedin.com/jobs",       desc:"Best for networking + jobs" },
  { name:"Internshala", icon:"🎓", color:"#00a0dc", url:"https://internshala.com",         desc:"Best for internships" },
  { name:"Naukri",      icon:"📋", color:"#ff7555", url:"https://naukri.com",              desc:"Largest Indian job portal" },
  { name:"Wellfound",   icon:"🚀", color:"#f7c59f", url:"https://wellfound.com",           desc:"Best for startups" },
  { name:"Unstop",      icon:"⭐", color:"#6c63ff", url:"https://unstop.com",              desc:"Competitions + internships" },
  { name:"Indeed",      icon:"🔍", color:"#2164f3", url:"https://indeed.co.in",            desc:"Global jobs + India" },
];

const KANBAN_COLS = [
  { id:"wishlist",   label:"Wishlist",   icon:"🔖", color:"#94a3b8" },
  { id:"applied",    label:"Applied",    icon:"📤", color:"#00d9f5" },
  { id:"screening",  label:"Screening",  icon:"📞", color:"#fbbf24" },
  { id:"interview",  label:"Interview",  icon:"🎤", color:"#a78bfa" },
  { id:"offer",      label:"Offer! 🎉",  icon:"✅", color:"#00f5a0" },
  { id:"rejected",   label:"Rejected",   icon:"❌", color:"#f87171" },
];

// ── SKILL MATCH ──
function matchScore(jobSkills, userSkills) {
  if (!userSkills?.length) return 0;
  const matched = jobSkills.filter(s => userSkills.some(u => u.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(u.toLowerCase())));
  return Math.round((matched.length / jobSkills.length) * 100);
}

// ── JOB CARD ──
function JobCard({ job, userSkills, saved, onSave, onTrack, trackStatus }) {
  const [expanded, setExpanded] = useState(false);
  const score = matchScore(job.skills, userSkills);
  const scoreColor = score >= 70 ? "#00f5a0" : score >= 40 ? "#fbbf24" : "#f87171";

  return (
    <div style={{
      background: job.featured ? "rgba(0,245,160,0.04)" : "rgba(255,255,255,0.03)",
      border:`1px solid ${job.featured ? "rgba(0,245,160,0.15)" : "rgba(255,255,255,0.08)"}`,
      borderRadius:16, padding:20, transition:"all 0.3s", cursor:"pointer",
      position:"relative", overflow:"hidden",
    }} onClick={() => setExpanded(e => !e)}>

      {job.featured && (
        <div style={{
          position:"absolute", top:0, right:0,
          background:"linear-gradient(135deg,#00f5a0,#00d9f5)",
          color:"#030608", fontSize:10, fontWeight:800,
          padding:"3px 12px", borderBottomLeftRadius:10,
        }}>⭐ FEATURED</div>
      )}

      <div style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
        {/* Logo */}
        <div style={{
          width:48, height:48, borderRadius:14, flexShrink:0,
          background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
          display:"flex", alignItems:"center", justifyContent:"center", fontSize:24,
        }}>{job.logo}</div>

        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:8, flexWrap:"wrap" }}>
            <div>
              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:16, marginBottom:2 }}>
                {job.title}
              </div>
              <div style={{ fontSize:13, color:"rgba(255,255,255,0.5)" }}>
                {job.company} • {job.location}
              </div>
            </div>
            {/* Match score */}
            <div style={{
              padding:"4px 10px", borderRadius:20, fontSize:12, fontWeight:700,
              background:`${scoreColor}15`, border:`1px solid ${scoreColor}44`,
              color:scoreColor, flexShrink:0,
            }}>{score}% match</div>
          </div>

          <div style={{ display:"flex", gap:8, marginTop:10, flexWrap:"wrap", alignItems:"center" }}>
            <span style={{
              padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700,
              background: job.type==="Internship" ? "rgba(0,217,245,0.1)" : "rgba(0,245,160,0.1)",
              color: job.type==="Internship" ? "#00d9f5" : "#00f5a0",
              border:`1px solid ${job.type==="Internship" ? "rgba(0,217,245,0.2)" : "rgba(0,245,160,0.2)"}`,
            }}>{job.type}</span>
            <span style={{ fontSize:12, color:"rgba(255,255,255,0.4)" }}>💰 {job.salary}</span>
            <span style={{ fontSize:12, color:"rgba(255,255,255,0.4)" }}>🎓 {job.experience}</span>
            <span style={{
              fontSize:11, padding:"2px 8px", borderRadius:10,
              background:"rgba(255,255,255,0.05)", color:"rgba(255,255,255,0.4)",
            }}>{job.source}</span>
          </div>
        </div>
      </div>

      {/* Expanded */}
      {expanded && (
        <div style={{ marginTop:16, paddingTop:16, borderTop:"1px solid rgba(255,255,255,0.07)" }}
          onClick={e => e.stopPropagation()}>
          <p style={{ fontSize:13, color:"rgba(255,255,255,0.55)", lineHeight:1.6, marginBottom:14 }}>
            {job.description}
          </p>

          {/* Skills */}
          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", fontWeight:700, letterSpacing:"0.1em", marginBottom:8 }}>SKILLS REQUIRED</div>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              {job.skills.map((s,i) => {
                const matched = userSkills?.some(u => u.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(u.toLowerCase()));
                return (
                  <span key={i} style={{
                    padding:"4px 12px", borderRadius:20, fontSize:12,
                    background: matched ? "rgba(0,245,160,0.12)" : "rgba(255,255,255,0.05)",
                    border:`1px solid ${matched ? "rgba(0,245,160,0.3)" : "rgba(255,255,255,0.08)"}`,
                    color: matched ? "#00f5a0" : "rgba(255,255,255,0.5)",
                  }}>{matched ? "✓ " : ""}{s}</span>
                );
              })}
            </div>
          </div>

          {/* Tags */}
          <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:16 }}>
            {job.tags.map((t,i) => (
              <span key={i} style={{ padding:"3px 10px", borderRadius:20, fontSize:11, background:"rgba(255,255,255,0.04)", color:"rgba(255,255,255,0.4)", border:"1px solid rgba(255,255,255,0.07)" }}>
                {t}
              </span>
            ))}
          </div>

          {/* Actions */}
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            <a href={job.url} target="_blank" rel="noreferrer" style={{
              padding:"10px 24px", borderRadius:12,
              background:"linear-gradient(135deg,#00f5a0,#00d9f5)",
              color:"#030608", border:"none", cursor:"pointer",
              fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:14,
              textDecoration:"none", display:"inline-flex", alignItems:"center", gap:6,
            }}>Apply Now ↗</a>
            <button onClick={() => onSave(job.id)} style={{
              padding:"10px 18px", borderRadius:12, cursor:"pointer",
              background: saved ? "rgba(251,191,36,0.1)" : "rgba(255,255,255,0.05)",
              border:`1px solid ${saved ? "rgba(251,191,36,0.3)" : "rgba(255,255,255,0.1)"}`,
              color: saved ? "#fbbf24" : "rgba(255,255,255,0.5)", fontSize:14,
            }}>{saved ? "🔖 Saved" : "🔖 Save"}</button>
            <select value={trackStatus||""} onChange={e => onTrack(job.id, e.target.value)}
              style={{
                padding:"10px 14px", borderRadius:12,
                background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)",
                color:"rgba(255,255,255,0.6)", fontSize:13, cursor:"pointer", outline:"none",
              }}>
              <option value="">+ Track Status</option>
              {KANBAN_COLS.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

// ── KANBAN CARD ──
function KanbanCard({ job, onMove, onNote, note }) {
  const [showNote, setShowNote] = useState(false);
  const [noteText, setNoteText] = useState(note || "");
  return (
    <div style={{
      background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)",
      borderRadius:12, padding:14, marginBottom:8,
    }}>
      <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:8 }}>
        <span style={{ fontSize:20 }}>{job.logo}</span>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:13, fontWeight:600, color:"#fff", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{job.title}</div>
          <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>{job.company}</div>
        </div>
      </div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
        <button onClick={() => setShowNote(s=>!s)} style={{
          padding:"3px 8px", borderRadius:8, fontSize:11, cursor:"pointer",
          background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)",
          color:"rgba(255,255,255,0.5)",
        }}>📝 Note</button>
        <select onChange={e => onMove(job.id, e.target.value)} defaultValue=""
          style={{
            padding:"3px 8px", borderRadius:8, fontSize:11,
            background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)",
            color:"rgba(255,255,255,0.5)", cursor:"pointer", outline:"none",
          }}>
          <option value="">Move →</option>
          {KANBAN_COLS.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
        </select>
      </div>
      {showNote && (
        <div style={{ marginTop:8 }}>
          <textarea value={noteText} onChange={e=>setNoteText(e.target.value)}
            onBlur={()=>onNote(job.id, noteText)}
            placeholder="Add notes..."
            style={{
              width:"100%", background:"rgba(255,255,255,0.04)",
              border:"1px solid rgba(255,255,255,0.1)", borderRadius:8,
              padding:"8px 10px", color:"#fff", fontSize:12,
              resize:"vertical", minHeight:60, outline:"none",
              fontFamily:"'DM Sans',sans-serif", boxSizing:"border-box",
            }}/>
        </div>
      )}
    </div>
  );
}

// ── MAIN COMPONENT ──
export default function JobFinder({ userData }) {
  const userSkills = userData?.skills || [];
  const userGoal   = userData?.goal   || "";

  // Tabs
  const [tab, setTab] = useState("browse");

  // Filters
  const [search,     setSearch]     = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [expFilter,  setExpFilter]  = useState("All");
  const [locFilter,  setLocFilter]  = useState("All");
  const [srcFilter,  setSrcFilter]  = useState("All");
  const [sortBy,     setSortBy]     = useState("match");

  // Saved & tracked
  const [saved,   setSaved]   = useState(new Set());
  const [tracked, setTracked] = useState({}); // jobId → colId
  const [notes,   setNotes]   = useState({});  // jobId → note

  // Alert
  const [alertRole, setAlertRole]   = useState("");
  const [alerts,    setAlerts]      = useState([]);
  const [alertSet,  setAlertSet]    = useState(false);

  // Filtered + sorted jobs
  const jobs = useMemo(() => {
    let list = MOCK_JOBS.filter(j => {
      const q = search.toLowerCase();
      const matchSearch = !q || j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q) || j.skills.some(s=>s.toLowerCase().includes(q));
      const matchType   = typeFilter==="All" || j.type===typeFilter;
      const matchExp    = expFilter==="All"  || j.experience===expFilter;
      const matchLoc    = locFilter==="All"  || j.location===locFilter;
      const matchSrc    = srcFilter==="All"  || j.source===srcFilter;
      return matchSearch && matchType && matchExp && matchLoc && matchSrc;
    });

    if (sortBy==="match")    list.sort((a,b) => matchScore(b.skills,userSkills) - matchScore(a.skills,userSkills));
    if (sortBy==="featured") list.sort((a,b) => (b.featured?1:0)-(a.featured?1:0));
    if (sortBy==="salary")   list.sort((a,b) => parseInt(b.salary)-parseInt(a.salary));

    return list;
  }, [search, typeFilter, expFilter, locFilter, srcFilter, sortBy, userSkills]);

  // AI Recommendations — top match jobs
  const recommended = useMemo(() => {
    return [...MOCK_JOBS]
      .map(j => ({ ...j, score: matchScore(j.skills, userSkills) }))
      .sort((a,b) => b.score - a.score)
      .slice(0, 4);
  }, [userSkills]);

  // Kanban data
  const kanbanData = useMemo(() => {
    const cols = {};
    KANBAN_COLS.forEach(c => { cols[c.id] = []; });
    Object.entries(tracked).forEach(([jobId, colId]) => {
      const job = MOCK_JOBS.find(j => j.id === parseInt(jobId));
      if (job && cols[colId]) cols[colId].push(job);
    });
    return cols;
  }, [tracked]);

  const totalTracked  = Object.values(tracked).length;
  const totalSaved    = saved.size;
  const offerCount    = Object.values(tracked).filter(v=>v==="offer").length;

  const handleSave  = id => setSaved(s => { const n=new Set(s); n.has(id)?n.delete(id):n.add(id); return n; });
  const handleTrack = (id, col) => { if (col) setTracked(t => ({ ...t, [id]:col })); };
  const handleMove  = (id, col) => { if (col) setTracked(t => ({ ...t, [id]:col })); };
  const handleNote  = (id, note) => setNotes(n => ({ ...n, [id]:note }));
  const handleAlert = () => { if (!alertRole.trim()) return; setAlerts(a=>[...a,alertRole.trim()]); setAlertRole(""); setAlertSet(true); setTimeout(()=>setAlertSet(false),3000); };

  const TABS = [
    { id:"browse",  icon:"🔍", label:"Browse Jobs" },
    { id:"ai",      icon:"🤖", label:"AI Picks"    },
    { id:"saved",   icon:"🔖", label:`Saved (${totalSaved})` },
    { id:"tracker", icon:"📊", label:`Tracker (${totalTracked})` },
    { id:"salary",  icon:"💰", label:"Salary Insights" },
    { id:"sources", icon:"🌐", label:"Job Sites"   },
  ];

  const selectStyle = {
    padding:"9px 14px", borderRadius:10, fontSize:13,
    background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)",
    color:"rgba(255,255,255,0.7)", cursor:"pointer", outline:"none",
  };

  return (
    <div>
      <style>{`
        .job-card:hover{border-color:rgba(0,245,160,0.2)!important;transform:translateY(-2px);transition:all 0.25s}
        .src-card:hover{border-color:rgba(0,245,160,0.3)!important;background:rgba(0,245,160,0.05)!important;transform:translateY(-3px);transition:all 0.25s}
        .jtab:hover{color:#fff!important}
      `}</style>

      {/* ── HEADER ── */}
      <div style={{ marginBottom:28 }}>
        <h2 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:28, marginBottom:6 }}>
          Job & Internship Finder 💼
        </h2>
        <p style={{ color:"rgba(255,255,255,0.4)", fontSize:14 }}>
          {userSkills.length>0 ? `${userSkills.length} skills detected — AI match enabled 🤖` : "Profile mein skills add karo better matching ke liye"}
        </p>
      </div>

      {/* ── QUICK STATS ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))", gap:12, marginBottom:24 }}>
        {[
          { icon:"💼", val:MOCK_JOBS.length, label:"Total Jobs",   color:"#00f5a0" },
          { icon:"🔖", val:totalSaved,       label:"Saved",        color:"#fbbf24" },
          { icon:"📊", val:totalTracked,     label:"Tracking",     color:"#00d9f5" },
          { icon:"🎉", val:offerCount,       label:"Offers",       color:"#a78bfa" },
          { icon:"🤖", val:`${recommended[0]?.score||0}%`, label:"Top Match", color:"#fb923c" },
        ].map((s,i) => (
          <div key={i} style={{
            background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)",
            borderRadius:14, padding:"14px 16px", textAlign:"center",
          }}>
            <div style={{ fontSize:22, marginBottom:4 }}>{s.icon}</div>
            <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:22, color:s.color }}>{s.val}</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", marginTop:2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── TABS ── */}
      <div style={{
        display:"flex", gap:4, marginBottom:24, overflowX:"auto",
        background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)",
        borderRadius:14, padding:6,
      }}>
        {TABS.map(t => (
          <button key={t.id} className="jtab" onClick={()=>setTab(t.id)} style={{
            padding:"9px 16px", borderRadius:10, border:"none", cursor:"pointer",
            whiteSpace:"nowrap", fontSize:13, fontWeight:600, transition:"all 0.2s",
            background: tab===t.id ? "rgba(0,245,160,0.12)" : "transparent",
            color: tab===t.id ? "#00f5a0" : "rgba(255,255,255,0.45)",
            borderBottom: tab===t.id ? "2px solid #00f5a0" : "2px solid transparent",
          }}>{t.icon} {t.label}</button>
        ))}
      </div>

      {/* ── BROWSE ── */}
      {tab==="browse" && (
        <div>
          {/* Search + Filters */}
          <div style={{
            background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)",
            borderRadius:16, padding:20, marginBottom:20,
          }}>
            <input placeholder="🔍  Role, company ya skill search karo..."
              value={search} onChange={e=>setSearch(e.target.value)}
              style={{
                width:"100%", background:"rgba(255,255,255,0.04)",
                border:"1px solid rgba(255,255,255,0.1)", borderRadius:12,
                padding:"12px 16px", color:"#fff", fontSize:14, outline:"none",
                fontFamily:"'DM Sans',sans-serif", boxSizing:"border-box", marginBottom:14,
              }}/>
            <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
              <select value={typeFilter} onChange={e=>setTypeFilter(e.target.value)} style={selectStyle}>
                {["All","Job","Internship"].map(v=><option key={v}>{v}</option>)}
              </select>
              <select value={expFilter}  onChange={e=>setExpFilter(e.target.value)}  style={selectStyle}>
                {["All","Fresher","1-2yr","3+yr"].map(v=><option key={v}>{v}</option>)}
              </select>
              <select value={locFilter}  onChange={e=>setLocFilter(e.target.value)}  style={selectStyle}>
                {["All","Remote","Bangalore","Mumbai","Delhi","Noida","Gurugram","Chennai","Multiple"].map(v=><option key={v}>{v}</option>)}
              </select>
              <select value={srcFilter}  onChange={e=>setSrcFilter(e.target.value)}  style={selectStyle}>
                {["All","LinkedIn","Internshala","Naukri","Wellfound"].map(v=><option key={v}>{v}</option>)}
              </select>
              <select value={sortBy} onChange={e=>setSortBy(e.target.value)} style={{...selectStyle, color:"#00f5a0", borderColor:"rgba(0,245,160,0.2)"}}>
                <option value="match">🤖 Best Match</option>
                <option value="featured">⭐ Featured</option>
                <option value="salary">💰 Salary</option>
              </select>
              <button onClick={()=>{setSearch("");setTypeFilter("All");setExpFilter("All");setLocFilter("All");setSrcFilter("All");}} style={{
                padding:"9px 16px", borderRadius:10, fontSize:13,
                background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)",
                color:"rgba(255,255,255,0.4)", cursor:"pointer",
              }}>✕ Reset</button>
            </div>
          </div>

          {/* Job Alert */}
          <div style={{
            background:"rgba(0,245,160,0.04)", border:"1px solid rgba(0,245,160,0.15)",
            borderRadius:14, padding:16, marginBottom:20,
            display:"flex", gap:10, alignItems:"center", flexWrap:"wrap",
          }}>
            <span style={{ fontSize:20 }}>🔔</span>
            <div style={{ flex:1, minWidth:200 }}>
              <div style={{ fontSize:13, fontWeight:700, color:"#00f5a0", marginBottom:2 }}>Job Alerts Set Karo</div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.4)" }}>Naye jobs ki notification pao</div>
            </div>
            <input placeholder="Role (e.g. React Developer)"
              value={alertRole} onChange={e=>setAlertRole(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&handleAlert()}
              style={{
                padding:"8px 14px", borderRadius:10, fontSize:13,
                background:"rgba(255,255,255,0.06)", border:"1px solid rgba(0,245,160,0.2)",
                color:"#fff", outline:"none", minWidth:200, fontFamily:"'DM Sans',sans-serif",
              }}/>
            <button onClick={handleAlert} style={{
              padding:"8px 18px", borderRadius:10, fontSize:13, fontWeight:700,
              background:"linear-gradient(135deg,#00f5a0,#00d9f5)",
              color:"#030608", border:"none", cursor:"pointer",
            }}>Set Alert</button>
            {alertSet && <span style={{ fontSize:12, color:"#00f5a0" }}>✅ Alert set!</span>}
          </div>

          {alerts.length > 0 && (
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
              {alerts.map((a,i) => (
                <span key={i} style={{
                  padding:"4px 12px", borderRadius:20, fontSize:12,
                  background:"rgba(0,245,160,0.08)", border:"1px solid rgba(0,245,160,0.2)",
                  color:"#00f5a0", display:"flex", alignItems:"center", gap:6,
                }}>
                  🔔 {a}
                  <button onClick={()=>setAlerts(al=>al.filter((_,j)=>j!==i))} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.4)", cursor:"pointer", fontSize:14, padding:0 }}>×</button>
                </span>
              ))}
            </div>
          )}

          {/* Results count */}
          <div style={{ fontSize:13, color:"rgba(255,255,255,0.4)", marginBottom:14 }}>
            {jobs.length} jobs mili — sorted by <span style={{ color:"#00f5a0" }}>{sortBy==="match"?"AI Match":sortBy==="featured"?"Featured":"Salary"}</span>
          </div>

          {/* Job List */}
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {jobs.map(job => (
              <div key={job.id} className="job-card">
                <JobCard
                  job={job} userSkills={userSkills}
                  saved={saved.has(job.id)}
                  onSave={handleSave}
                  onTrack={handleTrack}
                  trackStatus={tracked[job.id]}
                />
              </div>
            ))}
            {jobs.length===0 && (
              <div style={{ textAlign:"center", padding:"60px 0", color:"rgba(255,255,255,0.3)" }}>
                <div style={{ fontSize:48, marginBottom:12 }}>🔍</div>
                Koi job nahi mili — filters reset karo
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── AI PICKS ── */}
      {tab==="ai" && (
        <div>
          <div style={{
            background:"rgba(0,245,160,0.05)", border:"1px solid rgba(0,245,160,0.15)",
            borderRadius:16, padding:20, marginBottom:24,
            display:"flex", gap:14, alignItems:"center",
          }}>
            <span style={{ fontSize:36 }}>🤖</span>
            <div>
              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:18, color:"#00f5a0", marginBottom:4 }}>
                AI Recommendations
              </div>
              <div style={{ fontSize:13, color:"rgba(255,255,255,0.5)" }}>
                {userSkills.length>0
                  ? `Tumhari ${userSkills.length} skills (${userSkills.slice(0,3).join(", ")}...) ke basis pe top matches`
                  : "Profile mein skills add karo — better recommendations milegi!"}
              </div>
            </div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {recommended.map((job,i) => (
              <div key={job.id} style={{ position:"relative" }}>
                <div style={{
                  position:"absolute", left:-12, top:"50%", transform:"translateY(-50%)",
                  width:24, height:24, borderRadius:"50%",
                  background:"linear-gradient(135deg,#00f5a0,#00d9f5)",
                  color:"#030608", fontFamily:"'Bricolage Grotesque',sans-serif",
                  fontWeight:800, fontSize:12,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  zIndex:1,
                }}>#{i+1}</div>
                <div style={{ marginLeft:20 }} className="job-card">
                  <JobCard job={job} userSkills={userSkills} saved={saved.has(job.id)} onSave={handleSave} onTrack={handleTrack} trackStatus={tracked[job.id]}/>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SAVED ── */}
      {tab==="saved" && (
        <div>
          {saved.size > 0 ? (
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {MOCK_JOBS.filter(j=>saved.has(j.id)).map(job=>(
                <div key={job.id} className="job-card">
                  <JobCard job={job} userSkills={userSkills} saved={true} onSave={handleSave} onTrack={handleTrack} trackStatus={tracked[job.id]}/>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign:"center", padding:"80px 0", color:"rgba(255,255,255,0.3)" }}>
              <div style={{ fontSize:64, marginBottom:16 }}>🔖</div>
              <div style={{ fontSize:16, marginBottom:8 }}>Koi saved job nahi</div>
              <div style={{ fontSize:13 }}>Browse mein jaao aur jobs save karo</div>
            </div>
          )}
        </div>
      )}

      {/* ── KANBAN TRACKER ── */}
      {tab==="tracker" && (
        <div>
          <div style={{ fontSize:13, color:"rgba(255,255,255,0.4)", marginBottom:20 }}>
            Application status track karo — drag or use "Move →" button
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:14, overflowX:"auto" }}>
            {KANBAN_COLS.map(col => (
              <div key={col.id} style={{
                background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.07)",
                borderRadius:16, padding:14, minWidth:180,
              }}>
                <div style={{
                  display:"flex", alignItems:"center", justifyContent:"space-between",
                  marginBottom:14, paddingBottom:10,
                  borderBottom:`2px solid ${col.color}33`,
                }}>
                  <span style={{ fontSize:13, fontWeight:700, color:col.color }}>
                    {col.icon} {col.label}
                  </span>
                  <span style={{
                    width:22, height:22, borderRadius:"50%",
                    background:`${col.color}22`, color:col.color,
                    fontSize:11, fontWeight:800,
                    display:"flex", alignItems:"center", justifyContent:"center",
                  }}>{kanbanData[col.id]?.length||0}</span>
                </div>
                {kanbanData[col.id]?.length > 0 ? (
                  kanbanData[col.id].map(job => (
                    <KanbanCard key={job.id} job={job} onMove={handleMove} onNote={handleNote} note={notes[job.id]}/>
                  ))
                ) : (
                  <div style={{ textAlign:"center", padding:"24px 0", color:"rgba(255,255,255,0.2)", fontSize:12 }}>
                    Empty
                  </div>
                )}
              </div>
            ))}
          </div>
          {totalTracked===0 && (
            <div style={{ textAlign:"center", marginTop:40, color:"rgba(255,255,255,0.3)" }}>
              <div style={{ fontSize:48, marginBottom:12 }}>📊</div>
              Browse tab mein jaao, job expand karo aur "Track Status" select karo
            </div>
          )}
        </div>
      )}

      {/* ── SALARY INSIGHTS ── */}
      {tab==="salary" && (
        <div>
          <div style={{
            background:"rgba(0,245,160,0.04)", border:"1px solid rgba(0,245,160,0.15)",
            borderRadius:16, padding:20, marginBottom:24,
          }}>
            <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:18, marginBottom:4 }}>
              💰 India Tech Salary Insights 2025
            </div>
            <div style={{ fontSize:13, color:"rgba(255,255,255,0.5)" }}>
              Latest market data — freshers se senior tak
            </div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {SALARY_INSIGHTS.map((s,i) => (
              <div key={i} style={{
                background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)",
                borderRadius:16, padding:20,
              }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16, flexWrap:"wrap", gap:8 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:17 }}>{s.role}</div>
                    {s.hot && <span style={{ padding:"2px 10px", borderRadius:20, fontSize:11, background:"rgba(251,146,60,0.15)", color:"#fb923c", border:"1px solid rgba(251,146,60,0.3)" }}>🔥 Hot</span>}
                  </div>
                  <span style={{ fontSize:14, fontWeight:700, color:"#00f5a0" }}>{s.trend} YoY</span>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
                  {[
                    { label:"Fresher (0-1yr)", val:s.fresher, color:"#94a3b8" },
                    { label:"Mid (2-4yr)",     val:s.mid,     color:"#00d9f5" },
                    { label:"Senior (5+yr)",   val:s.senior,  color:"#00f5a0" },
                  ].map((l,j) => (
                    <div key={j} style={{
                      padding:"12px 14px", borderRadius:12, textAlign:"center",
                      background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)",
                    }}>
                      <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", marginBottom:6 }}>{l.label}</div>
                      <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:15, color:l.color }}>{l.val}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── JOB SITES ── */}
      {tab==="sources" && (
        <div>
          <div style={{ fontSize:13, color:"rgba(255,255,255,0.4)", marginBottom:20 }}>
            Top job sites — ek click mein open karo
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:16 }}>
            {SOURCES.map((src,i) => (
              <a key={i} href={src.url} target="_blank" rel="noreferrer" className="src-card" style={{
                display:"block", padding:24, borderRadius:18, textDecoration:"none",
                background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)",
                transition:"all 0.25s",
              }}>
                <div style={{ fontSize:40, marginBottom:14 }}>{src.icon}</div>
                <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:18, color:"#fff", marginBottom:6 }}>
                  {src.name}
                </div>
                <div style={{ fontSize:13, color:"rgba(255,255,255,0.45)", marginBottom:16, lineHeight:1.5 }}>{src.desc}</div>
                <div style={{
                  display:"inline-flex", alignItems:"center", gap:6,
                  padding:"8px 18px", borderRadius:10,
                  background:"linear-gradient(135deg,#00f5a0,#00d9f5)",
                  color:"#030608", fontFamily:"'Bricolage Grotesque',sans-serif",
                  fontWeight:700, fontSize:13,
                }}>Visit ↗</div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}