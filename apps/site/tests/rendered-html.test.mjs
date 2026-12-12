import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import { parseInlineMarkdown, stripInlineMarkdown } from "../app/inline-markdown.ts";
import { calculateReadingTime, parsePost, readNowEntries, readPages, readPosts, serializePost } from "../scripts/content.mjs";
import { generateRssFeed } from "../scripts/rss.mjs";

import { siteConfig } from "../scripts/site-config.mjs";
import { parseContentBlocks } from "../lib/markdown.mjs";

async function render(pathname = "/") {
  const route = pathname === "/" ? "index" : pathname.replace(/^\/+|\/+$/g, "");
  const html = await readFile(new URL(`../dist/client/${route}.html`, import.meta.url), "utf8");
  return new Response(html, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function escaped(text) {
  return text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
const publication = escaped(siteConfig.name);
const origin = siteConfig.url;
assert.ok(publication.trim());
assert.ok(["https:", "http:"].includes(new URL(origin).protocol));

test("renders the configured publication from published Markdown", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  const posts = await readPosts();

  assert.ok(html.includes(`<title>${publication}</title>`));
  assert.ok(html.includes(`class="letter-cascade is-in" aria-label="${publication}"`));
  for (const post of posts) assert.ok(html.includes(escaped(post.title)));
  assert.match(html, /href="\/about"/);
  assert.match(html, /href="\/links"/);
  assert.match(html, /href="\/now"/);
  assert.match(html, /href="\/rss\.xml" type="application\/rss\+xml">RSS<\/a>/);
  assert.ok(html.indexOf(">Links</a>") < html.indexOf(">Now</a>"));
  assert.ok(html.indexOf(">Now</a>") < html.indexOf(">RSS</a>"));
  assert.ok(html.includes(`<link rel="alternate" type="application/rss+xml" href="${origin}/rss.xml"`));
  assert.ok(html.includes(`<link rel="canonical" href="${origin}"`));
  assert.doesNotMatch(html, /data-endpoint=/);
  assert.match(html, /<script[^>]+src="\/author-mode\.js"/);
  assert.doesNotMatch(html, /Thinkinghaus Studio/);
});

test("static homepage links point directly to exported article files", async () => {
  const index = await readFile(new URL("../dist/client/index.html", import.meta.url), "utf8");
  const posts = await readPosts();

  for (const post of posts) {
    assert.match(index, new RegExp(`href="/${post.slug}\\.html"`));
  }
});

test("article headers and descriptions follow optional deks without changing the writing", async () => {
  const posts = await readPosts();
  for (const post of posts) {
    const html = await (await render(`/${post.slug}`)).text();
    const description = stripInlineMarkdown(post.dek || post.paragraphs[0] || "").replace(/\s+/g, " ").trim();
    const escapedDescription = description.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    assert.ok(html.includes(`<meta name="description" content="${escapedDescription}"`));
    if (post.dek) {
      assert.match(html, /<p class="article-dek">/);
    } else {
      assert.doesNotMatch(html, /<p class="article-dek">/);
    }
  }
});

test("can prefix internal links for a GitHub project Pages deployment", async () => {
  process.env.NEXT_PUBLIC_PAGES_BASE_PATH = "/write-placid";
  const moduleUrl = new URL("../app/site-path.ts", import.meta.url);
  moduleUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { sitePath } = await import(moduleUrl.href);
  delete process.env.NEXT_PUBLIC_PAGES_BASE_PATH;
  assert.equal(sitePath("/about"), "/write-placid/about");
  assert.equal(sitePath("https://example.com"), "https://example.com");
});

test("can replace the sample URL with the deployment URL at build time", async () => {
  process.env.WRITE_PLACID_SITE_URL = "https://write-placid.test/demo/";
  const moduleUrl = new URL("../scripts/site-config.mjs", import.meta.url);
  moduleUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { siteConfig } = await import(moduleUrl.href);
  delete process.env.WRITE_PLACID_SITE_URL;
  assert.equal(siteConfig.url, "https://write-placid.test/demo");
});

test("keeps edit controls private until author mode is activated", async () => {
  const source = await readFile(new URL("../public/author-mode.js", import.meta.url), "utf8");

  function runAuthorMode(hash, stored = null) {
    const values = new Map(stored ? [["write-placid-author-mode", stored]] : []);
    const link = { href: "" };
    const action = { hidden: true, querySelector: () => link };
    const article = {
      dataset: { contentSlug: "where-the-work-is", contentTitle: "Where the work is" },
      querySelector: () => action,
    };
    const window = {
      location: { hash, pathname: "/where-the-work-is.html", search: "" },
      history: { replaceState() {} },
      localStorage: {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value),
        removeItem: (key) => values.delete(key),
      },
    };
    vm.runInNewContext(source, {
      URL,
      window,
      document: {
        body: { dataset: { studioUrl: "https://studio.example.com/" } },
        querySelector: () => article,
      },
    });
    return { action, link, values };
  }

  assert.equal(runAuthorMode("").action.hidden, true);

  const activated = runAuthorMode("#edit");
  assert.equal(activated.action.hidden, false);
  assert.equal(activated.values.get("write-placid-author-mode"), "on");
  assert.match(activated.link.href, /[?&]slug=where-the-work-is/);
  assert.match(activated.link.href, /[?&]title=Where(?:\+|%20)the(?:\+|%20)work(?:\+|%20)is/);

  assert.equal(runAuthorMode("", "on").action.hidden, false);
  assert.equal(runAuthorMode("#edit-off", "on").action.hidden, true);
});

test("generates an RSS feed from published posts", async () => {
  const posts = await readPosts();
  const nowEntries = await readNowEntries();
  const feed = generateRssFeed(posts, nowEntries);
  const generatedFeed = await readFile(new URL("../public/rss.xml", import.meta.url), "utf8");

  assert.equal(generatedFeed, feed);
  assert.match(feed, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(feed, /<rss version="2\.0"/);
  assert.ok(feed.includes(`<atom:link href="${origin}/rss.xml" rel="self" type="application/rss+xml" />`));
  assert.equal(feed.match(/<item>/g)?.length, posts.length + nowEntries.length);
  for (const post of posts) {
    assert.ok(feed.includes(`<link>${origin}/${post.slug}</link>`));
  }
  assert.match(feed, /<content:encoded><!\[CDATA\[<p>/);
  assert.match(feed, /<em>/);

  const drafts = (await readPosts({ includeDrafts: true }))
    .filter((post) => post.status === "draft");
  for (const draft of drafts) {
    assert.ok(!feed.includes(`<link>${origin}/${draft.slug}</link>`));
  }

  const escaped = generateRssFeed([{
    title: "A & B",
    slug: "a-and-b",
    date: "2026-08-10",
    publishedAt: "2026-08-10T12:00:00.000Z",
    paragraphs: ["A *small* [link](https://example.com/?a=1&b=2)."],
  }]);
  assert.match(escaped, /<title>A &amp; B<\/title>/);
  assert.match(escaped, /<em>small<\/em>/);
  assert.match(escaped, /href="https:\/\/example\.com\/\?a=1&amp;b=2"/);

  const withNow = generateRssFeed([], [{
    type: "now",
    title: "Now",
    slug: "now-20260813150000",
    date: "2026-08-13",
    publishedAt: "2026-08-13T15:00:00.000Z",
    paragraphs: ["A small current note."],
  }]);
  assert.match(withNow, /<title>Now — August 13, 2026<\/title>/);
  assert.ok(withNow.includes(`<link>${origin}/now</link>`));
  const feedId = siteConfig.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  assert.ok(withNow.includes(`<guid isPermaLink="false">${feedId}:now:now-20260813150000</guid>`));
});

test("publishes crawlable canonical routes", async () => {
  const [robots, sitemap, posts, pages] = await Promise.all([
    readFile(new URL("../public/robots.txt", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readPosts(),
    readPages(),
  ]);

  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.ok(robots.split(/\r?\n/).includes(`Sitemap: ${origin}/sitemap.xml`));
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  for (const slug of new Set(["about", "ai", "now", ...pages.map(page => page.slug), ...posts.map(post => post.slug)])) {
    assert.ok(sitemap.includes(`<loc>${origin}/${slug}</loc>`));
  }
});

test("renders standalone About, AI, and Links pages", async () => {
  const pages = await readPages();
  assert.deepEqual(pages.map((page) => page.slug), ["about", "ai", "links"]);

  const aboutResponse = await render("/about");
  assert.equal(aboutResponse.status, 200);
  const aboutHtml = await aboutResponse.text();
  assert.ok(aboutHtml.includes(`<title>${publication} - About</title>`));
  assert.ok(aboutHtml.includes(`<link rel="canonical" href="${origin}/about"`));
  assert.ok(aboutHtml.includes(pages.find((page) => page.slug === "about").paragraphs[0]));

  const aiResponse = await render("/ai");
  assert.equal(aiResponse.status, 200);
  const aiHtml = await aiResponse.text();
  assert.ok(aiHtml.includes(`<title>${publication} - AI</title>`));
  for (const paragraph of pages.find(page => page.slug === "ai").paragraphs) {
    assert.ok(aiHtml.replace(/<[^>]*>/g, "").includes(escaped(stripInlineMarkdown(paragraph))));
  }
  assert.doesNotMatch(aiHtml, /<nav[^>]*>[\s\S]*?>AI<\/a>/);

  const linksResponse = await render("/links");
  assert.equal(linksResponse.status, 200);
  assert.ok(
    (await linksResponse.text()).includes(
      pages.find((page) => page.slug === "links").paragraphs[0],
    ),
  );
});

test("renders only the newest published Now entry on its stable route", async () => {
  const response = await render("/now");
  assert.equal(response.status, 200);
  const html = await response.text();
  const entries = await readNowEntries();
  assert.ok(html.includes(`<title>${publication} - Now</title>`));
  assert.ok(html.includes(`<link rel="canonical" href="${origin}/now"`));
  if (entries[0]) {
    assert.ok(html.includes(entries[0].paragraphs[0]));
    const lists = parseContentBlocks(entries[0].paragraphs).filter(block => block.items);
    const countItems = blocks => blocks.reduce((count, block) => count + block.items.reduce(
      (total, item) => total + 1 + countItems(item.children || []), 0), 0);
    assert.equal((html.match(/<li>/g) ?? []).length, countItems(lists));
    for (const list of lists) {
      const tag = list.type === "ordered-list" ? "ol" : "ul";
      assert.ok(html.includes(`<${tag} class="article-list`));
      for (const item of list.items) assert.ok(html.replace(/<[^>]*>/g, "").includes(escaped(stripInlineMarkdown(item.text))));
    }
    assert.doesNotMatch(html, /<p>- /);
    assert.match(html, /href="https:\/\/sive\.rs\/nowff"[^>]*>Derek Sivers(?:&apos;|&#x27;|') \/now idea<\/a>/);
    assert.match(html, /a simple page for what (?:you(?:&apos;|&#x27;|')re|you’re) actually paying attention to right now\./);
    for (const archived of entries.slice(1)) {
      assert.ok(!html.includes(archived.paragraphs[0]));
    }
  } else {
    assert.match(html, /Nothing here yet\./);
  }
});

test("keeps published writing readable and the visual system intentional", async () => {
  const posts = await readPosts({ includeDrafts: true });
  assert.ok(posts.length > 0);
  assert.ok(posts.every((post) => post.body.length > 0));
  assert.ok(posts.every((post) => /^[a-z0-9-]+$/.test(post.slug)));

  const [siteStyles, articleBody, articlePage, authorMode, themeToggle] = await Promise.all([
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../node_modules/@mxpf/write-placid-core/packages/core/reader/ArticleBody.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../public/author-mode.js", import.meta.url), "utf8"),
    readFile(new URL("../public/theme-toggle.js", import.meta.url), "utf8"),
  ]);
  assert.doesNotMatch(siteStyles, /--step-article-title/);
  assert.match(siteStyles, /--reading-measure: 65ch/);
  assert.match(siteStyles, /\.site\s*\{[^}]*font-size: 16px/s);
  assert.match(siteStyles, /@import "@mxpf\/write-placid-core\/palette\.css"/);
  assert.match(siteStyles, /@import "@mxpf\/write-placid-core\/article-layout\.css"/);
  assert.match(siteStyles, /:root\s*\{[^}]*--blog-background: var\(--th-bg\);[^}]*--blog-foreground: var\(--th-text\);[^}]*--blog-body: var\(--th-text-body\);[^}]*--blog-muted: var\(--th-text-muted\);[^}]*--blog-link: var\(--th-link\);[^}]*color-scheme: light;/s);
  assert.match(siteStyles, /:root\[data-theme="dark"\]\s*\{[^}]*--blog-background: var\(--th-bg\);[^}]*--blog-foreground: var\(--th-text\);[^}]*color-scheme: dark;/s);
  assert.match(siteStyles, /\.theme-toggle\s*\{[^}]*width: 44px;[^}]*height: 44px;/s);
  assert.match(siteStyles, /\.theme-toggle-track\s*\{[^}]*height: 14px;[^}]*margin-top: 15px;[^}]*border-radius: 999px;[^}]*background: var\(--toggle-track\)/s);
  assert.match(siteStyles, /--toggle-track: var\(--th-neutral-600\)/);
  assert.doesNotMatch(siteStyles, /\.theme-toggle-track\s*\{[^}]*border:/s);
  assert.doesNotMatch(siteStyles, /prefers-color-scheme/);
  assert.match(siteStyles, /\.letter-cascade\s*\{[^}]*gap: 0;[^}]*letter-spacing: 0;/s);
  assert.match(siteStyles, /font-family: "Instrument Sans";[^}]*InstrumentSans-Variable\.ttf[^}]*font-weight: 100 900/s);
  assert.match(siteStyles, /font-family: "Instrument Sans";[^}]*InstrumentSans-Italic-Variable\.ttf[^}]*font-style: italic/s);
  assert.match(siteStyles, /\.site\s*\{[^}]*font-size: 16px[^}]*font-weight: 300[^}]*line-height: 24px/s);
  assert.match(siteStyles, /\.article-body em\s*\{[^}]*font-family: "Instrument Sans"[^}]*font-style: italic[^}]*font-weight: 400/s);
  assert.match(siteStyles, /\.site \.desktop-brand\s*\{[^}]*font-weight: 400/s);
  assert.match(siteStyles, /\.index-frame\s*\{[^}]*font-size: 16px[^}]*font-weight: 400[^}]*line-height: 24px/s);
  assert.doesNotMatch(siteStyles, /font-size:\s*15px/);
  assert.match(siteStyles, /\.site \.index-frame \.desktop-brand\s*\{[^}]*font-weight: 400/s);
  assert.match(siteStyles, /\.site \.post-list a\s*\{[^}]*font-weight: 400/s);
  assert.match(siteStyles, /\.site \.footer\s*\{[^}]*font-weight: 400/s);
  assert.match(siteStyles, /\.site \.footer-brand\s*\{[^}]*font-weight: 500/s);
  assert.match(siteStyles, /\.site \.article-header h1\s*\{[^}]*font-size: 16px[^}]*font-weight: 400[^}]*line-height: 24px[^}]*text-wrap: balance/s);
  assert.match(siteStyles, /\.article-header \.article-dek\s*\{[^}]*text-wrap: pretty/s);
  assert.match(siteStyles, /\.article-body p\s*\{[^}]*hanging-punctuation: first[^}]*text-wrap: pretty/s);
  assert.match(siteStyles, /\.site \.article-body h2\s*\{[^}]*margin: 48px 0 24px[^}]*color: var\(--blog-muted\)[^}]*font-size: 12px[^}]*font-weight: 400[^}]*letter-spacing: 0\.06em[^}]*line-height: 24px[^}]*text-transform: uppercase/s);
  assert.match(siteStyles, /\.article-body blockquote\s*\{[^}]*position: relative[^}]*padding: 0 0 0 24px[^}]*margin: 36px 0/s);
  assert.match(siteStyles, /\.article-body blockquote::before\s*\{[^}]*inset-block: 0[^}]*inset-inline-start: 0[^}]*width: 1px[^}]*background: var\(--blog-muted\)/s);
  assert.match(siteStyles, /\.article-body p\.optical-margin-fallback\s*\{[^}]*text-indent: -0\.42em/s);
  assert.match(articleBody, /<h2 key=/);
  assert.match(articleBody, /<blockquote key=/);
  assert.match(articleBody, /optical-margin-fallback/);
  assert.match(articlePage, /className="author-edit-action" hidden/);
  assert.match(articlePage, /className="article-dek"/);
  assert.match(articlePage, /contentDescription\(content\)/);
  assert.match(authorMode, /write-placid-author-mode/);
  assert.match(authorMode, /location\.hash === "#edit"/);
  assert.match(authorMode, /location\.hash === "#edit-off"/);
  assert.match(authorMode, /dataset\.studioUrl/);
  assert.match(themeToggle, /write-placid-theme/);
  assert.match(themeToggle, /data-theme-toggle/);
});

test("supports safe inline italics and links", async () => {
  assert.deepEqual(parseInlineMarkdown("A *strange* [path](https://example.com)."), [
    { type: "text", value: "A " },
    { type: "italic", value: "strange" },
    { type: "text", value: " " },
    { type: "link", value: "path", href: "https://example.com" },
    { type: "text", value: "." },
  ]);
  assert.equal(stripInlineMarkdown("A *strange* [path](https://example.com)."), "A strange path.");
  assert.equal(stripInlineMarkdown("A *[strange path](https://example.com)*."), "A strange path.");
  assert.equal(stripInlineMarkdown("A [*strange path*](https://example.com)."), "A strange path.");
  assert.deepEqual(parseInlineMarkdown("[No](javascript:alert(1))"), [
    { type: "text", value: "[No](javascript:alert(1)" },
    { type: "text", value: ")" },
  ]);

  const italicFont = await stat(
    new URL("../public/fonts/InstrumentSans-Italic-Variable.ttf", import.meta.url),
  );
  assert.ok(italicFont.size > 100_000);
  const regularFont = await stat(
    new URL("../public/fonts/InstrumentSans-Variable.ttf", import.meta.url),
  );
  assert.ok(regularFont.size > 100_000);
});

test("publishes semantic block quotes in articles and RSS", async () => {
  const feed = generateRssFeed([{
    title: "Quote QA",
    slug: "quote-style-qa",
    date: "2026-08-13",
    publishedAt: "2026-08-13T12:00:00.000Z",
    paragraphs: ["Before.", "> A useful interruption.", "After."],
  }]);
  assert.match(feed, /<blockquote><p>A useful interruption\.<\/p><\/blockquote>/);
});

test("calculates reading time and preserves draft status", () => {
  assert.equal(calculateReadingTime("word ".repeat(180)), "1 minute read");
  assert.equal(calculateReadingTime("word ".repeat(181)), "2 minute read");
  assert.equal(
    calculateReadingTime("Read [this note](https://example.com/a/very/long/address) *slowly*."),
    "1 minute read",
  );

  const draft = parsePost(serializePost({
    title: "A private thought",
    slug: "a-private-thought",
    date: "2026-08-06",
    status: "draft",
    body: "Not ready yet.",
  }));
  assert.equal(draft.status, "draft");
  assert.equal(draft.readingTime, "1 minute read");

  const nested = parsePost(serializePost({
    title: "Nested list",
    slug: "nested-list",
    date: "2026-08-06",
    status: "draft",
    body: "- Parent\n\n  - Child one\n  - Child two\n\n- Sibling",
  }));
  assert.deepEqual(nested.paragraphs, [
    "- Parent",
    "  - Child one",
    "  - Child two",
    "- Sibling",
  ]);
});

test("article images are visible without JavaScript and use the packaged fade controller", async () => {
  const [styles, component, packageManifest] = await Promise.all([
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../node_modules/@mxpf/write-placid-core/packages/core/reader/ScrollFadeImage.tsx", import.meta.url), "utf8"),
    readFile(new URL("../../../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(styles, /\.article-body \.article-image \{[\s\S]*--article-image-opacity: 1;/);
  assert.match(styles, /\.article-body \.article-image\[data-scroll-fade-active\] img \{[\s\S]*opacity: var\(--article-image-opacity\)/);
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.article-body \.article-image img \{[\s\S]*opacity: 1;/);
  assert.match(component, /from "@mxpf\/write-placid-core\/scroll-fade"/);
  assert.match(component, /return attachScrollFade\(figure\)/);
  assert.equal(JSON.parse(packageManifest).exports["./scroll-fade"].default, "./packages/core/site/scroll-fade.mjs");
});
