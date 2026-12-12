import { StudioDocument } from "@mxpf/write-placid-core/reader/StudioDocument";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { studioConfig } from "./studio-config";

export const metadata: Metadata = {
  title: `${studioConfig.publicationName} Studio`,
  description: `A private place to write and publish ${studioConfig.publicationName}.`,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.svg",
    apple: "/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: studioConfig.publicationName,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4eddf" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1811" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <StudioDocument themeKey={studioConfig.themeStorageKey}>{children}</StudioDocument>;
}
