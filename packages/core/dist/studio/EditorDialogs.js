import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { CaptionEditor } from "./CaptionEditor.js";
import { smartenQuotes } from "./smart-quotes.js";
import { studioConfig } from "./studio-config.js";
function dialogKeyDown(event, dialog, close) {
    if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
    }
    if (event.key !== "Tab" || !dialog)
        return;
    const controls = dialog.querySelectorAll('input:not(:disabled), select:not(:disabled), button:not(:disabled), [contenteditable="true"]');
    if (!controls.length)
        return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    const boundary = event.shiftKey ? first : last;
    if (document.activeElement === boundary) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus({ preventScroll: true });
    }
}
export function LinkDialog({ documents, currentId, linkMode, linkLabel, setLinkLabel, linkHref, setLinkHref, closeLinkDialog, removeLink, saveLink, }) {
    const linkTextRef = useRef(null);
    const linkDialogRef = useRef(null);
    useEffect(() => {
        linkTextRef.current?.focus({ preventScroll: true });
    }, []);
    const handleDialogKeyDown = (event) => dialogKeyDown(event, linkDialogRef.current, closeLinkDialog);
    return (_jsxs("div", { className: "dialog-backdrop", children: [_jsx("button", { className: "dialog-dismiss", type: "button", "aria-label": "Close link dialog", onClick: closeLinkDialog }), _jsxs("section", { ref: linkDialogRef, className: "link-dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": "link-title", children: [_jsx("h2", { id: "link-title", children: linkMode === "edit" ? "Edit link" : "Add a link" }), _jsxs("label", { children: [_jsx("span", { children: "Text" }), _jsx("input", { ref: linkTextRef, value: linkLabel, onChange: (event) => setLinkLabel(smartenQuotes(event.target.value)), onKeyDown: handleDialogKeyDown })] }), _jsxs("label", { children: [_jsx("span", { children: "Web address" }), _jsx("input", { value: linkHref, onChange: (event) => setLinkHref(event.target.value), inputMode: "url", placeholder: "https://", onKeyDown: handleDialogKeyDown })] }), _jsxs("label", { htmlFor: "internal-link", children: ["Or link to a ", studioConfig.publicationName, " piece"] }), _jsxs("select", { id: "internal-link", value: "", onChange: (event) => {
                            const target = documents.find((item) => item.id === event.target.value);
                            if (target) {
                                setLinkHref(`doc:${encodeURIComponent(target.id)}`);
                                if (!linkLabel)
                                    setLinkLabel(target.title);
                            }
                        }, children: [_jsx("option", { value: "", children: "Choose a piece" }), documents.filter((item) => item.id !== currentId).map((item) => _jsx("option", { value: item.id, children: item.title }, item.id))] }), _jsxs("div", { className: "dialog-actions", children: [linkMode === "edit" ? (_jsx("button", { className: "remove-link-button", type: "button", onClick: removeLink, onKeyDown: handleDialogKeyDown, children: "Remove link" })) : null, _jsx("button", { type: "button", onClick: closeLinkDialog, onKeyDown: handleDialogKeyDown, children: "Cancel" }), _jsx("button", { type: "button", onClick: saveLink, onKeyDown: handleDialogKeyDown, children: linkMode === "edit" ? "Update link" : "Add link" })] })] })] }));
}
export function ImageDialog({ imageMode, imageUploading, setImageFile, imageAlt, setImageAlt, imageCaption, setImageCaption, closeImageDialog, saveImage, }) {
    const imageDialogRef = useRef(null);
    const imageAltRef = useRef(null);
    useEffect(() => {
        const initialFocus = imageMode === "edit" ? imageAltRef.current : imageDialogRef.current?.querySelector('input[type="file"]');
        initialFocus?.focus({ preventScroll: true });
    }, [imageMode]);
    const handleImageDialogKeyDown = (event) => dialogKeyDown(event, imageDialogRef.current, closeImageDialog);
    return (_jsxs("div", { className: "dialog-backdrop", children: [_jsx("button", { className: "dialog-dismiss", type: "button", "aria-label": "Close image dialog", onClick: closeImageDialog }), _jsxs("section", { ref: imageDialogRef, className: "link-dialog image-dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": "image-title", onKeyDown: handleImageDialogKeyDown, children: [_jsx("h2", { id: "image-title", children: imageMode === "edit" ? "Edit image" : "Add an image" }), imageMode === "add" ? _jsxs("label", { children: [_jsx("span", { children: "Image file" }), _jsx("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/gif", disabled: imageUploading, onChange: (event) => setImageFile(event.target.files?.[0] || null) })] }) : null, _jsxs("label", { children: [_jsx("span", { children: "Image description" }), _jsx("input", { ref: imageAltRef, value: imageAlt, onChange: (event) => setImageAlt(event.target.value), placeholder: "What the image shows", disabled: imageUploading, "aria-describedby": "image-description-help" })] }), _jsx("p", { id: "image-description-help", children: "Describe the image for people using screen readers." }), _jsx(CaptionEditor, { value: imageCaption, onChange: setImageCaption, disabled: imageUploading }), imageMode === "add" ? _jsx("p", { children: "JPEG, PNG, WebP, or GIF \u00B7 8 MB maximum" }) : null, _jsxs("div", { className: "dialog-actions", children: [_jsx("button", { type: "button", onClick: closeImageDialog, disabled: imageUploading, children: "Cancel" }), _jsx("button", { type: "button", onClick: saveImage, disabled: imageUploading, children: imageUploading ? "Adding…" : imageMode === "edit" ? "Save image" : "Add image" })] })] })] }));
}
//# sourceMappingURL=EditorDialogs.js.map