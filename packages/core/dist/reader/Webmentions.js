import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function Webmentions({ slug, webmentionCache }) {
    const mentions = webmentionCache.posts[slug] ?? [];
    if (mentions.length === 0)
        return null;
    return (_jsxs("section", { className: "webmentions", "aria-labelledby": "webmentions-title", children: [_jsx("h2", { id: "webmentions-title", children: "Mentioned by" }), _jsx("ul", { children: mentions.map((mention) => (_jsx("li", { children: _jsx("a", { href: mention.url, rel: "noreferrer", children: mention.label }) }, mention.url))) })] }));
}
//# sourceMappingURL=Webmentions.js.map