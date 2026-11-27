export type AccentKey = "orange" | "yellow" | "green" | "blue" | "aqua" | "purple";

export type Theme = {
  id: string;
  name: string;
  bg0h: string;
  bg0: string;
  bg1: string;
  bg2: string;
  fg1: string;
  fg4: string;
  yellow: string;
  red: string;
  accents: Record<AccentKey, string>;
};

const t = (
  id: string, name: string,
  base: [string, string, string, string, string, string],
  c: { orange: string; yellow: string; green: string; blue: string; aqua: string; purple: string; red: string },
): Theme => ({
  id, name,
  bg0h: base[0], bg0: base[1], bg1: base[2], bg2: base[3], fg1: base[4], fg4: base[5],
  yellow: c.yellow, red: c.red,
  accents: { orange: c.orange, yellow: c.yellow, green: c.green, blue: c.blue, aqua: c.aqua, purple: c.purple },
});

export const THEMES: Theme[] = [
  t("gruvbox-dark", "Gruvbox Dark", ["#1d2021", "#282828", "#3c3836", "#504945", "#ebdbb2", "#a89984"],
    { orange: "#fe8019", yellow: "#fabd2f", green: "#b8bb26", blue: "#83a598", aqua: "#8ec07c", purple: "#d3869b", red: "#fb4934" }),
  t("gruvbox-light", "Gruvbox Light", ["#f9f5d7", "#fbf1c7", "#ebdbb2", "#d5c4a1", "#3c3836", "#7c6f64"],
    { orange: "#af3a03", yellow: "#b57614", green: "#79740e", blue: "#076678", aqua: "#427b58", purple: "#8f3f71", red: "#9d0006" }),
  t("catppuccin-mocha", "Catppuccin Mocha", ["#11111b", "#1e1e2e", "#313244", "#45475a", "#cdd6f4", "#a6adc8"],
    { orange: "#fab387", yellow: "#f9e2af", green: "#a6e3a1", blue: "#89b4fa", aqua: "#94e2d5", purple: "#cba6f7", red: "#f38ba8" }),
  t("rose-pine", "Rosé Pine", ["#191724", "#1f1d2e", "#26233a", "#403d52", "#e0def4", "#908caa"],
    { orange: "#ebbcba", yellow: "#f6c177", green: "#95b1ac", blue: "#31748f", aqua: "#9ccfd8", purple: "#c4a7e7", red: "#eb6f92" }),
  t("nord", "Nord", ["#2e3440", "#3b4252", "#434c5e", "#4c566a", "#eceff4", "#9aa5b8"],
    { orange: "#d08770", yellow: "#ebcb8b", green: "#a3be8c", blue: "#81a1c1", aqua: "#8fbcbb", purple: "#b48ead", red: "#bf616a" }),
  t("tokyo-night", "Tokyo Night", ["#16161e", "#1a1b26", "#292e42", "#3b4261", "#c0caf5", "#9aa5ce"],
    { orange: "#ff9e64", yellow: "#e0af68", green: "#9ece6a", blue: "#7aa2f7", aqua: "#7dcfff", purple: "#bb9af7", red: "#f7768e" }),
  t("everforest", "Everforest", ["#232a2e", "#2d353b", "#343f44", "#3d484d", "#d3c6aa", "#859289"],
    { orange: "#e69875", yellow: "#dbbc7f", green: "#a7c080", blue: "#7fbbb3", aqua: "#83c092", purple: "#d699b6", red: "#e67e80" }),
];

export const ACCENT_KEYS = Object.keys(THEMES[0].accents) as AccentKey[];

export function getTheme(id: string): Theme {
  return THEMES.find((x) => x.id === id) ?? THEMES[0];
}
