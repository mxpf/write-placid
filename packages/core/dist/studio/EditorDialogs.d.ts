import type { WritingDocument } from "./content.ts";
export declare function LinkDialog({ documents, currentId, linkMode, linkLabel, setLinkLabel, linkHref, setLinkHref, closeLinkDialog, removeLink, saveLink, }: {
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
}): import("react").JSX.Element;
export declare function ImageDialog({ imageMode, imageUploading, setImageFile, imageAlt, setImageAlt, imageCaption, setImageCaption, closeImageDialog, saveImage, }: {
    imageMode: "add" | "edit";
    imageUploading: boolean;
    setImageFile: (file: File | null) => void;
    imageAlt: string;
    setImageAlt: (alt: string) => void;
    imageCaption: string;
    setImageCaption: (caption: string) => void;
    closeImageDialog: () => void;
    saveImage: () => void;
}): import("react").JSX.Element;
//# sourceMappingURL=EditorDialogs.d.ts.map