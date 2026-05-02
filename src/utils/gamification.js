// src/utils/gamification.js
// ╔══════════════════════════════════════════════════════════╗
// ║  PathAI — Gamification Engine  •  All Utilities v2.0   ║
// ╚══════════════════════════════════════════════════════════╝

import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

// ─────────────────────────────────────────────
// LEVELS
// ─────────────────────────────────────────────
export const LEVELS = [
  { level:1,  title:"Curious Spark",    icon:"✨", minXP:0,    color:"#94a3b8", bg:"rgba(148,163,184,0.08)" },
  { level:2,  title:"Eager Learner",    icon:"🌱", minXP:100,  color:"#4ade80", bg:"rgba(74,222,128,0.08)"  },
  { level:3,  title:"Rising Star",      icon:"⭐", minXP:300,  color:"#00f5a0", bg:"rgba(0,245,160,0.08)"   },
  { level:4,  title:"Path Finder",      icon:"🧭", minXP:600,  color:"#00d9f5", bg:"rgba(0,217,245,0.08)"   },
  { level:5,  title:"Skill Builder",    icon:"⚡", minXP:1000, color:"#38bdf8", bg:"rgba(56,189,248,0.08)"  },
  { level:6,  title:"Knowledge Seeker", icon:"🔭", minXP:1500, color:"#818cf8", bg:"rgba(129,140,248,0.08)" },
  { level:7,  title:"AI Collaborator",  icon:"🤖", minXP:2200, color:"#a78bfa", bg:"rgba(167,139,250,0.08)" },
  { level:8,  title:"Career Architect", icon:"🏗️", minXP:3000, color:"#f472b6", bg:"rgba(244,114,182,0.08)" },
  { level:9,  title:"Path Master",      icon:"🎯", minXP:4000, color:"#fb923c", bg:"rgba(251,146,60,0.08)"  },
  { level:10, title:"Legend",           icon:"👑", minXP:5500, color:"#fbbf24", bg:"rgba(251,191,36,0.08)"  },
];

export function getLevel(xp) {
  let current = LEVELS[0];
  for (const lv of LEVELS) {
    if (xp >= lv.minXP) current = lv;
  }
  return current;
}

export function getNextLevel(xp) {
  const cur = getLevel(xp);
  return LEVELS.find(lv => lv.level === cur.level + 1) || null;
}

export function getLevelProgress(xp) {
  const cur  = getLevel(xp);
  const next = getNextLevel(xp);
  if (!next) return 100;
  const range = next.minXP - cur.minXP;
  const done  = xp - cur.minXP;
  return Math.min(100, Math.round((done / range) * 100));
}

// ─────────────────────────────────────────────
// XP ACTIONS
// ─────────────────────────────────────────────
export const XP_ACTIONS = {
  daily_login:      { xp:20,  label:"Daily Login",        icon:"📅", category:"streak"    },
  chat_ai:          { xp:15,  label:"AI Se Baat Karo",    icon:"💬", category:"social"    },
  complete_step:    { xp:25,  label:"Roadmap Step Done",  icon:"🗺️", category:"learning"  },
  upload_resume:    { xp:50,  label:"Resume Upload",      icon:"📄", category:"profile"   },
  complete_quiz:    { xp:40,  label:"Quiz Complete",      icon:"🎓", category:"learning"  },
  streak_3:         { xp:30,  label:"3-Day Streak",       icon:"🔥", category:"streak"    },
  streak_7:         { xp:75,  label:"7-Day Streak",       icon:"🔥", category:"streak"    },
  streak_30:        { xp:200, label:"30-Day Streak",      icon:"💎", category:"streak"    },
  first_badge:      { xp:60,  label:"First Badge",        icon:"🏅", category:"milestone" },
  profile_complete: { xp:80,  label:"Profile Complete",   icon:"✅", category:"profile"   },
  share_path:       { xp:35,  label:"Path Share",         icon:"🔗", category:"social"    },
  resource_open:    { xp:10,  label:"Resource Open",      icon:"📚", category:"learning"  },
  skill_added:      { xp:20,  label:"Skill Add",          icon:"💡", category:"learning"  },
  level_up:         { xp:100, label:"Level Up!",          icon:"⬆️", category:"milestone" },
};

export function getXPByCategory(xpHistory = []) {
  const result = { streak:0, social:0, learning:0, profile:0, milestone:0 };
  xpHistory.forEach(h => {
    const action = XP_ACTIONS[h.action];
    if (action?.category) result[action.category] += h.xp;
  });
  return result;
}

// ─────────────────────────────────────────────
// BADGES
// ─────────────────────────────────────────────
export const RARITY_COLORS = {
  common:    { label:"Common",    color:"#94a3b8", glow:"rgba(148,163,184,0.2)" },
  rare:      { label:"Rare",      color:"#38bdf8", glow:"rgba(56,189,248,0.3)"  },
  epic:      { label:"Epic",      color:"#a78bfa", glow:"rgba(167,139,250,0.35)"},
  legendary: { label:"Legendary", color:"#fbbf24", glow:"rgba(251,191,36,0.4)"  },
};

export const ALL_BADGES = [
  // Streak badges
  { id:"streak_3",    title:"On Fire",         icon:"🔥", desc:"3 din ka streak rakho",          rarity:"common",    color:"#fb923c", condition: s => (s.currentStreak||0) >= 3  },
  { id:"streak_7",    title:"Week Warrior",    icon:"⚡", desc:"7 din ka streak rakho",          rarity:"rare",      color:"#fbbf24", condition: s => (s.currentStreak||0) >= 7  },
  { id:"streak_30",   title:"Unstoppable",     icon:"💎", desc:"30 din ka streak rakho",         rarity:"legendary", color:"#fbbf24", condition: s => (s.currentStreak||0) >= 30 },
  // Chat badges
  { id:"chat_1",      title:"First Words",     icon:"💬", desc:"Pehli baar AI se baat karo",     rarity:"common",    color:"#00d9f5", condition: s => (s.totalChats||0) >= 1    },
  { id:"chat_10",     title:"Conversationalist",icon:"🗣️",desc:"10 AI chats karo",               rarity:"rare",      color:"#00d9f5", condition: s => (s.totalChats||0) >= 10   },
  { id:"chat_50",     title:"AI Whisperer",    icon:"🤖", desc:"50 AI chats karo",               rarity:"epic",      color:"#a78bfa", condition: s => (s.totalChats||0) >= 50   },
  // XP badges
  { id:"xp_100",      title:"XP Collector",   icon:"⭐", desc:"100 XP kamao",                   rarity:"common",    color:"#00f5a0", condition: s => (s.xp||0) >= 100           },
  { id:"xp_500",      title:"XP Hoarder",     icon:"💰", desc:"500 XP kamao",                   rarity:"rare",      color:"#00f5a0", condition: s => (s.xp||0) >= 500           },
  { id:"xp_2000",     title:"XP Legend",      icon:"🏆", desc:"2000 XP kamao",                  rarity:"legendary", color:"#fbbf24", condition: s => (s.xp||0) >= 2000          },
  // Profile badges
  { id:"profile_done",title:"Identity",       icon:"🪪", desc:"Profile 100% complete karo",     rarity:"rare",      color:"#a78bfa", condition: s => s.profileComplete === true },
  { id:"resume_up",   title:"Resume Ready",   icon:"📄", desc:"Resume upload karo",              rarity:"common",    color:"#94a3b8", condition: s => s.resumeUploaded === true  },
  // Mission badges
  { id:"mission_1",   title:"Mission Begin",  icon:"🎯", desc:"Pehla mission complete karo",    rarity:"common",    color:"#fb923c", condition: s => (s.totalMissions||0) >= 1  },
  { id:"mission_10",  title:"Mission Pro",    icon:"🎖️", desc:"10 missions complete karo",      rarity:"epic",      color:"#fb923c", condition: s => (s.totalMissions||0) >= 10 },
  // Level badges
  { id:"level_5",     title:"Halfway There",  icon:"🧭", desc:"Level 5 reach karo",             rarity:"rare",      color:"#38bdf8", condition: s => getLevel(s.xp||0).level >= 5  },
  { id:"level_10",    title:"Path Legend",    icon:"👑", desc:"Max level reach karo",            rarity:"legendary", color:"#fbbf24", condition: s => getLevel(s.xp||0).level >= 10 },
  // Login badges
  { id:"login_7",     title:"Week Regular",   icon:"📅", desc:"7 din login karo",               rarity:"common",    color:"#4ade80", condition: s => (s.totalLogins||0) >= 7    },
  { id:"login_30",    title:"Dedicated",      icon:"🗓️", desc:"30 din login karo",              rarity:"epic",      color:"#a78bfa", condition: s => (s.totalLogins||0) >= 30   },
  // Special
  { id:"prestige_1",  title:"Reborn",         icon:"♾️", desc:"Pehli baar prestige karo",       rarity:"legendary", color:"#fbbf24", condition: s => (s.prestige||0) >= 1       },
];

// ─────────────────────────────────────────────
// MISSIONS
// ─────────────────────────────────────────────
export function generateDailyMissions() {
  const today = new Date().toDateString();
  const pool = [
    { id:"m1", icon:"💬", title:"AI Se 3 Baar Baat Karo",    target:3,  xp:45,  action:"chat_ai"       },
    { id:"m2", icon:"🗺️", title:"2 Roadmap Steps Complete Karo", target:2, xp:60, action:"complete_step" },
    { id:"m3", icon:"📚", title:"3 Resources Open Karo",      target:3,  xp:35,  action:"resource_open" },
    { id:"m4", icon:"⭐", title:"50 XP Aaj Kamao",            target:50, xp:25,  action:"daily_xp"      },
    { id:"m5", icon:"🔥", title:"Streak Maintain Karo",       target:1,  xp:20,  action:"daily_login"   },
    { id:"m6", icon:"💡", title:"1 Skill Add Karo",           target:1,  xp:30,  action:"skill_added"   },
  ];
  // Seed based on date for consistent daily missions
  const seed = new Date().getDate();
  return pool.slice(0, 4).map(m => ({ ...m, progress:0, completed:false, date:today }));
}

// ─────────────────────────────────────────────
// BADGE CHECK
// ─────────────────────────────────────────────
export function checkNewBadges(stats) {
  const current = stats.badges || [];
  const newBadges = [];
  for (const badge of ALL_BADGES) {
    if (!current.includes(badge.id) && badge.condition(stats)) {
      newBadges.push(badge.id);
    }
  }
  return newBadges;
}

// ─────────────────────────────────────────────
// PRESTIGE
// ─────────────────────────────────────────────
export function canPrestige(stats) {
  return getLevel(stats.xp || 0).level >= 10;
}

export function doPrestige(stats) {
  return {
    ...stats,
    xp: 0,
    prestige: (stats.prestige || 0) + 1,
    totalXPEarned: stats.totalXPEarned || stats.xp,
    // Keep badges, chats, streak, logins
  };
}

// ─────────────────────────────────────────────
// DEFAULT STATS
// ─────────────────────────────────────────────
export function getDefaultStats() {
  return {
    xp: 0,
    totalXPEarned: 0,
    prestige: 0,
    currentStreak: 0,
    maxStreak: 0,
    lastLogin: null,
    totalLogins: 0,
    totalChats: 0,
    totalMissions: 0,
    roadmapSteps: 0,
    dailyXP: 0,
    weeklyXP: [0, 0, 0, 0, 0, 0, 0],
    badges: [],
    xpHistory: [],
    missions: generateDailyMissions(),
    profileComplete: false,
    resumeUploaded: false,
    lastMissionDate: null,
  };
}

// ─────────────────────────────────────────────
// AWARD XP
// ─────────────────────────────────────────────
export function awardXP(stats, actionKey) {
  const action = XP_ACTIONS[actionKey];
  if (!action) return stats;

  const now   = new Date();
  const dayIdx = now.getDay();
  const weeklyXP = [...(stats.weeklyXP || [0,0,0,0,0,0,0])];
  weeklyXP[dayIdx] = (weeklyXP[dayIdx] || 0) + action.xp;

  const xpHistory = [
    ...(stats.xpHistory || []),
    {
      action: actionKey,
      xp: action.xp,
      label: action.label,
      icon: action.icon,
      category: action.category,
      time: now.toISOString(),
    },
  ].slice(-50); // Keep last 50

  const newXP    = (stats.xp || 0) + action.xp;
  const newTotal = (stats.totalXPEarned || 0) + action.xp;
  const newDaily = (stats.dailyXP || 0) + action.xp;

  const updated = {
    ...stats,
    xp: newXP,
    totalXPEarned: newTotal,
    dailyXP: newDaily,
    weeklyXP,
    xpHistory,
  };

  // Check new badges
  const newBadgeIds = checkNewBadges(updated);
  if (newBadgeIds.length > 0) {
    updated.badges = [...(updated.badges || []), ...newBadgeIds];
  }

  return updated;
}

// ─────────────────────────────────────────────
// LOGIN STREAK
// ─────────────────────────────────────────────
export function processLogin(stats) {
  const today     = new Date().toDateString();
  const lastLogin = stats.lastLogin;

  if (lastLogin === today) return stats; // Already logged in today

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const wasYesterday = lastLogin === yesterday.toDateString();

  const newStreak = wasYesterday ? (stats.currentStreak || 0) + 1 : 1;
  const maxStreak = Math.max(stats.maxStreak || 0, newStreak);

  // Reset daily XP and weekly XP on new day
  const dayIdx    = new Date().getDay();
  const weeklyXP  = [...(stats.weeklyXP || [0,0,0,0,0,0,0])];
  // Reset today's slot if new day
  if (lastLogin !== today) weeklyXP[dayIdx] = 0;

  let updated = {
    ...stats,
    lastLogin: today,
    currentStreak: newStreak,
    maxStreak,
    totalLogins: (stats.totalLogins || 0) + 1,
    dailyXP: 0,
    weeklyXP,
  };

  // Award login XP
  updated = awardXP(updated, "daily_login");

  // Streak bonuses
  if (newStreak === 3)  updated = awardXP(updated, "streak_3");
  if (newStreak === 7)  updated = awardXP(updated, "streak_7");
  if (newStreak === 30) updated = awardXP(updated, "streak_30");

  // Refresh missions if new day
  const lastMissionDate = stats.lastMissionDate;
  if (lastMissionDate !== today) {
    updated.missions = generateDailyMissions();
    updated.lastMissionDate = today;
  }

  return updated;
}

// ─────────────────────────────────────────────
// FIRESTORE
// ─────────────────────────────────────────────
export async function saveGamificationStats(uid, stats) {
  try {
    await setDoc(doc(db, "users", uid), { gamification: stats }, { merge: true });
  } catch (e) {
    console.error("Gamification save error:", e);
  }
}

export async function loadGamificationStats(uid) {
  try {
    const snap = await getDoc(doc(db, "users", uid));
    if (snap.exists()) {
      return snap.data().gamification || getDefaultStats();
    }
    return getDefaultStats();
  } catch (e) {
    console.error("Gamification load error:", e);
    return getDefaultStats();
  }
}