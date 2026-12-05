import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd, { organizationSchema, websiteSchema } from "@/components/seo/JsonLd";
import { cmsGet, getSite, SITE_URL } from "@/lib/cms";
import Analytics from "@/components/seo/Analytics";
import WebMcpTools from "@/components/seo/WebMcpTools";
import LeadCapture from "@/components/leads/LeadCapture";
import MobileActionBar from "@/components/leads/MobileActionBar";

const fraunces = localFont({
  src: [
    { path: "../node_modules/@fontsource/fraunces/files/fraunces-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../node_modules/@fontsource/fraunces/files/fraunces-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../node_modules/@fontsource/fraunces/files/fraunces-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../node_modules/@fontsource/fraunces/files/fraunces-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../node_modules/@fontsource/fraunces/files/fraunces-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../node_modules/@fontsource/fraunces/files/fraunces-latin-500-italic.woff2", weight: "500", style: "italic" },
    { path: "../node_modules/@fontsource/fraunces/files/fraunces-latin-600-italic.woff2", weight: "600", style: "italic" },
    { path: "../node_modules/@fontsource/fraunces/files/fraunces-latin-700-italic.woff2", weight: "700", style: "italic" },
  ],
  variable: "--font-fraunces",
  display: "swap",
  // Heading-only display font: don't preload its 8 files ahead of the hero image.
  preload: false,
});

const inter = localFont({
  src: [
    { path: "../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSite();

  return {
    metadataBase: new URL(seo.siteUrl || SITE_URL),
    title: { default: seo.defaultTitle, template: seo.titleTemplate || "%s" },
    description: seo.defaultDescription,
    applicationName: seo.siteName,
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
  const services = (await cmsGet<{ slug: string; title: string; tagline?: string | null }[]>("/services")) ?? [];

  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${inter.variable} font-body`}>
        <JsonLd data={[organizationSchema(site, services), websiteSchema(site)]} />
        <Navbar />
        <main>{children}</main>
        <Footer pages={site.footerPages} />
        <WebMcpTools
          siteUrl={site.seo.siteUrl}
          services={services.map(({ slug, title, tagline }) => ({ slug, title, tagline }))}
          contact={{
            name: site.seo.organization.name,
            phone: site.contact?.phone || site.seo.organization.phone,
            whatsapp: site.contact?.whatsapp,
            email: site.contact?.email || site.seo.organization.email,
            address: site.contact?.address || site.seo.organization.streetAddress,
            hours: site.seo.organization.openingHours,
            areas: site.seo.organization.areaServed,
          }}
        />
        <MobileActionBar
          phone={site.contact?.phone || site.seo.organization.phone || "+971547306263"}
          whatsapp={(site.contact?.whatsapp || "971547306263").replace(/\D/g, "")}
        />
        <LeadCapture
          config={site.leadCapture}
          whatsappNumber={(site.contact?.whatsapp || "971547306263").replace(/\D/g, "")}
          services={services.map((s) => s.title).filter(Boolean)}
        />
        <Analytics googleAnalyticsId={site.analytics?.googleAnalyticsId} metaPixelId={site.analytics?.metaPixelId} />
      </body>
    </html>
  );
}
