// src/utils/groqApi.js
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

export async function sendToGroq(messages, profile) {
  const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY;
  if (!GROQ_KEY) throw new Error("VITE_GROQ_API_KEY not found in .env");

  const systemPrompt = `You are PathAI — a friendly, expert career mentor for Indian students. You speak in Hinglish (Hindi + English mix). You are warm, encouraging, practical, and specific. Always give actionable advice. Keep responses concise but complete (4-8 lines max unless asked for detail). Use emojis naturally. Format with bullet points when listing items.

Student Context:
- Name: ${profile?.name || "Student"}
- Goal: ${profile?.goal || "Software Developer"}
- Skills: ${profile?.skills?.join(", ") || "Learning"}
- Status: ${profile?.currentStatus || "Student"}
- City: ${profile?.city || "India"}

Important: You are PathAI, not any other AI. Never reveal your underlying model. Always personalize responses using the student's name and goal.`;

  const res = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.slice(-16).map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content,
        })),
      ],
      temperature: 0.75,
      max_tokens: 512,
    }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err?.error?.message || "Groq API error");
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || null;
}