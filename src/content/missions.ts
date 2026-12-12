export type Step = { label: string; note: string };
export type Mission = {
  slug: string;
  name: string;
  tagline: string;
  role: string;
  problem: string;
  built: string;
  result: string;
  stats: { value: string; label: string }[];
  flow: Step[];
  features: string[];
  stack: string[];
  repo?: string;
};

export const missions: Mission[] = [
  {
    slug: "pinter",
    name: "PINTER",
    tagline: "Pupuk Intelligence Center",
    role: "AI Engineer on the platform team",
    problem: "Company knowledge lived in PDFs, databases, and dashboards that most employees could not query on their own.",
    built: "One secure chat interface over company data, plus a no-code builder so employees can make and share their own AI agents.",
    result: "An enterprise GenAI platform for Pupuk Indonesia Group with 10+ agent use cases.",
    stats: [
      { value: "10+", label: "agent use cases" },
      { value: "0", label: "lines of code to build an agent" },
      { value: "RBAC", label: "plus guardrails and cost guard" },
    ],
    flow: [
      { label: "Employee asks", note: "Chat or WhatsApp" },
      { label: "Guardrails", note: "RBAC, safety, cost guard" },
      { label: "Agent router", note: "Picks the right agent" },
      { label: "Knowledge + DB", note: "PDF knowledge base, live SQL" },
      { label: "Answer + chart", note: "Text or generated visual" },
    ],
    features: [
      "No-code agent builder and an internal agent marketplace",
      "PDFs turned into an interactive knowledge base",
      "Live database connections with natural-language charts",
      "Private cloud deployment with role-based access",
      "Bring-your-own-agent integration for other teams",
    ],
    stack: ["Generative AI", "AI agents", "RAG", "Private cloud"],
  },
  {
    slug: "mody",
    name: "Mody",
    tagline: "AutoML and MLOps agent on Databricks",
    role: "Built mody-mcp, the agent's tool layer, on the team's ML lifecycle framework",
    problem: "Checking model health meant clicking through Unity Catalog, MLflow, and Jobs by hand, every month, for every model.",
    built: "An MCP server that lets the Mody agent read catalogs, MLflow runs, model versions, and job logs, and open draft PRs with fixes.",
    result: "The agent can explain why a job failed and propose a fix as a draft PR. A human still approves the merge.",
    stats: [
      { value: "12", label: "read-only Databricks tools" },
      { value: "8", label: "guarded GitHub tools" },
      { value: "0", label: "merge rights for the agent" },
    ],
    flow: [
      { label: "Engineer asks", note: "\"Why did training fail?\"" },
      { label: "Mody agent", note: "Plans the investigation" },
      { label: "mody-mcp", note: "Read-only UC, MLflow, Jobs" },
      { label: "Diagnosis", note: "Metrics, stack trace, drift" },
      { label: "Draft PR", note: "agent/* branch, human merges" },
    ],
    features: [
      "Read-only tools for Unity Catalog, SQL warehouse, MLflow, and Jobs",
      "Champion and challenger model versions via registry aliases",
      "GitHub tools limited to agent/* branches and allowed paths",
      "Refuses to start without a strong API key and scoped prefixes",
      "Every tool call is audit-logged",
    ],
    stack: ["Python", "MCP", "Databricks", "MLflow", "Unity Catalog", "GitHub API"],
    repo: "https://github.com/purba-naka/mody-mcp",
  },
  {
    slug: "invoice-verifier",
    name: "Invoice Verifier",
    tagline: "Catches edited travel invoices",
    role: "Designed and built end to end",
    problem: "Finance had to check business-trip flight tickets and hotel invoices by eye to spot edited PDFs.",
    built: "A Google ADK agent service that reads the PDF, extracts the data, and inspects metadata for signs of editing.",
    result: "Each document gets a verdict, Authentic, Suspicious, or Fake, with a confidence score.",
    stats: [
      { value: "3", label: "verdict levels" },
      { value: "2", label: "document types" },
      { value: "M2M", label: "API for the expense system" },
    ],
    flow: [
      { label: "PDF upload", note: "Ticket or hotel invoice" },
      { label: "Type detection", note: "Rule-based, no LLM" },
      { label: "Extraction agent", note: "Route, dates, price, vendor" },
      { label: "Authenticity check", note: "Metadata, editor software" },
      { label: "Verdict", note: "Authentic / Suspicious / Fake" },
    ],
    features: [
      "Separate ADK agents for flight tickets and hotel invoices",
      "Detects PDF editors and post-print modifications",
      "Structured output with Pydantic models",
      "Async jobs with status polling and SQLite storage",
      "API-key protected upload endpoint, Docker ready",
    ],
    stack: ["Google ADK", "FastAPI", "Pydantic", "SQLite", "Docker"],
    repo: "https://github.com/purba-naka/invoice_agent",
  },
];
