import { useEffect, useRef } from "react";
import { CaptionEditor } from "./CaptionEditor.tsx";
import type { WritingDocument } from "./content.ts";
import { smartenQuotes } from "./smart-quotes.ts";
import { studioConfig } from "./studio-config.ts";

function dialogKeyDown(
  event: React.KeyboardEvent<HTMLElement>,
  dialog: HTMLElement | null,
  close: () => void,
) {
  if (event.key === "Escape") {
    event.preventDefault();
    close();
    return;
  }
  if (event.key !== "Tab" || !dialog) return;
  const controls = dialog.querySelectorAll<HTMLElement>(
    'input:not(:disabled), select:not(:disabled), button:not(:disabled), [contenteditable="true"]',
  );
  if (!controls.length) return;
  const first = controls[0];
  const last = controls[controls.length - 1];
  const boundary = event.shiftKey ? first : last;
  if (document.activeElement === boundary) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus({ preventScroll: true });
  }
}

export function LinkDialog({
  documents, currentId, linkMode, linkLabel, setLinkLabel, linkHref, setLinkHref,
  closeLinkDialog, removeLink, saveLink,
}: {
  documents: readonly Pick<WritingDocument, "id" | "title">[];
  currentId?: string;
  linkMode: "add" | "edit";
  linkLabel: string;
  setLinkLabel: (label: string) => void;
  linkHref: string;
  setLinkHref: (href: string) => void;
  closeLinkDialog: () => void;
  removeLink: () => void;
  saveLink: () => void;
}) {
  const linkTextRef = useRef<HTMLInputElement>(null);
  const linkDialogRef = useRef<HTMLElement>(null);
  useEffect(() => {
    linkTextRef.current?.focus({ preventScroll: true });
  }, []);
  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLElement>) =>
    dialogKeyDown(event, linkDialogRef.current, closeLinkDialog);

  return (
    <div className="dialog-backdrop">
      <button className="dialog-dismiss" type="button" aria-label="Close link dialog" onClick={closeLinkDialog} />
      <section ref={linkDialogRef} className="link-dialog" role="dialog" aria-modal="true" aria-labelledby="link-title">
        <h2 id="link-title">{linkMode === "edit" ? "Edit link" : "Add a link"}</h2>
        <label>
          <span>Text</span>
          <input ref={linkTextRef} value={linkLabel} onChange={(event) => setLinkLabel(smartenQuotes(event.target.value))} onKeyDown={handleDialogKeyDown} />
        </label>
        <label>
          <span>Web address</span>
          <input value={linkHref} onChange={(event) => setLinkHref(event.target.value)} inputMode="url" placeholder="https://" onKeyDown={handleDialogKeyDown} />
        </label>
          <label htmlFor="internal-link">Or link to a {studioConfig.publicationName} piece</label>
          <select id="internal-link" value="" onChange={(event) => {
            const target = documents.find((item) => item.id === event.target.value);
            if (target) { setLinkHref(`doc:${encodeURIComponent(target.id)}`); if (!linkLabel) setLinkLabel(target.title); }
          }}>
            <option value="">Choose a piece</option>
            {documents.filter((item) => item.id !== currentId).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        <div className="dialog-actions">
          {linkMode === "edit" ? (
            <button className="remove-link-button" type="button" onClick={removeLink} onKeyDown={handleDialogKeyDown}>Remove link</button>
          ) : null}
          <button type="button" onClick={closeLinkDialog} onKeyDown={handleDialogKeyDown}>Cancel</button>
          <button type="button" onClick={saveLink} onKeyDown={handleDialogKeyDown}>{linkMode === "edit" ? "Update link" : "Add link"}</button>
        </div>
      </section>
    </div>
  );
}

export function ImageDialog({
  imageMode, imageUploading, setImageFile, imageAlt, setImageAlt,
  imageCaption, setImageCaption, closeImageDialog, saveImage,
}: {
  imageMode: "add" | "edit";
  imageUploading: boolean;
  setImageFile: (file: File | null) => void;
  imageAlt: string;
  setImageAlt: (alt: string) => void;
  imageCaption: string;
  setImageCaption: (caption: string) => void;
  closeImageDialog: () => void;
  saveImage: () => void;
}) {
  const imageDialogRef = useRef<HTMLElement>(null);
  const imageAltRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const initialFocus = imageMode === "edit" ? imageAltRef.current : imageDialogRef.current?.querySelector<HTMLInputElement>('input[type="file"]');
    initialFocus?.focus({ preventScroll: true });
  }, [imageMode]);
  const handleImageDialogKeyDown = (event: React.KeyboardEvent<HTMLElement>) =>
    dialogKeyDown(event, imageDialogRef.current, closeImageDialog);

  return (
    <div className="dialog-backdrop">
      <button className="dialog-dismiss" type="button" aria-label="Close image dialog" onClick={closeImageDialog} />
      {/* The modal owns Escape handling and the focus trap for all descendants. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <section ref={imageDialogRef} className="link-dialog image-dialog" role="dialog" aria-modal="true" aria-labelledby="image-title" onKeyDown={handleImageDialogKeyDown}>
        <h2 id="image-title">{imageMode === "edit" ? "Edit image" : "Add an image"}</h2>
        {imageMode === "add" ? <label>
          <span>Image file</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={imageUploading}
            onChange={(event) => setImageFile(event.target.files?.[0] || null)}
          />
        </label> : null}
        <label>
          <span>Image description</span>
          <input ref={imageAltRef} value={imageAlt} onChange={(event) => setImageAlt(event.target.value)} placeholder="What the image shows" disabled={imageUploading} aria-describedby="image-description-help" />
        </label>
        <p id="image-description-help">Describe the image for people using screen readers.</p>
        <CaptionEditor value={imageCaption} onChange={setImageCaption} disabled={imageUploading} />
        {imageMode === "add" ? <p>JPEG, PNG, WebP, or GIF · 8 MB maximum</p> : null}
        <div className="dialog-actions">
          <button type="button" onClick={closeImageDialog} disabled={imageUploading}>Cancel</button>
          <button type="button" onClick={saveImage} disabled={imageUploading}>{imageUploading ? "Adding…" : imageMode === "edit" ? "Save image" : "Add image"}</button>
        </div>
      </section>
    </div>
  );
}
