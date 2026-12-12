import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function PublicationIndex({ intro, name, posts, href, detail, footer }) {
    return (_jsx("main", { className: "site index-page", children: _jsxs("div", { className: "index-frame", children: [intro, _jsxs("div", { className: "index-column", children: [_jsx("h1", { className: "sr-only", children: name }), _jsx("ol", { className: "post-list", children: posts.map(post => (_jsx("li", { children: detail === "date" ? (_jsxs(_Fragment, { children: [_jsx("a", { href: href(post.slug), children: post.title }), _jsx("time", { className: "post-date", children: post.date })] })) : (_jsxs("a", { href: href(post.slug), children: [_jsx("span", { children: post.title }), _jsx("span", { className: "post-meta", children: post.readingTime })] })) }, post.slug))) }), footer] })] }) }));
}
export function ArticleLayout({ id, slug, title, brand, progress, children }) {
    return (_jsxs("main", { className: "site article-page", children: [progress, _jsxs("div", { className: "article-frame", children: [brand, _jsx("article", { className: "article-column", "data-content-id": id, "data-content-slug": slug, "data-content-title": title, children: children })] })] }));
}
//# sourceMappingURL=Layout.js.map