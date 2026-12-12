import type { ReactNode } from "react";

export function StudioDocument({ children, themeKey }: { children: ReactNode; themeKey: string }) {
  if (!/^[a-zA-Z0-9_.:-]+$/.test(themeKey)) throw new Error("Invalid Studio theme key");
  const themeScript = `(() => {
  try {
    const saved = localStorage.getItem("${themeKey}");
    const theme = saved === "light" || saved === "dark"
      ? saved
      : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
  } catch {}
})();`;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml -- The theme bootstrap is a fixed local string. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
