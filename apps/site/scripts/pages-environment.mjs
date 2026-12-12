import { pathToFileURL } from "node:url";
import config from "../site.config.json" with { type: "json" };

// Use the publication's URL for canonical links, asset prefixes and reader links.
export function pagesEnvironment(repository, configuredUrl, demoUrl = "") {
  const [owner, project] = repository.split("/");
  if (!owner || !project) throw new Error("Expected a GitHub owner and repository");
  const host = owner.toLowerCase() + ".github.io";
  const path = project.toLowerCase() === host ? "" : "/" + project;
  const fallback = demoUrl || "https://" + host + path;
  const value = configuredUrl.replace(/\/+$/, "");
  const url = new URL(value === "https://example.com" ? fallback : value);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new Error("Use the publication's HTTPS address without credentials, a query or a fragment");
  }
  const base = url.pathname.replace(/\/+$/, "");
  return {
    WRITE_PLACID_SITE_URL: url.origin + base,
    PAGES_BASE_PATH: base,
    NEXT_PUBLIC_PAGES_BASE_PATH: base,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const settings = pagesEnvironment(process.env.GITHUB_REPOSITORY || "", config.url, process.env.DEMO_SITE_URL);
  for (const [key, value] of Object.entries(settings)) console.log(key + "=" + value);
}
