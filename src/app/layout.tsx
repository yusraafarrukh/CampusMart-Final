import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/lib/format";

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
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen font-sans antialiased bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
