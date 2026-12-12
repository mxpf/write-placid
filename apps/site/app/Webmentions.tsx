import { Webmentions as Mentions } from "@mxpf/write-placid-core/reader/Webmentions";
import webmentionCache from "../data/webmentions.json";

export function Webmentions({ slug }: { slug: string }) {
  return <Mentions slug={slug} webmentionCache={webmentionCache} />;
}
