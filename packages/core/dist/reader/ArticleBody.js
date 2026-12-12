import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { parseContentBlocks, stripInlineMarkdown } from "@mxpf/write-placid-core/markdown";
import { ScrollFadeImage } from "./ScrollFadeImage.js";
function paragraphClassName(paragraph) {
    return /^[“‘"']/.test(stripInlineMarkdown(paragraph).trimStart())
        ? "optical-margin-fallback"
        : undefined;
}
export function createArticleBody(InlineText) {
    function ArticleList({ block }) {
        const items = block.items.map((item, itemIndex) => (_jsxs("li", { children: [_jsx(InlineText, { text: item.text }), item.children?.map((child, childIndex) => (_jsx(ArticleList, { block: child }, `${child.index}-${childIndex}-${child.type}`)))] }, `${block.index}-${itemIndex}-${item.text}`)));
        return block.type === "ordered-list" ? (_jsx("ol", { className: "article-list article-numbered-list", start: block.start, children: items })) : (_jsx("ul", { className: "article-list", children: items }));
    }
    return function ArticleBody({ paragraphs }) {
        return parseContentBlocks(paragraphs).map((block) => {
            if (block.type === "heading") {
                return _jsx("h2", { children: _jsx(InlineText, { text: block.text }) }, `${block.index}-${block.text}`);
            }
            if (block.type === "blockquote") {
                return (_jsx("blockquote", { children: _jsx("p", { className: paragraphClassName(block.text), children: _jsx(InlineText, { text: block.text }) }) }, `${block.index}-${block.text}`));
            }
            if (block.type === "unordered-list" || block.type === "ordered-list") {
                return _jsx(ArticleList, { block: block }, `list-${block.index}`);
            }
            if (block.type === "image") {
                return _jsx(ScrollFadeImage, { ...block }, `${block.index}-${block.src}`);
            }
            return (_jsx("p", { className: paragraphClassName(block.text), children: _jsx(InlineText, { text: block.text }) }, `${block.index}-${block.text}`));
        });
    };
}
//# sourceMappingURL=ArticleBody.js.map