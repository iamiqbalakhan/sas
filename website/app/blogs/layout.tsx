import { buildMetadata } from "@/lib/seo";

// The page itself is a client component, so its title and canonical live here.
export function generateMetadata() {
  return buildMetadata({
    path: "/blogs",
    title: "Health Blog",
    description: "Health tips and guides from the SAS Homecares team on home healthcare, lab tests, IV therapy and wellness in Dubai.",
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
