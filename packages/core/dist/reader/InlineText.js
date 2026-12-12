import { jsx as _jsx } from "react/jsx-runtime";
import { parseInlineMarkdown } from "@mxpf/write-placid-core/markdown";
import { guardTypographyString } from "@mxpf/write-placid-core/typography";
function staticHref(href) {
    if (href === "/" || /\.[a-z0-9]+(?:[?#]|$)/i.test(href))
        return href;
    const match = href.match(/^([^?#]+)(.*)$/);
    return match ? `${match[1]}.html${match[2]}` : href;
}
export function createInlineText(Link, staticExport) {
    return function InlineText({ text }) {
        return parseInlineMarkdown(text).map((token, index) => {
            if (token.type === "italic") {
                return _jsx("em", { children: _jsx(InlineText, { text: token.value }) }, index);
            }
            if (token.type === "link") {
                if (token.href.startsWith("/")) {
                    if (staticExport) {
                        return (_jsx("a", { href: staticHref(token.href), children: _jsx(InlineText, { text: token.value }) }, index));
                    }
                    return (_jsx(Link, { href: token.href, children: _jsx(InlineText, { text: token.value }) }, index));
                }
                return (_jsx("a", { href: token.href, rel: "noreferrer", children: _jsx(InlineText, { text: token.value }) }, index));
            }
            return guardTypographyString(token.value);
        });
    };
}
//# sourceMappingURL=InlineText.js.map