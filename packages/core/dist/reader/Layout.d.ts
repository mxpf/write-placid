import type { ReactNode } from "react";
type Entry = {
    slug: string;
    title: string;
    date: string;
    readingTime: string;
};
export declare function PublicationIndex({ intro, name, posts, href, detail, footer }: {
    intro: ReactNode;
    name: string;
    posts: readonly Entry[];
    href: (path: string) => string;
    detail: "date" | "readingTime";
    footer: ReactNode;
}): import("react").JSX.Element;
export declare function ArticleLayout({ id, slug, title, brand, progress, children }: {
    id?: string;
    slug: string;
    title: string;
    brand: ReactNode;
    progress?: ReactNode;
    children: ReactNode;
}): import("react").JSX.Element;
export {};
//# sourceMappingURL=Layout.d.ts.map