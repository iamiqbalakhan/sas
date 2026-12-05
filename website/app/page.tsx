import Hero from "@/components/Hero";
import Services from "@/components/Services";
import WhyUs from "@/components/WhyUs";
import Testimonials from "@/components/Testimonials";
import Partners from "@/components/Partners";
import SecurePayment from "@/components/SecurePayment";
import FAQs from "@/components/Fqs";
import AreasWeCover from "@/components/AreasWeCover";
import JsonLd, { faqSchema } from "@/components/seo/JsonLd";
import { cmsGet, getSite } from "@/lib/cms";
import { ratingFromSite } from "@/components/leads/GoogleRating";
import type { HomepageData } from "@/services/homepage.service";

export const revalidate = 300;

// Only the homepage gets "/" as canonical; every other page sets its own.
export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  // Homepage FAQ as structured data (rich results in Google, cited by AI answers).
  const faqs = (await cmsGet<{ question: string; answer: string }[]>("/faqs")) ?? [];
  // FAQ section heading, edited in Admin → Homepage → FAQ section.
  const home = await cmsGet<HomepageData & { faqEyebrow?: string; faqTitle?: string; faqDescription?: string }>("/website/homepage");

  const rating = ratingFromSite(await getSite());

  return (
    <>
      {faqs.length > 0 && <JsonLd data={faqSchema(faqs)} />}
      <Hero initialData={home} rating={rating} />
      <Services />
      <AreasWeCover />
      <SecurePayment />
      <WhyUs />
      <Partners />
      <FAQs eyebrow={home?.faqEyebrow} title={home?.faqTitle} description={home?.faqDescription} />
      <Testimonials />
    </>
  );
}
