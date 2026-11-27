export const profile = {
  name: "Gilbert Gada Nathanael Purba",
  handle: "guest@toba",
  role: "AI Engineer",
  summary:
    "AI Engineer building agentic systems, MLOps tooling, and data products.",
  skills: ["Python", "Google ADK", "MCP", "Databricks", "MLflow", "DuckDB", "TypeScript"],
  links: { github: "https://github.com/purba-naka" },
  idCard: {
    number: "TOBA-0001",
    department: "AI Engineering",
    org: "TobaOS",
    access: "All areas",
  },
};

export const skillGroups: { name: string; items: string[] }[] = [
  { name: "Agents and LLM", items: ["Google ADK", "MCP", "LiteLLM"] },
  { name: "Data and MLOps", items: ["Databricks", "MLflow", "DuckDB", "Polars", "Parquet"] },
  { name: "Machine learning", items: ["scikit-learn", "TensorFlow", "Keras", "XGBoost", "Random Forest"] },
  { name: "Languages and backend", items: ["Python", "TypeScript", "Rust", "C", "Java", "FastAPI"] },
];

export type Project = {
  slug: string;
  title: string;
  summary: string;
  stack: string[];
  featured: boolean;
  highlights?: string[];
};

export const projects: Project[] = [
  {
    slug: "pinter",
    title: "PINTER (Pupuk Intelligence Center)",
    summary: "Enterprise Generative AI platform at Pupuk Indonesia Group. One secure conversational interface over fragmented corporate data, where employees can also build their own AI agents without coding.",
    stack: ["Generative AI", "AI agents", "Knowledge base", "Private cloud"],
    featured: true,
    highlights: [
      "No-code self-service agent builder and an agent marketplace",
      "Private cloud, role-based access control, guardrails, and a cost guard for AI spend",
      "Document-based knowledge (PDF to interactive knowledge base) and live database connections",
      "Natural-language data visualization, plus bring-your-own-agent integration",
      "Use cases: PI Smart Invoice Agent, ARisk, PAC Root Cause Analysis, Agata Data Management Agent, Nexus Data Assistant, Neo Dashboard Assistant, AeGis Geomind, HaloPIKA (WhatsApp), Sentra AI Docs, AYU Agronom AI",
    ],
  },
  { slug: "mody", title: "Mody", summary: "Agent for the MLOps lifecycle, with mody-mcp as a read-only MCP server for Unity Catalog, MLflow, Databricks Jobs, and GitHub.", stack: ["Python", "MCP", "Databricks", "MLflow"], featured: true },
  { slug: "dashboard-studio-agent", title: "Dashboard Studio Agent", summary: "Local BI studio: multi-agent dashboard building from CSV/XLSX, plus a manual canvas editor.", stack: ["Google ADK", "LiteLLM", "Polars", "Parquet"], featured: true },
  { slug: "moyung-etl", title: "Moyung ETL", summary: "Tools that let LLM agents turn messy Excel into clean tables via re-runnable pipeline specs.", stack: ["Python", "DuckDB"], featured: true },
  { slug: "code-mode-adk", title: "Code Mode for ADK", summary: "Measured experiment of the Code Mode pattern in ADK. Tokens drop up to 0.05x on large payloads.", stack: ["Google ADK", "MCP", "TypeScript"], featured: true },
  { slug: "invoice-verifier", title: "Invoice Verifier", summary: "Authenticity checks for flight tickets and hotel invoice PDFs.", stack: ["Google ADK", "FastAPI"], featured: false },
  { slug: "ddos-detection", title: "Carpet Bombing DDoS Detection", summary: "Thesis. Random Forest with F1 0.887 and precision 0.977 on hold-out.", stack: ["Random Forest", "XGBoost"], featured: false },
  { slug: "deepfake-detection", title: "Deepfake Detection", summary: "Real vs deepfake face classification.", stack: ["TensorFlow", "Keras"], featured: false },
  { slug: "heart-disease", title: "Heart Disease Detection", summary: "Comparison of four classification models.", stack: ["scikit-learn"], featured: false },
];

export type Photo = { src: string; alt: string };
export type Activity = { title: string; text?: string; date?: string; photos: Photo[] };
export type Chapter = {
  id: "binus" | "pupuk";
  kind: "campus" | "office";
  org: string;
  role: string;
  period?: string;
  summary?: string;
  activities: Activity[];
};

export const chapters: Chapter[] = [
  {
    id: "binus", kind: "campus", org: "Binus University",
    role: "Computer Science, Intelligent Systems track",
    summary: "Undergraduate student majoring in Computer Science with a specialization in Intelligent Systems.",
    activities: [],
  },
  {
    id: "pupuk", kind: "office", org: "Pupuk Indonesia",
    role: "AI Engineer Intern, Agriculture Data Science",
    period: "Feb 2026 - Feb 2027 (1 year)",
    summary: "One-year internship in the Agriculture Data Science division, working as an AI Engineer.",
    activities: [],
  },
];
