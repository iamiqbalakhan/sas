import Link from "next/link";
import Image from "next/image";
import { MapPin, Mail, Phone, Facebook, Linkedin, Youtube } from "lucide-react";
import { FaInstagram, FaPinterestP } from "react-icons/fa6";

const serviceLinks = [
  { label: "Doctor at Home", href: "/services/doctor-at-home" },
  { label: "Nurse at Home", href: "/services/nurse-at-home" },
  { label: "IV Therapy at Home", href: "/services/iv-therapy-at-home" },
  { label: "Lab Test at Home", href: "/services/lab-test-at-home" },
  { label: "Physiotherapy at Home", href: "/services/physiotherapy-at-home" },
  { label: "Newborn & Baby Sitting", href: "/services/new-born-babysitting" },
  { label: "Specialized Care", href: "/services/specialized-care" },
];

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/silaalshifahomecare?cplk=cWQ4OTBpbHM0dDVi",
    Icon: FaInstagram,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/1GeU7UAz5N/",
    Icon: Facebook,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/sila-al-shifa-home-healthcare-center/",
    Icon: Linkedin,
  },
  {
    label: "Pinterest",
    href: "https://pin.it/2snH1fvJv",
    Icon: FaPinterestP,
  },
  {
    label: "YouTube",
    href: "https://youtube.com/@silaalshifahomehealthcarecente?si=r1phZy7Szhsvd8fb",
    Icon: Youtube,
  },
];

const companyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Blogs", href: "/blogs" },
  { label: "Knowledge Base & FAQs", href: "/knowledge-base" },
];

export default function Footer({ pages = [] }: { pages?: { title: string; href: string }[] }) {
  // CMS pages ticked "Link in website footer" (privacy policy, terms...) join the company links.
  const links = [...companyLinks, ...pages.map((p) => ({ label: p.title, href: p.href }))];

  return (
    <footer className="relative overflow-hidden bg-[var(--ba-navy-deep)] text-[var(--text-white)]">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-gradient-to-br from-[var(--accent)]/20 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-gradient-to-tl from-[var(--accent)]/10 to-transparent blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,.9) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-4 lg:px-10">
        <div>
          <Link href="/" className="focus-ring flex items-center">
            <Image
              src="/images/SAS-LOGO.webp"
              alt="SAS Homecares"
              width={160}
              height={56}
              priority
              className="h-12 w-auto lg:h-14"
            />
          </Link>

          <p className="mt-5 text-sm leading-7 text-[var(--text-white-muted)]">
            Sila Al Shifa Home Healthcare brings DHA-licensed doctors and nurses
            directly to your doorstep with rapid response times and
            compassionate care across Dubai.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Company
          </h4>

          <ul className="mt-5 space-y-3">
            {links.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="focus-ring text-sm text-[var(--text-white-muted)] transition-colors hover:text-[var(--accent)]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Services
          </h4>

          <ul className="mt-5 space-y-3">
            {serviceLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="focus-ring text-sm text-[var(--text-white-muted)] transition-colors hover:text-[var(--accent)]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Contact
          </h4>
          <ul className="mt-5 space-y-4 text-sm text-[var(--text-white-muted)]">
            <li className="flex items-start gap-3">
              <MapPin
                size={18}
                className="mt-0.5 shrink-0 text-[var(--accent)]"
              />
              <span>
                M16, Karama Gold Building, Near Central Bus Station, Karama,
                Dubai
              </span>
            </li>

            <li className="flex items-center gap-3">
              <Mail size={18} className="shrink-0 text-[var(--accent)]" />
              <a
                href="mailto:info@sashomecares.com"
                className="transition-colors hover:text-[var(--accent)]"
              >
                info@sashomecares.com
              </a>
            </li>

            <li className="flex items-center gap-3">
              <Phone size={18} className="shrink-0 text-[var(--accent)]" />
              <a
                href="tel:+971547306263"
                className="transition-colors hover:text-[var(--accent)]"
              >
                +971 54 730 6263
              </a>
            </li>
          </ul>

          <div className="mt-7">
            <h5 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              Follow Us
            </h5>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {socialLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow Sila Al Shifa Homecares on ${label}`}
                  title={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[var(--text-white-muted)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--ba-navy-deep)]"
                >
                  <Icon size={19} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-center text-xs text-[var(--text-white-muted)] lg:flex-row lg:px-10">
          <p>
            © {new Date().getFullYear()} Sila Al Shifa Home Health Care Center.
            All rights reserved.
          </p>

          <p>Licensed DHA Home Healthcare Provider • Dubai, UAE</p>
        </div>
      </div>
    </footer>
  );
}
