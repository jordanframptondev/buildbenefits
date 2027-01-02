import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import { COLORS } from "@/brand-colors";
import { site } from "@/content";
import "./globals.css";

const montserrat = Montserrat({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-montserrat" });

// Set NEXT_PUBLIC_SITE_URL once there is a domain, so link previews use full addresses.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: site.title,
  description: site.description,
  openGraph: {
    title: site.title,
    description: site.description,
    siteName: site.name,
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: COLORS.white };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={montserrat.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
