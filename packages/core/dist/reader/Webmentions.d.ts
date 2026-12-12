type Webmention = {
    url: string;
    label: string;
    received?: string;
};
type WebmentionCache = {
    posts: Record<string, Webmention[]>;
};
export declare function Webmentions({ slug, webmentionCache }: {
    slug: string;
    webmentionCache: WebmentionCache;
}): import("react").JSX.Element | null;
export {};
//# sourceMappingURL=Webmentions.d.ts.map