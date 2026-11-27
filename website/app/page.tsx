import Hero from "@/components/Hero";
import Services from "@/components/Services";
import WhyUs from "@/components/WhyUs";
import Testimonials from "@/components/Testimonials";
import Partners from "@/components/Partners";
import SecurePayment from "@/components/SecurePayment";
import FAQs from "@/components/Fqs";
import AreasWeCover from "@/components/AreasWeCover";

export default function Home() {
  return (
    <>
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
