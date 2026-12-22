import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/lib/format";
import { ThemeInitScript } from "@/components/theme/theme-init";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "CampusMart — Multi-Vendor University Marketplace",
    template: "%s | CampusMart",
  },
  description:
    "Discover textbooks, electronics, society merch, dorm essentials, and services from verified student vendors across campus.",
  keywords: [
    "campus marketplace",
    "university textbooks",
    "student vendors",
    "CampusMart",
    "CSC337",
  ],
  openGraph: {
    type: "website",
    siteName: "CampusMart",
    title: "CampusMart — Multi-Vendor University Marketplace",
    description:
      "Buy, reserve, and sell textbooks, tech gear, apparel, and services inside your campus community.",
    images: [{ url: "/images/hero-campus.svg", width: 800, height: 560, alt: "CampusMart" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // The pre-paint script stamps data-mode/data-theme before hydration, so the
      // server-rendered attributes intentionally differ until the client attaches.
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakarta.variable}`}
    >
      <body className="min-h-screen font-sans antialiased bg-canvas text-ink">
        <ThemeInitScript />
        <a
          href="#main-content"
          className="cm-skip absolute left-4 top-3 z-[100] rounded-control bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-pop"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
