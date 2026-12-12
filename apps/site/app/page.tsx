import { PublicationIndex } from "@mxpf/write-placid-core/reader/Layout";
import type { Metadata } from "next";
import { Footer } from "./Footer";
import { LetterCascade } from "./LetterCascade";
import { posts } from "./posts";
import { siteConfig } from "./site-config";
import { sitePath } from "./site-path";

const staticExport = process.env.STATIC_EXPORT === "1";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/rss.xml" },
  },
};

export default function Home() {
  return (
    <PublicationIndex
      name={siteConfig.name}
      intro={
        <div className="index-intro">
          <a className="desktop-brand" href={sitePath("/")}><LetterCascade text={siteConfig.name} /></a>
          <p>{siteConfig.description}</p>
          <p className="index-note">A calm, self-owned place for essays, notes, links, and whatever comes next.</p>
        </div>
      }
      posts={posts}
      detail="readingTime"
      href={slug => sitePath(`/${slug}${staticExport ? ".html" : ""}`)}
      footer={<Footer showBrand />}
    />
  );
}
