"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  Facebook,
  Twitter,
  Linkedin,
  Youtube,
  ChevronDown,
  ArrowRight,
  Stethoscope,
  FlaskConical,
} from "lucide-react";

import servicesService, { Service } from "@/services/services.service";
import packagesService, { Package } from "@/services/packages.service";
import { FaInstagram, FaPinterestP, FaWhatsapp } from "react-icons/fa6";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/packages", label: "Packages" },
  { href: "/create-your-own-test", label: "Create Your Own Test" },
  { href: "/about", label: "About" },
  { href: "/blogs", label: "Blogs" },
  { href: "/contact", label: "Contact" },
];

const socials = [
  {
    href: "https://www.instagram.com/silaalshifahomecare?cplk=cWQ4OTBpbHM0dDVi",
    label: "Instagram",
    Icon: FaInstagram,
  },
  {
    href: "https://www.facebook.com/share/1GeU7UAz5N/",
    label: "Facebook",
    Icon: Facebook,
  },
  {
    href: "https://www.linkedin.com/company/sila-al-shifa-home-healthcare-center/",
    label: "LinkedIn",
    Icon: Linkedin,
  },
  {
    href: "https://pin.it/2snH1fvJv",
    label: "Pinterest",
    Icon: FaPinterestP,
  },
  {
    href: "https://youtube.com/@silaalshifahomehealthcarecente?si=r1phZy7Szhsvd8fb",
    label: "YouTube",
    Icon: Youtube,
  },
];

const dropdownLinkClass =
  "flex min-w-0 items-center gap-3 rounded-lg p-2.5 transition hover:bg-white/10";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [services, setServices] = useState<Service[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);

  const [servicesOpen, setServicesOpen] = useState(false);
  const [packagesOpen, setPackagesOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let active = true;

    const loadNavigationData = async () => {
      const [servicesResult, packagesResult] = await Promise.allSettled([
        servicesService.getPublicServices({ limit: 50 }),
        packagesService.getPublicPackages({ limit: 50 }),
      ]);

      if (!active) return;

      if (servicesResult.status === "fulfilled") {
        setServices(servicesResult.value);
      } else {
        console.error(
          "Failed to load navigation services:",
          servicesResult.reason,
        );
      }

      if (packagesResult.status === "fulfilled") {
        setPackages(packagesResult.value);
      } else {
        console.error(
          "Failed to load navigation packages:",
          packagesResult.reason,
        );
      }
    };

    loadNavigationData();

    return () => {
      active = false;
    };
  }, []);

  const closeMobileMenu = () => {
    setOpen(false);
    setServicesOpen(false);
    setPackagesOpen(false);
  };

  const renderDesktopServiceDropdown = () => (
    <div
      className="relative"
      onMouseEnter={() => setServicesOpen(true)}
      onMouseLeave={() => setServicesOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setServicesOpen(false);
        }
      }}
    >
      <button
        type="button"
        onClick={() => setServicesOpen((value) => !value)}
        onFocus={() => setServicesOpen(true)}
        aria-expanded={servicesOpen}
        className="focus-ring inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium tracking-wide text-white/80 transition-colors hover:text-[var(--ba-gold)]"
      >
        Services
        <ChevronDown
          size={14}
          className={`transition-transform duration-200 ${
            servicesOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {servicesOpen && (
        <div className="absolute left-1/2 top-full z-50 w-[min(760px,calc(100vw-48px))] -translate-x-1/2 pt-4">
          <div className="rounded-xl border border-white/10 bg-[var(--ba-navy-deep)] p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 px-1 pb-3">
              <div>
                <p className="text-sm font-semibold text-white">
                  Healthcare Services
                </p>
                <p className="mt-1 text-xs text-white/50">
                  Explore our home healthcare services
                </p>
              </div>

              <Link
                href="/services"
                onClick={() => setServicesOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ba-gold)] hover:underline"
              >
                View all
                <ArrowRight size={13} />
              </Link>
            </div>

            {services.length > 0 ? (
              <div className="grid grid-cols-2 gap-1 xl:grid-cols-3">
                {services.map((service) => (
                  <Link
                    key={service.id}
                    href={`/services/${service.slug}`}
                    onClick={() => setServicesOpen(false)}
                    className={dropdownLinkClass}
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white/10">
                      {service.heroImage ? (
                        <Image
                          src={service.heroImage}
                          alt={service.navLabel || service.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Stethoscope
                            size={19}
                            className="text-[var(--ba-gold)]"
                          />
                        </div>
                      )}
                    </div>

                    <span className="line-clamp-2 text-sm leading-5 text-white/85">
                      {service.navLabel || service.title}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="px-2 py-5 text-sm text-white/60">
                Services are currently unavailable.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const renderDesktopPackageDropdown = () => (
    <div
      className="relative"
      onMouseEnter={() => setPackagesOpen(true)}
      onMouseLeave={() => setPackagesOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPackagesOpen(false);
        }
      }}
    >
      <button
        type="button"
        onClick={() => setPackagesOpen((value) => !value)}
        onFocus={() => setPackagesOpen(true)}
        aria-expanded={packagesOpen}
        className="focus-ring inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium tracking-wide text-white/80 transition-colors hover:text-[var(--ba-gold)]"
      >
        Packages
        <ChevronDown
          size={14}
          className={`transition-transform duration-200 ${
            packagesOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {packagesOpen && (
        <div className="absolute left-1/2 top-full z-50 w-[min(760px,calc(100vw-48px))] -translate-x-1/2 pt-4">
          <div className="rounded-xl border border-white/10 bg-[var(--ba-navy-deep)] p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 px-1 pb-3">
              <div>
                <p className="text-sm font-semibold text-white">
                  Health Packages
                </p>
                <p className="mt-1 text-xs text-white/50">
                  Browse health screening packages
                </p>
              </div>

              <Link
                href="/packages"
                onClick={() => setPackagesOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ba-gold)] hover:underline"
              >
                View all
                <ArrowRight size={13} />
              </Link>
            </div>

            {packages.length > 0 ? (
              <div className="grid grid-cols-2 gap-1 xl:grid-cols-3">
                {packages.map((packageData) => (
                  <Link
                    key={packageData.id}
                    href={`/packages/${packageData.slug}`}
                    onClick={() => setPackagesOpen(false)}
                    className={dropdownLinkClass}
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white/10">
                      {packageData.heroImage ? (
                        <Image
                          src={packageData.heroImage}
                          alt={packageData.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <FlaskConical
                            size={19}
                            className="text-[var(--ba-gold)]"
                          />
                        </div>
                      )}
                    </div>

                    <span className="line-clamp-2 text-sm leading-5 text-white/85">
                      {packageData.title}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="px-2 py-5 text-sm text-white/60">
                Packages are currently unavailable.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-50">
      {/* Utility Bar */}
      <div
        className={`hidden overflow-hidden bg-white text-[var(--ba-navy-deep)] transition-[max-height,opacity] duration-300 ease-in-out lg:block ${
          scrolled ? "max-h-0 opacity-0" : "max-h-7 opacity-100"
        }`}
      >
        <div className="mx-auto flex h-7 max-w-7xl items-center justify-between px-6 lg:px-10">
          <div className="flex items-center gap-3">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="focus-ring text-[var(--ba-navy-deep)]/70 transition-colors hover:text-[var(--ba-gold)]"
              >
                <Icon size={12} />
              </a>
            ))}

            <a
              href="https://sashomecares.com/about-us"
              aria-label="Our location"
              className="focus-ring text-[var(--ba-navy-deep)]/70 transition-colors hover:text-[var(--ba-gold)]"
            >
              <MapPin size={12} />
            </a>
          </div>

          <div className="flex items-center gap-5 text-[10px] font-medium tracking-wide">
            <a
              href="mailto:info@sashomecares.com"
              className="focus-ring flex items-center gap-1.5 text-[var(--ba-navy-deep)]/85 transition-colors hover:text-[var(--ba-gold)]"
            >
              <Mail size={11} />
              info@sashomecares.com
            </a>

            <a
              href="tel:+971547306263"
              className="focus-ring flex items-center gap-1.5 text-[var(--ba-navy-deep)]/85 transition-colors hover:text-[var(--ba-gold)]"
            >
              <Phone size={11} />
              +971 54 730 6263
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div
        className={`border-b border-white/10 bg-[var(--ba-navy-deep)] transition-shadow duration-300 ${
          scrolled ? "shadow-soft" : ""
        }`}
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid h-16 grid-cols-2 items-center lg:grid-cols-[auto_1fr_auto]">
            <Link href="/" className="focus-ring flex items-center">
              <Image
                src="/images/SAS-LOGO.webp"
                alt="SAS Homecares"
                width={145}
                height={50}
                priority
                className="h-10 w-auto lg:h-11"
              />
            </Link>
            {/* Desktop Navigation */}
            <nav className="hidden items-center justify-center gap-5 xl:gap-6 lg:flex">
              {links.map((link) => {
                if (link.label === "Services") {
                  return (
                    <Fragment key={link.href}>
                      {renderDesktopServiceDropdown()}
                    </Fragment>
                  );
                }

                if (link.label === "Packages") {
                  return (
                    <Fragment key={link.href}>
                      {renderDesktopPackageDropdown()}
                    </Fragment>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={
                      link.label === "Create Your Own Test"
                        ? "focus-ring whitespace-nowrap rounded-full border border-[var(--ba-gold)] bg-[var(--ba-gold)]/15 px-3 py-1.5 text-[12px] font-semibold text-[var(--ba-gold)] transition-all duration-300 hover:bg-[var(--ba-gold)] hover:text-[var(--ba-navy-deep)]"
                        : "focus-ring whitespace-nowrap text-[13px] font-medium tracking-wide text-white/80 transition-colors hover:text-[var(--ba-gold)]"
                    }
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center justify-end gap-2">
              <a
                href={`https://wa.me/971547306263?text=${encodeURIComponent(
                  "Hello SAS Homecares, I would like to enquire about your healthcare services and book an appointment. Please share the available options and details.",
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contact us on WhatsApp"
                className="focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#25D366] px-3 text-sm font-semibold text-white transition-colors hover:bg-[#20bd5a] sm:px-4"
              >
                <FaWhatsapp className="text-xl" />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>

              <Link
                href="/book-appointment"
                className="focus-ring hidden rounded-full bg-[var(--ba-gold)] px-4 py-2 text-[13px] font-semibold text-[var(--ba-navy-deep)] transition-colors hover:bg-[var(--ba-gold-light)] lg:inline-flex"
              >
                Book an Appointment
              </Link>

              <button
                type="button"
                className="focus-ring text-white lg:hidden"
                onClick={() => {
                  setOpen((value) => !value);
                  setServicesOpen(false);
                  setPackagesOpen(false);
                }}
                aria-label="Toggle menu"
                aria-expanded={open}
              >
                {open ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {open && (
          <div className="max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-white/10 bg-[var(--ba-navy-deep)] lg:hidden">
            <nav className="flex flex-col gap-1 px-6 py-4">
              {links.map((link) => {
                if (link.label === "Services") {
                  return (
                    <div
                      key={link.href}
                      className="border-b border-white/10 py-1"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setServicesOpen((value) => !value);
                          setPackagesOpen(false);
                        }}
                        aria-expanded={servicesOpen}
                        className="flex w-full items-center justify-between py-2 text-left text-sm font-medium text-white/80"
                      >
                        Services
                        <ChevronDown
                          size={16}
                          className={`transition-transform ${
                            servicesOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {servicesOpen && (
                        <div className="space-y-1 pb-2">
                          <Link
                            href="/services"
                            onClick={closeMobileMenu}
                            className="block py-2 pl-2 text-sm font-semibold text-[var(--ba-gold)]"
                          >
                            View All Services
                          </Link>

                          {services.map((service) => (
                            <Link
                              key={service.id}
                              href={`/services/${service.slug}`}
                              onClick={closeMobileMenu}
                              className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-white/75 hover:bg-white/5 hover:text-[var(--ba-gold)]"
                            >
                              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-white/10">
                                {service.heroImage ? (
                                  <Image
                                    src={service.heroImage}
                                    alt={service.navLabel || service.title}
                                    fill
                                    sizes="40px"
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full items-center justify-center">
                                    <Stethoscope
                                      size={16}
                                      className="text-[var(--ba-gold)]"
                                    />
                                  </div>
                                )}
                              </div>
                              <span className="line-clamp-2">
                                {service.navLabel || service.title}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                if (link.label === "Packages") {
                  return (
                    <div
                      key={link.href}
                      className="border-b border-white/10 py-1"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setPackagesOpen((value) => !value);
                          setServicesOpen(false);
                        }}
                        aria-expanded={packagesOpen}
                        className="flex w-full items-center justify-between py-2 text-left text-sm font-medium text-white/80"
                      >
                        Packages
                        <ChevronDown
                          size={16}
                          className={`transition-transform ${
                            packagesOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {packagesOpen && (
                        <div className="space-y-1 pb-2">
                          <Link
                            href="/packages"
                            onClick={closeMobileMenu}
                            className="block py-2 pl-2 text-sm font-semibold text-[var(--ba-gold)]"
                          >
                            View All Packages
                          </Link>

                          {packages.map((packageData) => (
                            <Link
                              key={packageData.id}
                              href={`/packages/${packageData.slug}`}
                              onClick={closeMobileMenu}
                              className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-white/75 hover:bg-white/5 hover:text-[var(--ba-gold)]"
                            >
                              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-white/10">
                                {packageData.heroImage ? (
                                  <Image
                                    src={packageData.heroImage}
                                    alt={packageData.title}
                                    fill
                                    sizes="40px"
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full items-center justify-center">
                                    <FlaskConical
                                      size={16}
                                      className="text-[var(--ba-gold)]"
                                    />
                                  </div>
                                )}
                              </div>
                              <span className="line-clamp-2">
                                {packageData.title}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={
                      link.label === "Create Your Own Test"
                        ? "focus-ring mt-1 inline-flex self-start rounded-full border border-[var(--ba-gold)] bg-[var(--ba-gold)]/10 px-4 py-2 text-sm font-semibold text-[var(--ba-gold)] transition-colors hover:bg-[var(--ba-gold)] hover:text-[var(--ba-navy-deep)]"
                        : "focus-ring py-2 text-sm font-medium text-white/80 transition-colors hover:text-[var(--ba-gold)]"
                    }
                    onClick={closeMobileMenu}
                  >
                    {link.label}
                  </Link>
                );
              })}

              <a
                href="tel:+971547306263"
                className="focus-ring flex items-center gap-2 py-2 text-sm font-medium text-[var(--ba-gold)]"
              >
                <Phone size={15} strokeWidth={2.5} />
                +971 54 730 6263
              </a>

              <Link
                href="/book-appointment"
                className="focus-ring mt-2 rounded-full bg-[var(--ba-gold)] px-5 py-2.5 text-center text-sm font-semibold text-[var(--ba-navy-deep)] transition-colors hover:bg-[var(--ba-gold-light)]"
                onClick={closeMobileMenu}
              >
                Book an Appointment
              </Link>

              <div className="mt-4 border-t border-white/10 pt-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-white/50">
                  Follow Us
                </p>

                <div className="flex items-center gap-3">
                  {socials.map(({ href, label, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Follow SAS Homecares on ${label}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-[var(--ba-gold)] hover:bg-[var(--ba-gold)] hover:text-[var(--ba-navy-deep)]"
                    >
                      <Icon size={19} />
                    </a>
                  ))}
                </div>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
