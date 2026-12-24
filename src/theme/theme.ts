export const lightTheme = {
  background: "#f7f8fa",
  surface: "#ffffff",
  surfaceMuted: "#eef2f7",
  text: "#111827",
  muted: "#5b6779",
  line: "#dde3ec",
  brand: "#2451d3",
  brandSoft: "#e8efff",
  success: "#15803d",
  warning: "#d97706",
  danger: "#dc2626",
} as const;

export const darkTheme = {
  background: "#0b1020",
  surface: "#121a2d",
  surfaceMuted: "#18233c",
  text: "#f3f6ff",
  muted: "#a8b3c7",
  line: "#263453",
  brand: "#7d9bff",
  brandSoft: "#1b2a52",
  success: "#4ade80",
  warning: "#fbbf24",
  danger: "#f87171",
} as const;

export type Theme = typeof lightTheme | typeof darkTheme;
