"use client";

import { Palette } from "lucide-react";
import { useEffect, useState } from "react";

const THEMES = [
  { id: "original", label: "Old design" },
  { id: "new", label: "New design" },
] as const;

type ThemeId = (typeof THEMES)[number]["id"];

// sets the theme on <html> and remembers it in this browser
function apply(id: ThemeId) {
  document.documentElement.dataset.theme = id;
  try {
    localStorage.setItem("satchel-theme", id);
  } catch {}
}

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>("original");

  useEffect(() => {
    const current = document.documentElement.dataset.theme as ThemeId | undefined;
    if (current && THEMES.some((t) => t.id === current)) setTheme(current);
  }, []);

  const next = () => {
    const i = THEMES.findIndex((t) => t.id === theme);
    const id = THEMES[(i + 1) % THEMES.length].id;
    apply(id);
    setTheme(id);
  };

  const label = THEMES.find((t) => t.id === theme)!.label;

  return (
    <button
      onClick={next}
      aria-label={`Theme: ${label}. Tap to change`}
      className="fixed bottom-28 left-4 z-[100] lg:bottom-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/90 px-3.5 py-2 text-[13px] font-semibold text-night shadow-[0_8px_24px_-10px_rgba(27,22,38,.45)] ring-1 ring-black/5 backdrop-blur-xl transition active:scale-95"
    >
      <Palette className="size-4" />
      {label}
    </button>
  );
}

// runs before the page paints so there's no flash of the wrong theme
export const themeScript = `try{var t=localStorage.getItem("satchel-theme");if(t==="original"||t==="new")document.documentElement.dataset.theme=t}catch(e){}`;
