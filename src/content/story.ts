export const story = {
  cover: { vol: "VOL.01", title: "TOBA", subtitle: "I don't build chatbots. I build AI that gets work done." },
  marquee: ["AI ENGINEER", "AGENTS", "MLOPS", "DATA", "GOOGLE ADK", "MCP", "DATABRICKS"],
  hero: {
    bubble: "Hi, I'm Gilbert. I turn messy company data into AI agents people actually use.",
    sfx: "BOOM!",
    stats: [
      { value: 8, suffix: "", label: "projects built" },
      { value: 12, suffix: " mo", label: "AI internship" },
      { value: 3.64, suffix: "", label: "GPA", decimals: 2 },
    ],
  },
  origin: {
    title: "Chapter 2 · Origin",
    spark: {
      date: "Nov 30, 2022",
      name: "Sam Altman",
      handle: "@sama",
      tweet: "today we launched ChatGPT. try talking with it here: chat.openai.com",
      reaction: "I clicked the link, typed one question, and it answered like a person. That was the moment I knew what I wanted to build.",
    },
    stats: [
      { value: 4, suffix: " yrs", label: "since the spark" },
      { value: 13, suffix: "", label: "public repos" },
      { value: 5, suffix: "", label: "stages levelled up" },
    ],
    evolution: ["ChatGPT", "Machine learning", "Computer vision", "AI agents", "MLOps"],
    checkpoints: [
      { date: "Oct 2025", scene: "chart", stage: "Machine learning", title: "First models", repo: "heart_disease_detect", learned: "Compared Logistic Regression, Random Forest, SVM, and Gradient Boosting on medical data." },
      { date: "Oct 2025", scene: "eye", stage: "Computer vision", title: "Spot the fake", repo: "deepfake_detect_project", learned: "Trained a TensorFlow model to tell real faces from deepfakes." },
      { date: "Dec 2025", scene: "app", stage: "Computer vision", title: "Model to app", repo: "DeepFakeDetect_App", learned: "Shipped the deepfake model as a web app people could try." },
      { date: "May 2026", scene: "robot", stage: "AI agents", title: "First real agent", repo: "invoice_agent", learned: "A Google ADK agent that checks travel invoices at work." },
      { date: "Jun 2026", scene: "plug", stage: "AI agents", title: "Tools for agents", repo: "test_mcp_toolbox", learned: "First experiments giving agents tools through MCP." },
      { date: "Oct–Nov 2026", scene: "network", stage: "MLOps", title: "Multi-agent era", repo: "mody-mcp · dashboard-agent · Moyung · CodeMode-ADK", learned: "Agents that build dashboards, clean data, and debug ML pipelines." },
    ],
  },
  binus: {
    title: "Chapter 3 · The Academy",
    line: "Binus University. Where the theory got serious.",
    beats: [
      { kicker: "Major", big: "Computer Science" },
      { kicker: "Track", big: "Intelligent Systems" },
      { kicker: "GPA", big: "3.64" },
      { kicker: "Graduating", big: "Class of 2027" },
    ],
  },
  pupuk: {
    title: "Chapter 4 · The Guild",
    line: "Twelve months as an AI Engineer Intern in Agriculture Data Science at Pupuk Indonesia.",
    sfx: "LEVEL UP!",
    months: [
      { month: "Feb", year: "2026", title: "Joined the guild", note: "AI Engineer Intern, Agriculture Data Science.", unlock: "Enterprise data" },
      { month: "May", year: "2026", title: "Invoice Verifier", note: "First agent built for real finance checks.", unlock: "Google ADK" },
      { month: "Jun", year: "2026", title: "Agents get tools", note: "First experiments with MCP servers.", unlock: "MCP" },
      { month: "Oct", year: "2026", title: "Dashboard Studio", note: "Multi-agent BI from a CSV and a prompt.", unlock: "Multi-agent" },
      { month: "Nov", year: "2026", title: "mody-mcp", note: "Agent tools for Databricks, MLflow, and GitHub.", unlock: "MLOps" },
      { month: "Dec", year: "2026", title: "You are here", note: "Shipping on PINTER and the MLOps stack.", now: true },
      { month: "Feb", year: "2027", title: "Next guild?", note: "Internship ends. Ready for a new team.", future: true },
    ] as { month: string; year: string; title: string; note: string; unlock?: string; now?: boolean; future?: boolean }[],
  },
  skills: {
    title: "Chapter 5 · Training Arc",
    line: "Every quest gave me a new skill.",
  },
  projects: {
    title: "Chapter 6 · Missions Cleared",
  },
  ending: { line: "Your next AI engineer is one click away.", os: "TobaOS", cta: "Enter the desktop" },
};
