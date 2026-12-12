import type { ReactNode } from "react";

type Entry = { slug: string; title: string; date: string; readingTime: string };

export function PublicationIndex({ intro, name, posts, href, detail, footer }: {
  intro: ReactNode;
  name: string;
  posts: readonly Entry[];
  href: (path: string) => string;
  detail: "date" | "readingTime";
  footer: ReactNode;
}) {
  return (
    <main className="site index-page">
      <div className="index-frame">
        {intro}
        <div className="index-column">
          <h1 className="sr-only">{name}</h1>
          <ol className="post-list">
            {posts.map(post => (
              <li key={post.slug}>
                {detail === "date" ? (
                  <>
                    <a href={href(post.slug)}>{post.title}</a>
                    <time className="post-date">{post.date}</time>
                  </>
                ) : (
                  <a href={href(post.slug)}>
                    <span>{post.title}</span>
                    <span className="post-meta">{post.readingTime}</span>
                  </a>
                )}
              </li>
            ))}
          </ol>
          {footer}
        </div>
      </div>
    </main>
  );
}

export function ArticleLayout({ id, slug, title, brand, progress, children }: {
  id?: string;
  slug: string;
  title: string;
  brand: ReactNode;
  progress?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="site article-page">
      {progress}
      <div className="article-frame">
        {brand}
        <article className="article-column" data-content-id={id} data-content-slug={slug} data-content-title={title}>
          {children}
        </article>
      </div>
    </main>
  );
}
