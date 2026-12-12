# Write Placid Studio

Studio is Write Placid's private editor. It lets you write and revise drafts from a computer or phone, with changes saved online.

The [demo Studio](https://write-placid-studio.maxpfennighaus.workers.dev/) requires an approved sign-in. It does not offer open registration, and publishing is disabled there.

## Writing and saving

If you cut a paragraph on your phone, then add an ending in an older desktop tab, Studio can flag a conflict. Copy the unsaved ending before reloading. Open the latest draft, put the ending where it belongs and check that the paragraph is still gone.

Choose **New piece** to start a private draft. Give it a title, write the body and, if useful, add a one-line summary. Changes save automatically. Wait for **Saved online** before closing the tab.

Saving a draft does not publish it. Deleting an unpublished draft removes it from the library while keeping a private recovery copy. The editor checks for competing changes so an older copy does not silently replace newer work.

On installations configured for publishing, the publishing step sends an approved revision through GitHub to the public website. **Live now** follows checks against the published revision. That connection must be set up for the installation; it is not enabled in the demo.

## Optional ways to work

An [AI draft connection](../drafts-mcp/README.md) can create or update private drafts through a compatible assistant. It cannot publish or delete pieces.

Studio can use its hosted draft database or an optional kDrive connection. A [Google Docs bridge](google-apps-script/README.md) is another optional connection for working drafts. These services need their own configuration; signing into the demo does not set them up for you.

## Running your own editor

Start with the [setup guide](../../docs/SETUP.md). The [technical reference](TECHNICAL.md) retains the storage choices, sign-in requirements, development commands, publishing checks and upgrade precautions. Back up drafts and confirm recovery before changing an existing installation.
