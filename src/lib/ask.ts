import { chapters, profile, projects, skillGroups, type Project } from "@/content/profile";

export type Answer = { topic: string; text: string };

export const SUGGESTIONS = ["What does Gilbert build?", "/projects", "/career", "/skills"];

export const HELP_TEXT = [
  "Commands",
  "/about      who Gilbert is",
  "/projects   what he has built",
  "/career     education and work",
  "/skills     tech stack",
  "/contact    how to reach him",
  "/resume     where to find the resume",
  "/clear      clear this chat",
  "",
  "You can also ask in plain words, for example: tell me about Mody.",
].join("\n");

const PROJECT_ALIASES: [RegExp, string][] = [
  [/pinter|pupuk intelligence/, "pinter"],
  [/mody/, "mody"],
  [/dashboard studio|studio agent/, "dashboard-studio-agent"],
  [/moyung|etl/, "moyung-etl"],
  [/code mode/, "code-mode-adk"],
  [/invoice/, "invoice-verifier"],
  [/ddos|thesis|skripsi|carpet/, "ddos-detection"],
  [/deepfake/, "deepfake-detection"],
  [/heart/, "heart-disease"],
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasWord = (q: string, w: string) => new RegExp(`(^|[^a-z0-9+#])${esc(w)}([^a-z0-9+#]|$)`).test(q);

function projectDetail(p: Project) {
  const lines = [p.title, p.summary, `Stack: ${p.stack.join(", ")}`];
  if (p.highlights?.length) lines.push("", ...p.highlights.map((h) => `- ${h}`));
  return lines.join("\n");
}

function about() {
  const now = chapters[chapters.length - 1];
  return [
    `${profile.name} is an ${profile.role}.`,
    profile.summary,
    `Right now: ${now.role} at ${now.org}${now.period ? ` (${now.period})` : ""}.`,
  ].join("\n");
}

function projectList() {
  const row = (p: Project) => `- ${p.title} (${p.stack.slice(0, 3).join(", ")})`;
  return [
    "Featured",
    ...projects.filter((p) => p.featured).map(row),
    "",
    "Archive",
    ...projects.filter((p) => !p.featured).map(row),
    "",
    "Ask about any of them by name.",
  ].join("\n");
}

function career() {
  return chapters
    .map((c) => [
      `${c.org}`,
      `${c.role}${c.period ? `, ${c.period}` : ""}`,
      [c.gpa ? `GPA ${c.gpa.toFixed(2)}` : "", c.graduation ? `graduating ${c.graduation}` : ""].filter(Boolean).join(", "),
      c.summary ?? "",
    ].filter(Boolean).join("\n"))
    .join("\n\n");
}

function skills() {
  return skillGroups.map((g) => `${g.name}: ${g.items.join(", ")}`).join("\n");
}

function skillDetail(group: string, item: string) {
  const used = projects.filter((p) => p.stack.some((s) => s.toLowerCase() === item.toLowerCase())).map((p) => p.title);
  return `${item} is part of Gilbert's toolkit (${group}).${used.length ? `\nUsed in: ${used.join(", ")}.` : ""}`;
}

function answerLocal(raw: string): Answer {
  const q = raw.toLowerCase().trim().replace(/^\//, "");
  if (q === "help" || q === "?") return { topic: "help", text: HELP_TEXT };

  for (const [re, slug] of PROJECT_ALIASES) {
    const p = projects.find((x) => x.slug === slug);
    if (p && re.test(q)) return { topic: `project: ${p.slug}`, text: projectDetail(p) };
  }

  if (/(contact|kontak|email|hire|github|hubungi|reach)/.test(q)) {
    return {
      topic: "contact",
      text: "Email: purbag392@gmail.com\nLinkedIn: https://www.linkedin.com/in/gilbert-gada-nathael-purba-899a0a32b/\nGitHub: " + profile.links.github,
    };
  }
  if (/(resume|\bcv\b)/.test(q)) {
    return { topic: "resume", text: "The resume is in the Okular app. Open it from the dock on the left." };
  }
  for (const g of skillGroups) {
    for (const item of g.items) {
      if (hasWord(q, item.toLowerCase())) return { topic: `skill: ${item}`, text: skillDetail(g.name, item) };
    }
  }
  if (/(project|proyek|karya|portfolio|built|build|bikin|buat)/.test(q)) return { topic: "projects", text: projectList() };
  if (/(career|karir|kuliah|kampus|binus|univ|education|study|studi|sekolah|magang|intern|pupuk|kerja|work|experience|pengalaman|job|pekerjaan)/.test(q)) {
    return { topic: "career", text: career() };
  }
  if (/(skill|tech|stack|bahasa|language|keahlian|tools|framework)/.test(q)) return { topic: "skills", text: skills() };
  if (/(who|siapa|about|tentang|gilbert|you|kamu|introduce|perkenal)/.test(q)) return { topic: "about", text: about() };
  if (/^(hi|hello|hai|halo|hey|selamat)/.test(q)) {
    return { topic: "greeting", text: "Hi! I can tell you about Gilbert's projects, career, and skills. Type /help to see the commands." };
  }
  return {
    topic: "none",
    text: "I only know what is in Gilbert's profile: projects, career, skills, and contact. Type /help to see what I can answer.",
  };
}

const JOKES_ID = [
  "Token saya habis. Gilbert lagi beli kopi dulu biar saya bisa mikir lagi. Sementara itu coba /projects atau /career.",
  "Otak AI saya lagi kehabisan pulsa. Katanya Gilbert lupa top up. Coba /about dulu ya.",
  "Saya kebanyakan ngobrol sampai kuota token habis, mirip paket data tanggal tua. Coba /skills sambil nunggu.",
  "Server saya lagi tidur siang. Coba lagi nanti, atau ketik /help buat lihat apa yang masih bisa saya jawab.",
];
const JOKES_EN = [
  "I'm out of tokens. Gilbert is refilling my coffee. Try /projects or /career meanwhile.",
  "My AI brain ran out of credits. Someone forgot to top up. Try /about for now.",
  "I talked so much my token budget is gone. Try /skills while I recharge.",
  "My server is taking a nap. Try again later, or type /help to see what I can still answer.",
];
const looksIndonesian = (q: string) =>
  /\b(apa|siapa|bagaimana|gimana|kamu|saya|dan|yang|dengan|untuk|proyek|karier|kerja|bisa|ceritakan|tentang|dimana|kenapa|apakah)\b/i.test(q);
const joke = (q: string): Answer => {
  const list = looksIndonesian(q) ? JOKES_ID : JOKES_EN;
  return { topic: "joke", text: list[Math.floor(Math.random() * list.length)] };
};

export async function askGilbert(question: string): Promise<Answer> {
  const q = question.trim();
  if (q.startsWith("/")) return answerLocal(q);
  try {
    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question: q }),
    });
    if (res.status === 413) return { topic: "limit", text: "Pertanyaannya terlalu panjang. Maksimal 400 karakter." };
    if (res.status === 429 || res.status === 502) return joke(q);
    if (!res.ok) return answerLocal(q);
    const data = (await res.json()) as Answer;
    return data.text ? data : answerLocal(q);
  } catch {
    return joke(q);
  }
}
