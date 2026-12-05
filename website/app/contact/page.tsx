import { buildMetadata } from "@/lib/seo";
import ContactHero from "@/components/contact/ContactHero";
import ContactForm from "@/components/contact/ContactForm";
import ContactDetails from "@/components/contact/ContactDetails";
import ContactMap from "@/components/contact/ContactMap";

export function generateMetadata() {
  return buildMetadata({
    path: "/contact",
    title: "Contact Us",
    description: "Contact SAS Homecares 24/7 by phone, WhatsApp or email to book a doctor, nurse, physiotherapist or lab test at home in Dubai, Sharjah and Ajman.",
  });
}

export default function ContactPage() {
  return (
    <>
      <ContactHero />

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px] lg:px-10 lg:py-12">
        <ContactForm />
        <ContactDetails />
      </section>

      <ContactMap />
    </>
  );
}
