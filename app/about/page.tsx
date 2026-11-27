import AboutHero from "@/components/about/AboutHero";
import AboutServices from "@/components/about/AboutServices";
import AboutSupport from "@/components/about/AboutSupport";
import AreasWeCover from "@/components/AreasWeCover";
import Partners from "@/components/Partners";
import Testimonials from "@/components/Testimonials";

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutServices />
      <AreasWeCover />
      <AboutSupport />
      <Partners />
      <Testimonials />
    </>
  );
}