"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { attachScrollFade } from "@mxpf/write-placid-core/scroll-fade";
import { CaptionText } from "./CaptionText.js";
export function ScrollFadeImage({ alt, src, title }) {
    const figureRef = useRef(null);
    useEffect(() => {
        const figure = figureRef.current;
        if (!figure)
            return;
        return attachScrollFade(figure);
    }, []);
    return (_jsxs("figure", { className: "article-image", ref: figureRef, children: [_jsx("img", { src: src, alt: alt, loading: "lazy", decoding: "async" }), title ? _jsx("figcaption", { children: _jsx(CaptionText, { text: title }) }) : null] }));
}
//# sourceMappingURL=ScrollFadeImage.js.map