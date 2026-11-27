import { Box, Coffee, Layers, TreeDeciduous, Zap, type LucideIcon } from "lucide-react";
import {
  siApacheparquet, siC, siDatabricks, siDuckdb, siFastapi, siGithub, siGoogle, siKeras,
  siMlflow, siModelcontextprotocol, siPolars, siPython, siRust, siScikitlearn, siTensorflow, siTypescript,
  type SimpleIcon,
} from "simple-icons";

const ICONS: Record<string, SimpleIcon> = {
  Python: siPython,
  Rust: siRust,
  C: siC,
  TypeScript: siTypescript,
  FastAPI: siFastapi,
  Databricks: siDatabricks,
  MLflow: siMlflow,
  DuckDB: siDuckdb,
  Polars: siPolars,
  Parquet: siApacheparquet,
  MCP: siModelcontextprotocol,
  "Google ADK": siGoogle,
  TensorFlow: siTensorflow,
  Keras: siKeras,
  "scikit-learn": siScikitlearn,
  GitHub: siGithub,
};

const FALLBACK: Record<string, { Icon: LucideIcon; color: string }> = {
  Java: { Icon: Coffee, color: "#ea2d2e" },
  XGBoost: { Icon: Zap, color: "#f59e0b" },
  "Random Forest": { Icon: TreeDeciduous, color: "#16a34a" },
  LiteLLM: { Icon: Layers, color: "#38bdf8" },
};

function luminance(hex: string) {
  const n = parseInt(hex, 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function TechIcon({ name, size = 14 }: { name: string; size?: number }) {
  const icon = ICONS[name];
  const fb = FALLBACK[name];
  if (fb) return <fb.Icon aria-hidden size={size} color={fb.color} className="shrink-0" />;
  if (!icon) return <Box aria-hidden size={size} className="shrink-0 text-muted-foreground" />;
  const l = luminance(icon.hex);
  const fill = l < 0.12 || l > 0.75 ? "currentColor" : `#${icon.hex}`;
  return (
    <svg aria-hidden role="img" viewBox="0 0 24 24" width={size} height={size} className="shrink-0" fill={fill}>
      <path d={icon.path} />
    </svg>
  );
}

export function TechChip({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 rounded-full bg-background/60 px-2 text-xs ${className}`}>
      <TechIcon name={name} />
      {name}
    </span>
  );
}
