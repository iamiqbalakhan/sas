import { buildMetadata } from "@/lib/seo";

// The page itself is a client component, so its title and canonical live here.
export function generateMetadata() {
  return buildMetadata({
    path: "/create-your-own-test",
    title: "Create Your Own Lab Test",
    description: "Pick the exact lab tests you need and get samples collected at your home, hotel or office in Dubai by a licensed phlebotomist.",
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
