import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Footer } from "@mxpf/write-placid-core/reader/Footer";
import { PublicationIndex, ArticleLayout } from "@mxpf/write-placid-core/reader/Layout";
import { StudioDocument } from "@mxpf/write-placid-core/reader/StudioDocument";
import { createInlineText } from "@mxpf/write-placid-core/reader/InlineText";
import { createArticleBody } from "@mxpf/write-placid-core/reader/ArticleBody";

const entry = { title: "Étude", slug: "study", date: "May 2", readingTime: "3 min" };
const links = [{ label: "Notes", href: "/notes" }, { label: "Feed", href: "/feed" }];

for (const detail of ["readingTime", "date"]) {
  test("a custom publication controls index details and navigation " + detail, () => {
    const dated = detail === "date";
    const groups = dated ? [links] : [[links[0]], [links[1]]];
    const footer = h(Footer, { name: "Field", home: "/journal/", showBrand: true, groups });
    const html = render(h(PublicationIndex, {
      name: "Field", posts: [entry], intro: "Introduction", detail, footer,
      href: slug => "/journal/" + slug + ".html",
    }));
    assert.ok(html.includes('href="/journal/study.html"'));
    assert.ok(html.includes(entry[detail]));
    assert.ok(!html.includes(dated ? entry.readingTime : entry.date));
    assert.equal(html.includes("footer-link-group"), !dated);
    assert.ok(html.indexOf(">Notes<") < html.indexOf(">Feed<"));
    assert.match(html, /href="\/journal\/">Field</);
  });
}

test("a manuscript keeps its identity, accents, links, captions and nested structure", () => {
  const Body = createArticleBody(createInlineText("a", true));
  const html = render(h(ArticleLayout, { id: "abc", slug: "study", title: "Étude", brand: "Field" },
    h(Body, { paragraphs: ["## Café", "> [Read](/study#one)", "![Alt](/image.png \"*Crédit*\")"] })));
  assert.match(html, /data-content-id="abc"/);
  assert.match(html, /<h2>Café<\/h2>/);
  assert.match(html, /<blockquote>.*href="\/study.html#one"/);
  assert.match(html, /<figcaption><em>Crédit<\/em><\/figcaption>/);
});

test("the Studio shell isolates each theme and rejects unsafe keys", () => {
  const html = render(h(StudioDocument, { themeKey: "field.theme" }, "Editor"));
  assert.ok(html.includes('getItem("field.theme")'));
  assert.ok(html.includes("<body>Editor</body>"));
  assert.throws(() => render(h(StudioDocument, { themeKey: "</script>" })), /Invalid Studio theme key/);
});
