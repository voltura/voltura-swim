export const placesThemeNames = {
  forest: "Forest",
  "retro-wood": "Retro Wood",
  "modern-metallic": "Modern Metallic",
  "modern-black": "Modern Black",
  midnight: "Midnight",
  matrix: "Matrix",
  "blood-red": "Blood Red",
  "burnt-orange": "Burnt Orange",
  "golden-god": "Golden God",
  "pink-panther": "Pink Panther",
} as const;

export type PlacesTheme = keyof typeof placesThemeNames;
export const placesThemes = Object.keys(placesThemeNames) as PlacesTheme[];
export const themeIds = ["baltic", "slate", "modern-blue", "sand", ...placesThemes] as const;
export type Theme = typeof themeIds[number];
export const defaultTheme = "modern-blue" satisfies Theme;
export const colorModes = ["light", "dark"] as const;
export type ColorMode = typeof colorModes[number];

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && themeIds.some(theme => theme === value);
}

function colors(background: string, surface: string, ink: string, subtle: string,
  edge: string, accent: string, accentStrong: string, tint: string, onAccent: string) {
  return {
    "--background": background, "--surface": surface, "--ink": ink, "--subtle": subtle,
    "--edge": edge, "--accent": accent, "--accent-strong": accentStrong, "--tint": tint, "--on-accent": onAccent,
    "--line": "color-mix(in srgb, var(--edge) 62%, var(--surface))",
  };
}

export const themePalettes: Record<PlacesTheme | "modern-blue", Record<ColorMode, ReturnType<typeof colors>>> = {
  "modern-blue": {
    light: colors("#f1f5f9", "#ffffff", "#152c40", "#354d63", "#657d92", "#255d8a", "#123c60", "#e4edf5", "#ffffff"),
    dark: colors("#17212c", "#253445", "#eff6fd", "#c0d0e0", "#708ca7", "#83b9e8", "#b5dbfb", "#2a4056", "#142638"),
  },
  // The remaining palettes use the base colors of Voltura Places.
  forest: {
    light: colors("#f5f7f4", "#ffffff", "#172c25", "#596c62", "#dce4dc", "#126a50", "#0c543f", "#e4f0e8", "#ffffff"),
    dark: colors("#111b17", "#192720", "#eef5ed", "#b0c4b6", "#344b3d", "#8dd7ad", "#b3e9c8", "#213e2d", "#10291c"),
  },
  "retro-wood": {
    light: colors("#f3eadb", "#fffaf1", "#35271e", "#66513e", "#cfc0a9", "#795022", "#604019", "#ece0c9", "#ffffff"),
    dark: colors("#211b16", "#30261e", "#f8efdf", "#cbbba5", "#68523e", "#edbf7f", "#ffdaa7", "#493720", "#271b0c"),
  },
  "modern-metallic": {
    light: colors("#e6ebf0", "#f7fafc", "#203141", "#4e6376", "#afbfcd", "#245f83", "#194762", "#ddebf4", "#ffffff"),
    dark: colors("#191f27", "#252e39", "#eaf2f9", "#b4c6d5", "#4d6277", "#9ad6fa", "#c8e9ff", "#293f53", "#102a3c"),
  },
  "modern-black": {
    light: colors("#f0f0f1", "#ffffff", "#242429", "#606069", "#c8c8d0", "#444450", "#2f2f39", "#e7e7ed", "#ffffff"),
    dark: colors("#111113", "#1c1c20", "#f3f3f6", "#bdbdc8", "#484851", "#d0d0df", "#ececf5", "#33333e", "#1b1b24"),
  },
  midnight: {
    light: colors("#eef3fa", "#f9fcff", "#172f4a", "#4d6380", "#b9cce1", "#275f94", "#1c4872", "#ddebf9", "#ffffff"),
    dark: colors("#0b1019", "#141f30", "#ecf5ff", "#b2c8e1", "#39516e", "#9dd4ff", "#c7e7ff", "#1c3652", "#10273b"),
  },
  matrix: {
    light: colors("#eef6ee", "#f9fff9", "#142f1a", "#48674e", "#b7ceb9", "#1b6c33", "#115024", "#dcefdc", "#ffffff"),
    dark: colors("#030805", "#0d1b11", "#e3f9e9", "#a9cfb3", "#315c3d", "#79e699", "#b0f7c4", "#183c24", "#072812"),
  },
  "blood-red": {
    light: colors("#f8f0ef", "#fff9f8", "#391719", "#765052", "#d7b7b5", "#8c1524", "#68101a", "#f4dcdc", "#ffffff"),
    dark: colors("#16090b", "#281215", "#fff0f0", "#d8b2b5", "#70414a", "#f36a71", "#ff969d", "#481b22", "#290509"),
  },
  "burnt-orange": {
    light: colors("#f8f1ea", "#fffaf5", "#382116", "#705042", "#d9bca6", "#994015", "#752e0d", "#f5e1d0", "#ffffff"),
    dark: colors("#271005", "#411b08", "#fff1e3", "#efc2a1", "#834526", "#ff963b", "#ffba72", "#632c0b", "#301203"),
  },
  "golden-god": {
    light: colors("#faf2d7", "#fffcef", "#342b12", "#6d5b32", "#d9c48a", "#7d5a00", "#5f4300", "#f8e7b2", "#ffffff"),
    dark: colors("#302200", "#402d00", "#fff8df", "#f1dfa5", "#aa811c", "#ffd13d", "#ffe885", "#594000", "#201500"),
  },
  "pink-panther": {
    light: colors("#fcf0f6", "#fff8fc", "#3c1831", "#765267", "#d9b5c8", "#a01461", "#7c0d4a", "#f6dfec", "#ffffff"),
    dark: colors("#2b0d20", "#44132f", "#fff0f8", "#e6b3cc", "#954268", "#ff80c9", "#ffb2dd", "#621c46", "#30071f"),
  },
};

const paletteProperties = Object.keys(themePalettes.forest.light) as (keyof ReturnType<typeof colors>)[];

function paletteForTheme(theme: Theme) {
  return Object.hasOwn(themePalettes, theme) ? themePalettes[theme as keyof typeof themePalettes] : undefined;
}

export function themeSwatchStyle(theme: Theme) {
  const palette = paletteForTheme(theme);
  if (!palette) return "";
  return (["--background", "--tint", "--accent"] as const)
    .map(property => `${property}:light-dark(${palette.light[property]},${palette.dark[property]})`).join(";");
}

export function applyPalette(root: HTMLElement, theme: Theme, mode: ColorMode) {
  root.dataset.theme = theme;
  root.dataset.mode = mode;
  const palette = paletteForTheme(theme)?.[mode];
  root.toggleAttribute("data-places-theme", Object.hasOwn(placesThemeNames, theme));
  for (const property of paletteProperties) {
    if (palette) root.style.setProperty(property, palette[property]);
    else root.style.removeProperty(property);
  }
}
