import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, updateDoc } from "firebase/firestore";
import { db, auth } from "../../firebase";

const questions = [
  {
    id: 1,
    question: "Tumhara main career goal kya hai?",
    options: [
      "💻 Software Developer / Engineer",
      "📊 Data Science / AI / ML",
      "🎨 UI/UX Designer",
      "📱 Mobile App Developer",
      "🚀 Startup / Entrepreneur",
      "🏛️ Government Job / UPSC",
    ],
  },
  {
    id: 2,
    question: "Abhi tumhari coding skill kaisi hai?",
    options: [
      "🔰 Bilkul beginner hoon",
      "📚 Basics pata hain",
      "⚡ Intermediate level",
      "🔥 Advanced developer hoon",
    ],
  },
  {
    id: 3,
    question: "Kitna time de sakte ho daily?",
    options: [
      "⏰ 1 ghanta",
      "⏰ 2-3 ghante",
      "⏰ 4-5 ghante",
      "⏰ Full time (6+ ghante)",
    ],
  },
  {
    id: 4,
    question: "Kaunsa cheez tumhe sabse zyada motivate karta hai?",
    options: [
      "💰 Achhi salary / package",
      "🌍 Duniya mein kuch change karna",
      "🎯 Challenging problems solve karna",
      "🤝 Log-logo ke saath kaam karna",
      "🎨 Creative cheezein banana",
    ],
  },
  {
    id: 5,
    question: "Kitne months mein job ready hona chahte ho?",
    options: [
      "🚀 3 months mein",
      "📅 6 months mein",
      "📆 1 saal mein",
      "🎓 2+ saal (abhi student hoon)",
    ],
  },
];

function generateLearningPath(answers) {
  const goal = answers[0] || "";
  const level = answers[1] || "";
  const time = answers[2] || "";
  const timeline = answers[4] || "";

  const isBeginnerLevel = level.includes("Bilkul") || level.includes("Basics");
  const isAdvanced = level.includes("Advanced");
  const isFastTrack = timeline.includes("3 months");

  let phases = [];

  if (goal.includes("Software") || goal.includes("Developer")) {
    phases = [
      {
        phase: 1,
        title: "Foundation",
        duration: isBeginnerLevel ? "4 weeks" : "1 week",
        topics: ["HTML & CSS basics", "JavaScript fundamentals", "Git & GitHub"],
        milestone: "Pehli website banao",
        resources: [
          { name: "freeCodeCamp HTML/CSS", type: "Free Course", url: "https://freecodecamp.org" },
          { name: "JavaScript.info", type: "Free Guide", url: "https://javascript.info" },
          { name: "Git Tutorial - W3Schools", type: "Free", url: "https://w3schools.com/git" },
        ],
      },
      {
        phase: 2,
        title: "React & Frontend",
        duration: "4 weeks",
        topics: ["React.js", "State management", "API integration", "Responsive design"],
        milestone: "Full React project deploy karo",
        resources: [
          { name: "React Official Docs", type: "Free", url: "https://react.dev" },
          { name: "Scrimba React Course", type: "Free", url: "https://scrimba.com/learn/learnreact" },
          { name: "Tailwind CSS Docs", type: "Free", url: "https://tailwindcss.com" },
        ],
      },
      {
        phase: 3,
        title: "Backend & Database",
        duration: "4 weeks",
        topics: ["Node.js & Express", "REST APIs", "MongoDB / Firebase", "Authentication"],
        milestone: "Full-stack app banao",
        resources: [
          { name: "Node.js Crash Course", type: "Free YouTube", url: "https://youtube.com" },
          { name: "MongoDB University", type: "Free", url: "https://university.mongodb.com" },
          { name: "Firebase Docs", type: "Free", url: "https://firebase.google.com/docs" },
        ],
      },
      {
        phase: 4,
        title: "Interview Prep",
        duration: isFastTrack ? "2 weeks" : "3 weeks",
        topics: ["DSA basics", "System design", "Portfolio projects", "Resume & LinkedIn"],
        milestone: "Interview ready ho jao",
        resources: [
          { name: "LeetCode Easy Problems", type: "Free", url: "https://leetcode.com" },
          { name: "NeetCode DSA Roadmap", type: "Free", url: "https://neetcode.io" },
          { name: "GeeksforGeeks", type: "Free", url: "https://geeksforgeeks.org" },
        ],
      },
    ];
  } else if (goal.includes("Data") || goal.includes("AI") || goal.includes("ML")) {
    phases = [
      {
        phase: 1,
        title: "Python & Math Foundation",
        duration: "3 weeks",
        topics: ["Python basics", "NumPy & Pandas", "Statistics basics", "Data visualization"],
        milestone: "Data analysis project banao",
        resources: [
          { name: "Python for Everybody - Coursera", type: "Free Audit", url: "https://coursera.org" },
          { name: "Kaggle Python Course", type: "Free", url: "https://kaggle.com/learn/python" },
          { name: "Khan Academy Statistics", type: "Free", url: "https://khanacademy.org" },
        ],
      },
      {
        phase: 2,
        title: "Machine Learning",
        duration: "5 weeks",
        topics: ["Scikit-learn", "Supervised learning", "Model evaluation", "Feature engineering"],
        milestone: "ML model deploy karo",
        resources: [
          { name: "Andrew Ng ML Course", type: "Free Audit", url: "https://coursera.org" },
          { name: "Kaggle ML Course", type: "Free", url: "https://kaggle.com/learn" },
          { name: "fast.ai", type: "Free", url: "https://fast.ai" },
        ],
      },
      {
        phase: 3,
        title: "Deep Learning & AI",
        duration: "5 weeks",
        topics: ["Neural networks", "TensorFlow/PyTorch", "NLP basics", "Computer Vision"],
        milestone: "Deep learning project complete karo",
        resources: [
          { name: "Deep Learning Specialization", type: "Free Audit", url: "https://coursera.org" },
          { name: "PyTorch Tutorials", type: "Free", url: "https://pytorch.org/tutorials" },
          { name: "Hugging Face Course", type: "Free", url: "https://huggingface.co/course" },
        ],
      },
      {
        phase: 4,
        title: "Portfolio & Jobs",
        duration: "2 weeks",
        topics: ["Kaggle competitions", "GitHub portfolio", "LinkedIn optimization", "Interview prep"],
        milestone: "Data science job apply karo",
        resources: [
          { name: "Kaggle Competitions", type: "Free", url: "https://kaggle.com/competitions" },
          { name: "DataLemur SQL", type: "Free", url: "https://datalemur.com" },
        ],
      },
    ];
  } else if (goal.includes("Designer") || goal.includes("UI")) {
    phases = [
      {
        phase: 1,
        title: "Design Fundamentals",
        duration: "2 weeks",
        topics: ["Color theory", "Typography", "Layout principles", "User psychology"],
        milestone: "Design portfolio shuru karo",
        resources: [
          { name: "Google UX Design Certificate", type: "Free Audit", url: "https://coursera.org" },
          { name: "Figma Basics - YouTube", type: "Free", url: "https://youtube.com" },
          { name: "Canva Design School", type: "Free", url: "https://canva.com/designschool" },
        ],
      },
      {
        phase: 2,
        title: "Figma & Prototyping",
        duration: "4 weeks",
        topics: ["Figma advanced", "Wireframing", "Prototyping", "Design systems"],
        milestone: "3 complete UI designs banao",
        resources: [
          { name: "Figma Official Tutorials", type: "Free", url: "https://help.figma.com" },
          { name: "Dribbble Inspiration", type: "Free", url: "https://dribbble.com" },
          { name: "UI8 Free Resources", type: "Free", url: "https://ui8.net" },
        ],
      },
      {
        phase: 3,
        title: "UX Research & Portfolio",
        duration: "4 weeks",
        topics: ["User research", "Usability testing", "Case studies", "Behance portfolio"],
        milestone: "Portfolio live karo",
        resources: [
          { name: "Nielsen Norman Group", type: "Free Articles", url: "https://nngroup.com" },
          { name: "Behance", type: "Free", url: "https://behance.net" },
          { name: "UX Collective Blog", type: "Free", url: "https://uxdesign.cc" },
        ],
      },
    ];
  } else {
    phases = [
      {
        phase: 1,
        title: "Foundation Build Karo",
        duration: "4 weeks",
        topics: ["Apne field ki basics", "Online resources explore karo", "Daily habit banao"],
        milestone: "Ek chhota project complete karo",
        resources: [
          { name: "YouTube Learning", type: "Free", url: "https://youtube.com" },
          { name: "Coursera Free Courses", type: "Free Audit", url: "https://coursera.org" },
          { name: "Khan Academy", type: "Free", url: "https://khanacademy.org" },
        ],
      },
      {
        phase: 2,
        title: "Skills Build Karo",
        duration: "6 weeks",
        topics: ["Core skills practice", "Projects banao", "Community join karo"],
        milestone: "Portfolio ready karo",
        resources: [
          { name: "freeCodeCamp", type: "Free", url: "https://freecodecamp.org" },
          { name: "Udemy Free Courses", type: "Free", url: "https://udemy.com" },
        ],
      },
    ];
  }

  const totalWeeks = phases.reduce((sum, p) => {
    const w = parseInt(p.duration) || 4;
    return sum + w;
  }, 0);

  return {
    roadmap: phases,
    totalDuration: `${totalWeeks} weeks (~${Math.ceil(totalWeeks / 4)} months)`,
    nextStep: phases[0]?.resources[0]?.name || "Aaj se shuru karo!",
    skillsToLearn: phases.flatMap((p) => p.topics).slice(0, 6),
    goal: answers[0] || "",
    motivation: answers[3] || "",
    timeline: answers[4] || "",
  };
}

export default function Quiz() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const user = auth.currentUser;
  const q = questions[current];
  const progress = ((current) / questions.length) * 100;

  const handleSelect = (option) => setSelected(option);

  const handleNext = async () => {
    if (!selected) return;
    const newAnswers = [...answers, selected];
    setAnswers(newAnswers);
    setSelected(null);

    if (current < questions.length - 1) {
      setCurrent(current + 1);
    } else {
      setSaving(true);
      const learningPath = generateLearningPath(newAnswers);
      try {
        await updateDoc(doc(db, "users", user.uid), {
          quizAnswers: newAnswers,
          learningPath,
          quizCompleted: true,
        });
        setDone(true);
      } catch (err) {
        console.error(err);
      } finally {
        setSaving(false);
      }
    }
  };

  if (done) {
    return (
      <div style={{
        minHeight: "100vh", background: "#030608", display: "flex",
        alignItems: "center", justifyContent: "center", padding: 24,
        fontFamily: "'DM Sans', sans-serif", color: "#fff",
      }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=DM+Sans:wght@400;500&display=swap');`}</style>
        <div style={{ textAlign: "center", maxWidth: 480 }}>
          <div style={{ fontSize: 80, marginBottom: 24 }}>🎉</div>
          <h1 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 32, marginBottom: 12 }}>
            Tumhara{" "}
            <span style={{ background: "linear-gradient(135deg,#00f5a0,#00d9f5)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Learning Path
            </span>{" "}
            Ready Hai!
          </h1>
          <p style={{ color: "rgba(255,255,255,0.5)", marginBottom: 32, fontSize: 16, lineHeight: 1.7 }}>
            AI ne tumhara personalized roadmap bana diya hai. Dashboard mein dekho!
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            style={{
              padding: "16px 40px", borderRadius: 12,
              background: "linear-gradient(135deg,#00f5a0,#00d9f5)",
              color: "#030608", border: "none", cursor: "pointer",
              fontFamily: "'Bricolage Grotesque',sans-serif",
              fontWeight: 800, fontSize: 18,
            }}
          >
            Dashboard Dekho →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh", background: "#030608", padding: "32px 16px",
      display: "flex", flexDirection: "column", alignItems: "center",
      fontFamily: "'DM Sans', sans-serif", color: "#fff",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=DM+Sans:wght@400;500&display=swap');
        .opt-btn:hover { border-color: rgba(0,245,160,0.4) !important; background: rgba(0,245,160,0.05) !important; }
      `}</style>

      {/* Background glow */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse 60% 50% at 50% 30%, rgba(0,245,160,0.05) 0%, transparent 70%)" }} />

      <div style={{ width: "100%", maxWidth: 600, position: "relative", zIndex: 10 }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32, fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 22 }}>
          <span style={{ color: "#00f5a0" }}>Path</span><span>AI</span>
        </div>

        {/* Progress bar */}
        <div style={{ marginBottom: 12, display: "flex", justifyContent: "space-between", fontSize: 13, color: "rgba(255,255,255,0.4)" }}>
          <span>Question {current + 1} of {questions.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div style={{ height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 2, marginBottom: 32 }}>
          <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg,#00f5a0,#00d9f5)", borderRadius: 2, transition: "width 0.4s" }} />
        </div>

        {/* Question card */}
        <div style={{
          background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 20, padding: "32px 28px", backdropFilter: "blur(20px)",
        }}>
          <h2 style={{ fontFamily: "'Bricolage Grotesque',sans-serif", fontWeight: 800, fontSize: 22, marginBottom: 24, lineHeight: 1.4 }}>
            {q.question}
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {q.options.map((opt) => (
              <button
                key={opt}
                className="opt-btn"
                onClick={() => handleSelect(opt)}
                style={{
                  padding: "14px 18px", borderRadius: 12, border: "1px solid",
                  borderColor: selected === opt ? "rgba(0,245,160,0.6)" : "rgba(255,255,255,0.08)",
                  background: selected === opt ? "rgba(0,245,160,0.12)" : "rgba(255,255,255,0.02)",
                  color: selected === opt ? "#00f5a0" : "rgba(255,255,255,0.7)",
                  cursor: "pointer", textAlign: "left", fontSize: 15,
                  fontFamily: "'DM Sans',sans-serif", transition: "all 0.2s",
                  fontWeight: selected === opt ? 600 : 400,
                }}
              >
                {opt}
              </button>
            ))}
          </div>

          <button
            onClick={handleNext}
            disabled={!selected || saving}
            style={{
              width: "100%", marginTop: 24, padding: "15px",
              borderRadius: 12, border: "none", cursor: selected ? "pointer" : "not-allowed",
              background: selected ? "linear-gradient(135deg,#00f5a0,#00d9f5)" : "rgba(255,255,255,0.08)",
              color: selected ? "#030608" : "rgba(255,255,255,0.3)",
              fontFamily: "'Bricolage Grotesque',sans-serif",
              fontWeight: 700, fontSize: 16, transition: "all 0.3s",
            }}
          >
            {saving ? "Saving..." : current === questions.length - 1 ? "Path Generate Karo 🚀" : "Next →"}
          </button>
        </div>

        {/* Back button */}
        {current > 0 && (
          <button
            onClick={() => { setCurrent(current - 1); setAnswers(answers.slice(0, -1)); setSelected(null); }}
            style={{ marginTop: 16, background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 14, width: "100%", textAlign: "center" }}
          >
            ← Pichla sawaal
          </button>
        )}
      </div>
    </div>
  );
}