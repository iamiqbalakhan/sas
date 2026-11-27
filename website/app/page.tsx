import Hero from "@/components/Hero";
import Services from "@/components/Services";
import WhyUs from "@/components/WhyUs";
import Testimonials from "@/components/Testimonials";
import Partners from "@/components/Partners";
import SecurePayment from "@/components/SecurePayment";
import FAQs from "@/components/Fqs";
import AreasWeCover from "@/components/AreasWeCover";
import JsonLd, { faqSchema } from "@/components/seo/JsonLd";
import { cmsGet } from "@/lib/cms";

export const revalidate = 300;

export default async function Home() {
  // Homepage FAQ as structured data (rich results in Google, cited by AI answers).
  const faqs = (await cmsGet<{ question: string; answer: string }[]>("/faqs")) ?? [];

  return (
    <>
      {faqs.length > 0 && <JsonLd data={faqSchema(faqs)} />}
      <Hero />
      <Services />
      <AreasWeCover />
      <SecurePayment />
      <WhyUs />
      <Partners />
      <FAQs />
      <Testimonials />
    </>
  );
}
