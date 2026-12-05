import { buildMetadata } from "@/lib/seo";
import AboutHero from "@/components/about/AboutHero";
import AboutServices from "@/components/about/AboutServices";
import AboutSupport from "@/components/about/AboutSupport";
import AreasWeCover from "@/components/AreasWeCover";
import Partners from "@/components/Partners";
import Testimonials from "@/components/Testimonials";

export function generateMetadata() {
  return buildMetadata({
    path: "/about",
    title: "About Us",
    description: "Sila Al Shifa Home Healthcare (SAS Homecares) is a DHA-licensed home healthcare provider sending doctors, nurses, physiotherapists and lab teams to homes, hotels and offices in Dubai, Sharjah and Ajman, 24/7.",
  });
}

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