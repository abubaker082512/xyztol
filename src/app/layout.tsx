import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { SITE_CONFIG } from "@/config/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ConsentBanner } from "@/components/layout/ConsentBanner";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} — Free Smart PDF, Image, Vector & QR Tools`,
    template: `%s`,
  },
  description: SITE_CONFIG.description,
  keywords: [
    "free online pdf tools",
    "merge pdf online free",
    "split pdf",
    "compress pdf",
    "qr code generator",
    "qr code scanner online",
    "image converter",
    "png to webp",
    "heic to jpg",
    "psd to png",
    "svg to png",
  ],
  authors: [{ name: SITE_CONFIG.creator.name, url: SITE_CONFIG.creator.url }],
  creator: SITE_CONFIG.creator.name,
  publisher: SITE_CONFIG.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || undefined,
  },
  openGraph: {
    type: "website",
    siteName: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    title: `${SITE_CONFIG.name} — Free Smart PDF, Image, Vector & QR Tools`,
    description: SITE_CONFIG.description,
    images: [
      {
        url: "/logo/logo-stacked.png",
        width: 1024,
        height: 507,
        alt: "FreeTechTools.online — Smart File & QR Suite",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} — Free Smart PDF, Image, Vector & QR Tools`,
    description: SITE_CONFIG.description,
    images: ["/logo/logo-stacked.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jakarta.className}>
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        {SITE_CONFIG.adsense.enabled && (
          <Script
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE_CONFIG.adsense.publisherId}`}
            crossOrigin="anonymous"
          />
        )}
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <ConsentBanner />
      </body>
    </html>
  );
}
