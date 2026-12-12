# Write Placid website

This is the part of Write Placid that readers visit. It turns your writing into finished web pages. The private Studio editor is optional; the public site can run without it.

## Editing the content

If Studio publishes to this site, make corrections in Studio. The next export can replace edits made directly in the site repository. For a standalone site, edit the Markdown here.

Writing lives in the `content` folder as Markdown: ordinary text with simple marks for headings, emphasis and links. `site.config.json` holds the publication's settings.

Normal builds include published pieces. A separate staging build includes drafts for private review; keep that preview private.

An optional one-line summary appears below a piece's title and can be used when the piece is shared. Without it, the first paragraph supplies the summary. A published revision can also show a quiet **Last edited** note. Image captions support text, italics and links.

Each document has a permanent identifier and web address, plus records of any older addresses. Preserve those when editing. They keep existing links and references working. The [content guide](docs/content-contract.md) explains the fields and the checks that protect them.

## Optional connections

Webmentions let another website tell you it has linked to a piece. When enabled, those mentions are collected while the site is built. Readers do not need to contact the outside service, and a failed update keeps the last good copy.

The [setup guide](../../docs/SETUP.md) covers publishing and connecting the optional editor and reading report. The [technical reference](TECHNICAL.md) contains local preview commands, export settings and development checks. Those checks help find problems; they are not a blanket guarantee of accessibility.
