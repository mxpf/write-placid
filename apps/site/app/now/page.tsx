import { ArticleLayout } from "@mxpf/write-placid-core/reader/Layout";
import type { Metadata } from "next";
import { ArticleBody } from "../ArticleBody";
import { Footer } from "../Footer";
import { InlineText } from "../InlineText";
import { LetterCascade } from "../LetterCascade";
import { stripInlineMarkdown } from "../inline-markdown";
import { currentNow } from "../posts";
import { siteConfig } from "../site-config";
import { sitePath } from "../site-path";

export const metadata: Metadata = {
  title: "Now",
  description: currentNow
    ? stripInlineMarkdown(currentNow.dek || currentNow.paragraphs[0])
    : "What is holding my attention now.",
  alternates: {
    canonical: "/now",
    types: { "application/rss+xml": "/rss.xml" },
  },
};

export default function NowPage() {
  return (
    <ArticleLayout slug={currentNow?.slug || ""} title="Now" brand={<a className="desktop-brand" href={sitePath("/")}><LetterCascade text={siteConfig.name} /></a>}>
      <header className="article-header">
        <h1>Now</h1>
        {currentNow?.dek ? <p className="article-dek"><InlineText text={currentNow.dek} /></p> : null}
        {currentNow ? <p>{currentNow.date}</p> : null}
        {currentNow ? (
          <p className="author-edit-action" hidden>
            <a href={siteConfig.studioUrl || sitePath("/")}>Edit</a>
          </p>
        ) : null}
      </header>
      <div className="article-body">
        {currentNow ? (
          <>
            <ArticleBody paragraphs={currentNow.paragraphs} />
            <p>
              This page is inspired by <a href="https://sive.rs/nowff">Derek Sivers&apos; /now idea</a>: a simple page for what you&apos;re actually paying attention to right now.
            </p>
          </>
        ) : <p>Nothing here yet.</p>}
      </div>
      <Footer showBrand revealAtEnd />
    </ArticleLayout>
  );
}
