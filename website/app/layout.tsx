import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd, { organizationSchema, websiteSchema } from "@/components/seo/JsonLd";
import { getSite, SITE_URL } from "@/lib/cms";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSite();

  return {
    metadataBase: new URL(seo.siteUrl || SITE_URL),
    title: { default: seo.defaultTitle, template: seo.titleTemplate || "%s" },
    description: seo.defaultDescription,
    applicationName: seo.siteName,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: seo.siteName,
      locale: "en_AE",
      title: seo.defaultTitle,
      description: seo.defaultDescription,
      images: seo.defaultOgImage ? [{ url: seo.defaultOgImage }] : undefined,
    },
    twitter: { card: "summary_large_image", site: seo.twitterHandle ? `@${seo.twitterHandle}` : undefined },
    verification: {
      google: seo.googleVerification || undefined,
      other: seo.bingVerification ? { "msvalidate.01": seo.bingVerification } : undefined,
    },
    icons: {
      icon: "/favicon.ico",
      shortcut: "/favicon.ico",
      apple: "/favicon.ico",
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await getSite();

  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${inter.variable} font-body`}>
        <JsonLd data={[organizationSchema(site), websiteSchema(site)]} />
        <Navbar />
        <main>{children}</main>
        <Footer pages={site.footerPages} />
      </body>
    </html>
  );
}
