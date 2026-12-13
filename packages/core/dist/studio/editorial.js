import { snapshotPath, serializeWritingDocument } from "./content.js";
export const publicPublicationManifestPath = "public/write-placid-publication.json";
export function publicRevisionForDocument(publication, id) {
    return publication?.version === 1
        ? publication.documents?.find((document) => document.id === id)?.revision || ""
        : "";
}
export function livePublicationMatches(pageAvailable, publication, id, revision) {
    return Boolean(pageAvailable && revision && publicRevisionForDocument(publication, id) === revision);
}
async function sha256(value) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
export function publicUrl(document) {
    return document.type === "now" ? "/now.html" : `/${document.slug}.html`;
}
export function internalReferences(body) {
    return [...body.matchAll(/\]\(doc:([^\s)#]+)(?:#[^\s)]*)?\)/g)].map((match) => decodeURIComponent(match[1]));
}
export function validateRepository(documents) {
    const errors = [];
    const ids = new Map();
    const paths = new Set();
    const slugs = new Set();
    const urls = new Map();
    const redirects = new Map();
    for (const document of documents) {
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(document.id))
            errors.push(`Invalid ID: ${document.id}`);
        if (ids.has(document.id))
            errors.push(`Duplicate ID: ${document.id}`);
        ids.set(document.id, document);
        try {
            if (snapshotPath(document.type, document.publicPath || document.path.split("/").at(-1) || "") !== document.path)
                errors.push(`Snapshot path does not match publicPath: ${document.path}`);
        }
        catch (error) {
            errors.push(String(error));
        }
        if (slugs.has(document.slug))
            errors.push(`Duplicate slug: ${document.slug}`);
        slugs.add(document.slug);
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(document.slug))
            errors.push(`Invalid slug: ${document.slug}`);
        if (!/^content\/(posts|pages|now)\/[a-z0-9][a-z0-9._-]*\.md$/.test(document.path))
            errors.push(`Invalid snapshot path: ${document.path}`);
        const directory = document.type === "post" ? "posts" : document.type === "page" ? "pages" : "now";
        if (!document.path.startsWith(`content/${directory}/`))
            errors.push(`Snapshot path has wrong document type: ${document.path}`);
        if (paths.has(document.path))
            errors.push(`Duplicate snapshot path: ${document.path}`);
        paths.add(document.path);
        // Now entries intentionally share an aggregate public URL.
        if (document.type !== "now" && ["now", "index"].includes(document.slug))
            errors.push(`Reserved public URL: ${document.slug}`);
        const url = document.type === "now" ? `now:${document.slug}` : publicUrl(document);
        if (urls.has(url))
            errors.push(`Duplicate slug/URL: ${url}`);
        urls.set(url, document.id);
    }
    for (const document of documents) {
        if (document.legacyIds && (!Array.isArray(document.legacyIds) || document.legacyIds.some((id) => typeof id !== "string" || !id))) {
            errors.push(`Invalid legacyIds: ${document.id}`);
            continue;
        }
        for (const id of document.legacyIds || []) {
            if (ids.has(id) && ids.get(id).id !== document.id)
                errors.push(`Legacy ID collision: ${id}`);
            ids.set(id, document);
        }
    }
    for (const document of documents) {
        if (!Array.isArray(document.aliases)) {
            errors.push(`Invalid aliases: ${document.id}`);
            continue;
        }
        for (const alias of document.aliases) {
            if (typeof alias !== "string" || !/^\/[a-z0-9][a-z0-9/_-]*\.html$/.test(alias))
                errors.push(`Invalid alias: ${alias}`);
            if (urls.has(alias) || alias === "/now.html" || redirects.has(alias))
                errors.push(`Alias collision: ${alias}`);
            redirects.set(alias, publicUrl(document));
        }
        for (const id of internalReferences(document.body + (document.source?.href ? ` [source](${document.source.href})` : ""))) {
            const target = ids.get(id);
            if (!target)
                errors.push(`Unresolved internal reference: ${document.id} -> ${id}`);
            else if (document.status === "published" && target.status !== "published")
                errors.push(`Published document references private document: ${document.id} -> ${id}`);
        }
    }
    for (const start of redirects.keys()) {
        const seen = new Set();
        let cursor = start;
        while (cursor && redirects.has(cursor)) {
            if (seen.has(cursor)) {
                errors.push(`Redirect loop: ${start}`);
                break;
            }
            seen.add(cursor);
            cursor = redirects.get(cursor);
        }
    }
    return [...new Set(errors)];
}
export function assertValidRepository(documents) {
    const errors = validateRepository(documents);
    if (errors.length)
        throw new Error(errors.join("\n"));
}
// Match the site content graph before any publication writes. Drafts can still contain unfinished paths.
export function assertPublishableRepository(documents) {
    assertValidRepository(documents);
    const published = documents.filter(document => document.status === "published");
    const routes = new Set(published.map(document => publicUrl(document)));
    for (const document of published) {
        for (const match of document.body.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
            const href = match[1];
            if (!href.startsWith("/") || href.startsWith("/images/"))
                continue;
            const route = href.split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, "").replace(/\.html$/, "");
            if (route && !routes.has("/" + route + ".html")) {
                throw new Error(document.slug + " links to an unknown internal URL " + href);
            }
        }
    }
}
export function buildPublicSnapshot(documents) {
    assertPublishableRepository(documents);
    const byId = new Map(documents.flatMap((document) => [document.id, ...(document.legacyIds || [])].map((id) => [id, document])));
    const published = documents.filter((document) => document.status === "published");
    const files = {};
    for (const document of published) {
        const body = document.body.replace(/\]\(doc:([^\s)#]+)(#[^\s)]*)?\)/g, (_, id, fragment = "") => `](${publicUrl(byId.get(decodeURIComponent(id)))}${fragment})`);
        const source = document.source?.href.startsWith("doc:")
            ? { ...document.source, href: document.source.href.replace(/^doc:([^#]+)(#.*)?$/, (_, id, fragment = "") => `${publicUrl(byId.get(decodeURIComponent(id)))}${fragment}`) }
            : document.source;
        files[snapshotPath(document.type, document.publicPath || document.path.split("/").at(-1))] = serializeWritingDocument({ ...document, body, source, legacyIds: [] });
    }
    const manifest = {
        version: 1,
        documents: published.map((document) => ({ id: document.id, type: document.type, slug: document.slug, path: document.path, url: publicUrl(document), aliases: document.aliases || [] })),
        redirects: Object.fromEntries(published.flatMap((document) => (document.aliases || []).map((alias) => [alias, publicUrl(document)]))),
    };
    files["content/identity-manifest.json"] = `${JSON.stringify(manifest, null, 2)}\n`;
    return { manifest, files };
}
/** Add a public, non-sensitive revision index used to verify static deployment. */
export async function buildPublishablePublicSnapshot(documents) {
    const snapshot = buildPublicSnapshot(documents);
    const published = documents
        .filter((document) => document.status === "published")
        .sort((a, b) => a.path.localeCompare(b.path));
    const publicationDocuments = await Promise.all(published.map(async (document) => ({
        id: document.id,
        path: document.path,
        url: publicUrl(document),
        revision: await sha256(snapshot.files[document.path]),
    })));
    const publication = { version: 1, documents: publicationDocuments };
    snapshot.files[publicPublicationManifestPath] = `${JSON.stringify(publication, null, 2)}\n`;
    return {
        ...snapshot,
        publication,
        revisions: Object.fromEntries(publicationDocuments.map((document) => [document.id, document.revision])),
    };
}
//# sourceMappingURL=editorial.js.map