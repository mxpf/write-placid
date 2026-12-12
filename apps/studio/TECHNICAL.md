# Technical reference

Setup, checks and maintenance details. Start with the [overview](README.md) for a plain-language explanation.

---

# Write Placid Studio

The private editor for a Write Placid publication. It works on phones too.

Studio uses `@mxpf/write-placid-core` for the shared editor, saving, storage, and publishing rules. This app handles sign-in, service connections, and deployment settings.

[Core 1.7.1](https://github.com/mxpf/write-placid/releases/tag/v1.7.1) updates Studio's icons and development tools. Private drafts, summaries, and publishing controls keep their existing behavior. See the [release notes](../../docs/releases/v1.7.1.md) for the changes and upgrade steps.

## Demo Studio

The demo Studio and Drafts MCP run 1.7.1. Studio requires an approved Cloudflare Access sign-in. See the [demo Studio guide](../../TECHNICAL.md#demo-studio) for the link and how to open it from an article's **Edit** link.

Choose **New piece** to create a private draft. Studio saves changes automatically. Wait for **Saved online** before closing the tab. You can reopen the draft in a fresh tab.

Use **Optional dek** below the title for a one-line summary. Studio joins line breaks into one line and saves it with the draft. You can edit it later or clear the field to remove it. Reopen the draft in a fresh tab to check its writing and summary.

To remove a private draft, open it, choose **Delete**, and confirm. Studio removes it from the library and keeps a private recovery copy, including its summary and body. Delete does not remove published writing or drafts with publication history.

Publishing is disabled in the demo, so the **Publish** button is hidden. Saving or deleting a private draft does not change the public site.

The demo uses these settings.

- Set `WRITE_PLACID_STUDIO_D1_PREVIEW=1` to save private drafts in D1, with kDrive disconnected.
- Set `WRITE_PLACID_AUTO_PUBLISH=0` to turn off scheduled publishing.
- Leave `WRITE_PLACID_GITHUB_TOKEN` and `WRITE_PLACID_PUBLIC_CONTRACT_VERSION` unset.

Turning off scheduled publishing alone does not disable manual publishing. The [setup guide](../../docs/SETUP.md#3-add-studio) covers the full Studio setup.

### Demo Drafts MCP

The demo has a separate Drafts MCP Worker connected only to this Studio, with its own sign-in app, storage, and credentials. Add the MCP address in the [demo connection guide](../../TECHNICAL.md#demo-drafts-mcp) to a compatible AI assistant, then sign in with the approved Cloudflare Access account and approve the connection.

Use `save_write_placid_draft` with a title and the complete body in Markdown. To update a private draft, send its exact `slug` or `current_title` and the complete revised body. Put the new name in `title` to rename it. Studio updates the same draft and keeps its identity.

Include `dek` to set or replace the one-line summary. Leave it out of a body update to keep the saved summary, including edits made in Studio. Send `dek: ""` to clear it. Each update still needs a title and the complete body.

If several pieces share a title, use the slug. A missing draft, conflicting title and slug, or piece with publication history returns an error. Studio checks for competing edits before saving. If it reports a conflict, reopen the draft and compare the writing before trying again.

Reopen Studio in a fresh tab to read the updated draft. Drafts MCP cannot publish or delete writing. Use Studio's **Delete** button to remove a private draft and keep a private recovery copy. Publishing stays disabled and **Publish** stays hidden.

After deploying 1.7.1, we checked private draft saves and updates in Studio and Drafts MCP, saving summaries, and reopening in fresh tabs. Updates changed the same draft without duplicates. Drafts MCP kept a summary edited in Studio when `dek` was left out, and replaced it when supplied. We removed the test drafts with **Delete** and confirmed that their private recovery copies kept the final writing and summaries.

The [Drafts MCP README](../drafts-mcp/README.md) explains the draft fields and how to set up your own connection.

## How it works

In the shared core, `studio/Studio.tsx` owns the editor selection, uploads and document updates. `studio/EditorDialogs.tsx` renders the link and image forms and handles keyboard focus. Run `npm run check` at the repository root to exercise both dialogs in the demo.

- The demo stores private drafts in D1. With kDrive connected, Studio keeps writing there and uses D1 for cached data, draft order, sync records, and recovery copies.
- When publishing is enabled, Studio checks all the writing and sends Markdown, `content/identity-manifest.json`, and a public SHA-256 revision index to GitHub in one commit without overwriting its history. It verifies the proposed files and configured branch before reporting a successful publication.
- Drafts can be reordered on desktop without changing public-site ordering.
- Published revisions receive optional `updatedAt` metadata so the public site can show a quiet “Last edited” note.
- The optional one-line summary stays with the writing in Studio, kDrive, D1, and Drafts MCP updates. Public snapshots include it when publishing is enabled.
- Google Docs synchronization remains optional and detects conflicts when both copies changed.
- KDrive supports `Drafts`, `Published`, `Pages`, `Now/Drafts`, `Now/Published`, and private `Images`, including nested folders. Fresh inventory and strong ETags prevent stale fallback or competing overwrites.
- Saving and publishing are distinct. The starter keeps scheduled auto-publication off; set `WRITE_PLACID_AUTO_PUBLISH=1` only for an installation that explicitly wants the schedule to publish.
- Manual Publish reconciles the exact editor revision against a fresh KDrive read and reports `Live now` only after the deployed revision index matches it.

kDrive, Google Docs, and Drafts MCP are optional. The demo uses D1, Cloudflare Access, and its separate Drafts MCP connection. Publishing to your own site also needs GitHub access and the publishing settings below.

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

For private drafts with publishing disabled, use the demo settings above. The example file enables `WRITE_PLACID_PUBLIC_CONTRACT_VERSION`, so remove that setting for this mode. Follow the [setup guide](../../docs/SETUP.md#3-add-studio) to configure D1.

## Configuration

- `WRITE_PLACID_GITHUB_OWNER`, `WRITE_PLACID_GITHUB_REPO`, and `WRITE_PLACID_GITHUB_BRANCH` select the publication repository.
- `WRITE_PLACID_GITHUB_CONTENT_ROOT` defaults to `apps/site`, matching this monorepo.
- `WRITE_PLACID_STUDIO_D1_PREVIEW=1` enables private draft storage in D1 when kDrive is disconnected.
- `WRITE_PLACID_PUBLIC_CONTRACT_VERSION=1` enables publishing after migration verification. Publishing also requires `WRITE_PLACID_GITHUB_TOKEN`. Leave both unset for the demo's private draft mode.
- `WRITE_PLACID_MIGRATION_MODE=1` pauses synchronization during a reviewed migration.
- `WRITE_PLACID_AUTO_PUBLISH=0` turns off scheduled publishing. Use `1` only when you want the kDrive schedule to publish automatically.
- `WRITE_PLACID_KDRIVE_*` values enable optional KDrive WebDAV synchronization.
- `WRITE_PLACID_DRIVE_BRIDGE_*` values enable optional Google Docs synchronization.
- `WRITE_PLACID_INTERNAL_TOKEN` authorizes the private Drafts MCP connection. It must match that Worker's `STUDIO_API_TOKEN` and be unique to the connection.
- Cloudflare Access uses `CLOUDFLARE_ACCESS_TEAM_DOMAIN`, `CLOUDFLARE_ACCESS_AUD`, and `WRITE_PLACID_STUDIO_EMAIL`.

Never commit credentials, live database IDs, private document IDs, or populated environment files.

## Upgrade to 1.7.1

Back up your writing and private recovery data first. Follow the [1.7.1 upgrade guide](../../docs/SETUP.md#upgrade-to-171) to update Site and Studio together. If your site installs the core as a dependency, use the verified release package and commit the updated lockfile. This repository's apps use the local core; keep that dependency when updating a copy of the template. Writing and private drafts keep their existing format, and public snapshot contract `1` is unchanged.

Studio's type check uses TypeScript 7.0.2. Its lint tools use Microsoft's TypeScript 6 compatibility API, installed under the `typescript` alias; the compiler is installed as `typescript-compiler`. Keep both aliases and use the included commands. ESLint 10 runs the React, hooks, TypeScript, Next.js, and accessibility checks.

For custom clients moving from a version before 1.7.0, follow the [1.7.0 client upgrade notes](../../docs/releases/v1.7.0.md#upgrading-an-existing-installation).

Keep your Worker name, database, service connections, sign-in settings, secrets, and publishing settings in place. Run the [full project checks](../../TECHNICAL.md#run-the-checks), plus Studio's lint and type checks, before deploying. Verify private drafts and summaries as described in the [setup checks](../../docs/SETUP.md#6-check-the-setup).

The demo is already running 1.7.1, with publishing disabled and **Publish** hidden. Other installations choose when to upgrade and deploy. The GitHub release provides a package to install; it does not deploy it to your site or publish any writing.

## Checks and deployment

```bash
npm run lint
npm run typecheck
npm test
npm run types
npm run db:generate
npm run deploy
```

The deploy command builds the app, deploys it with the Cloudflare configuration, and preserves hosted secrets.

See [the editorial contract](docs/editorial-contract.md), [caption format](docs/caption-format.md), and [scheduler diagnostics](docs/scheduler-diagnostics.md) before migrating an existing installation.
