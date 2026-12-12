import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function StudioDocument({ children, themeKey }) {
    if (!/^[a-zA-Z0-9_.:-]+$/.test(themeKey))
        throw new Error("Invalid Studio theme key");
    const themeScript = `(() => {
  try {
    const saved = localStorage.getItem("${themeKey}");
    const theme = saved === "light" || saved === "dark"
      ? saved
      : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
  } catch {}
})();`;
    return (_jsxs("html", { lang: "en", suppressHydrationWarning: true, children: [_jsx("head", { children: _jsx("script", { dangerouslySetInnerHTML: { __html: themeScript } }) }), _jsx("body", { children: children })] }));
}
//# sourceMappingURL=StudioDocument.js.map