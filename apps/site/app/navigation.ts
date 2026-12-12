import { siteConfig } from "./site-config";
import { sitePath } from "./site-path";

export const navigation = {
  name: siteConfig.name,
  home: sitePath("/"),
  groups: [
    [
      ...(siteConfig.authorUrl ? [{ label: "Work", href: siteConfig.authorUrl, rel: "me" }] : []),
      { label: "About", href: sitePath("/about") },
      { label: "Links", href: sitePath("/links") },
      { label: "Now", href: sitePath("/now") },
    ],
    [
      ...(siteConfig.statsUrl ? [{ label: "Stats", href: siteConfig.statsUrl }] : []),
      { label: "RSS", href: sitePath("/rss.xml"), type: "application/rss+xml" },
    ],
  ],
};
