import { jsx as _jsx } from "react/jsx-runtime";
import { Fragment } from "react";
import { parseCaptionMarkdown } from "@mxpf/write-placid-core/markdown";
import { guardTypographyString } from "@mxpf/write-placid-core/typography";
export function CaptionText({ text }) {
    const runs = parseCaptionMarkdown(text);
    const content = (run, key) => run.italic
        ? _jsx("em", { children: guardTypographyString(run.text) }, key)
        : _jsx(Fragment, { children: guardTypographyString(run.text) }, key);
    const rendered = [];
    for (let index = 0; index < runs.length;) {
        const href = runs[index].href;
        if (!href) {
            rendered.push(content(runs[index], index));
            index += 1;
            continue;
        }
        const start = index;
        const label = [];
        while (index < runs.length && runs[index].href === href) {
            label.push(content(runs[index], index));
            index += 1;
        }
        const external = !href.startsWith("/") && !href.startsWith("#");
        rendered.push(_jsx("a", { href: href, rel: external ? "noreferrer" : undefined, children: label }, start));
    }
    return rendered;
}
//# sourceMappingURL=CaptionText.js.map