import { ArticleLayout } from "@mxpf/write-placid-core/reader/Layout";
import type { Metadata } from "next";
import { ArticleBody } from "../ArticleBody";
import { Footer } from "../Footer";
import { LetterCascade } from "../LetterCascade";
import { Webmentions } from "../Webmentions";
import { buildSocialMetadata, contentDescription } from "@mxpf/write-placid-core/site";
import { InlineText } from "../InlineText";
import { getPost, getStandalonePage, posts, standalonePages } from "../posts";
import { siteConfig } from "../site-config";
import { sitePath } from "../site-path";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [...posts, ...standalonePages].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = getPost(slug) || getStandalonePage(slug);
  return {
    title: content?.title,
    description: content ? contentDescription(content) : undefined,
    alternates: content ? { canonical: `/${slug}`, types: { "application/rss+xml": "/rss.xml" } } : undefined,
    ...(content ? buildSocialMetadata(content, { siteName: siteConfig.name, siteUrl: siteConfig.url, fallbackImage: "/og.png", pathname: `/${slug}` }) : {}),
  };
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  const content = post || getStandalonePage(slug);
  if (!content) return <main className="site article-page"><div className="article-frame"><a className="desktop-brand" href={sitePath("/")}><LetterCascade text={siteConfig.name} /></a><article className="article-column"><h1>Nothing here yet.</h1><p><a href={sitePath("/")}>Back to the notes.</a></p></article></div></main>;
  return (
    <ArticleLayout id={content.id} slug={slug} title={content.title} brand={<a className="desktop-brand" href={sitePath("/")}><LetterCascade text={siteConfig.name} /></a>}>
      <header className="article-header">
        <h1>{content.title}</h1>
        {content.dek ? <p className="article-dek"><InlineText text={content.dek} /></p> : null}
        {post ? <p>{post.date}</p> : null}
        {post ? <p>{post.readingTime}</p> : null}
        <p className="author-edit-action" hidden><a href={siteConfig.studioUrl || sitePath("/")}>Edit</a></p>
      </header>
      <div className="article-body">
        <ArticleBody paragraphs={content.paragraphs} />
        {post?.source ? <p className="article-source"><a href={post.source.href}>{post.source.label}</a></p> : null}
        {post?.updatedAt ? <p className="article-last-edited"><em>Last edited {post.updatedAt}</em></p> : null}
      </div>
      {post ? <Webmentions slug={slug} /> : null}
      <Footer showBrand revealAtEnd />
    </ArticleLayout>
  );
}
