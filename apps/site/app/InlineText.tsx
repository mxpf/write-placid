import Link from "next/link";
import { createInlineText } from "@mxpf/write-placid-core/reader/InlineText";

export const InlineText = createInlineText(Link, process.env.STATIC_EXPORT === "1");
