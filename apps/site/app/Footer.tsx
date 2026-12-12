"use client";

import { Footer as PublicationFooter } from "@mxpf/write-placid-core/reader/Footer";
import { navigation } from "./navigation";

export function Footer(options: { showBrand?: boolean; revealAtEnd?: boolean }) {
  return <PublicationFooter {...navigation} {...options} />;
}
