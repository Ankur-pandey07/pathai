import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.mjs",
  import.meta.url
).toString();

export async function extractTextFromPDF(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ 
    data: arrayBuffer, 
    useSystemFonts: true 
  }).promise;
  let fullText = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    fullText += content.items.map((item) => item.str).join(" ") + "\n";
  }
  return fullText;
}

export function parseResumeLocally(text) {
  const lower = text.toLowerCase();

  const allSkills = [
    "javascript","typescript","python","java","c++","c#","php","ruby","swift","kotlin","go","rust",
    "react","vue","angular","nextjs","nodejs","express","django","flask","spring","laravel",
    "html","css","tailwind","bootstrap","sass","figma","adobe xd",
    "mysql","postgresql","mongodb","firebase","redis","sqlite",
    "aws","azure","gcp","docker","kubernetes","git","github","linux","bash",
    "machine learning","deep learning","tensorflow","pytorch","pandas","numpy","scikit-learn",
    "data analysis","data science","artificial intelligence","nlp","computer vision",
    "ui/ux","graphic design","photoshop","illustrator","canva",
    "excel","powerpoint","tableau","power bi","seo","digital marketing",
    "android","ios","flutter","react native","rest api","graphql","agile","scrum",
  ];
  const skills = allSkills.filter((skill) => lower.includes(skill));

  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  let name = "";
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i];
    if (line.length > 3 && line.length < 50 && !line.includes("@") && !line.includes("http") && !/^\d/.test(line) && /^[A-Za-z\s]+$/.test(line)) {
      name = line;
      break;
    }
  }

  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : "";

  const phoneMatch = text.match(/(\+91[\s-]?)?[6-9]\d{9}|(\+\d{1,3}[\s-]?)?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0] : "";

  const eduKeywords = ["b.tech","btech","b.e","mtech","bca","mca","bsc","msc","b.com","mba","12th","10th","bachelor","master","phd","diploma"];
  const education = lines
    .filter((line) => eduKeywords.some((k) => line.toLowerCase().includes(k)) && line.length < 120)
    .slice(0, 3)
    .map((line) => ({ degree: line, institution: "", year: "" }));

  const expKeywords = ["intern","developer","engineer","analyst","manager","designer","consultant","associate","executive","lead"];
  const experience = lines
    .filter((line) => expKeywords.some((k) => line.toLowerCase().includes(k)) && line.length < 100)
    .slice(0, 5)
    .map((line) => ({ role: line, company: "", duration: "" }));

  const summaryKeywords = ["objective","summary","about","profile","career"];
  let summary = "";
  for (let i = 0; i < lines.length - 1; i++) {
    if (summaryKeywords.some((k) => lines[i].toLowerCase().includes(k))) {
      summary = lines.slice(i + 1, i + 3).join(" ").slice(0, 200);
      break;
    }
  }

  return {
    name, email, phone,
    skills: [...new Set(skills)],
    education,
    experience,
    summary,
  };
}