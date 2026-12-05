import { buildMetadata } from "@/lib/seo";

// The page itself is a client component, so its title and canonical live here.
export function generateMetadata() {
  return buildMetadata({
    path: "/services",
    title: "Home Healthcare Services in Dubai",
    description: "Doctor at home, nurse at home, IV therapy, lab tests, physiotherapy and specialized care, delivered by DHA-licensed staff across Dubai, Sharjah and Ajman, 24/7.",
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
