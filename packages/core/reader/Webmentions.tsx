type Webmention = {
  url: string;
  label: string;
  received?: string;
};

type WebmentionCache = {
  posts: Record<string, Webmention[]>;
};

export function Webmentions({ slug, webmentionCache }: { slug: string; webmentionCache: WebmentionCache }) {
  const mentions = webmentionCache.posts[slug] ?? [];
  if (mentions.length === 0) return null;

  return (
    <section className="webmentions" aria-labelledby="webmentions-title">
      <h2 id="webmentions-title">Mentioned by</h2>
      <ul>
        {mentions.map((mention) => (
          <li key={mention.url}>
            <a href={mention.url} rel="noreferrer">{mention.label}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
