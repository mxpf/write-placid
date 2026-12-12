import { jsx as _jsx } from "react/jsx-runtime";
export function LetterCascade({ text }) {
    return (_jsx("span", { className: "letter-cascade is-in", "aria-label": text, children: Array.from(text).map((character, index) => (_jsx("b", { "aria-hidden": "true", style: { "--letter-cascade-index": index }, children: character === " " ? "\u00a0" : character }, `${character}-${index}`))) }));
}
//# sourceMappingURL=LetterCascade.js.map