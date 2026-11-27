import { Phone, Mail, MapPin, Clock } from "lucide-react";

const ITEMS = [
  {
    icon: Phone,
    label: "Phone",
    lines: ["+971 54 730 6263"],
    href: "tel:+971547306263",
  },
  {
    icon: Mail,
    label: "Email",
    lines: ["info@sashomecares.com"],
    href: "mailto:info@sashomecares.com",
  },
  {
    icon: MapPin,
    label: "Location",
    lines: [
      "M16, Karama Gold Building,",
      "Near Central Bus Station, Karama, Dubai",
    ],
    href: "https://maps.app.goo.gl/SbJTLmLtyCBHDE799",
  },
  {
    icon: Clock,
    label: "Working Hours",
    lines: ["Available 24/7", "Round-the-clock home visits"],
  },
];

export default function ContactDetails() {
  return (
    <div className="flex flex-col gap-4">
      {ITEMS.map(({ icon: Icon, label, lines, href }) => {
        const body = (
          <div className="flex items-start gap-4 rounded-2xl border border-[var(--ba-line)] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/40 hover:shadow-lg">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--ba-navy-deep)] text-[var(--text-white)]">
              <Icon size={18} strokeWidth={2.2} />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {label}
              </p>
              {lines.map((line) => (
                <p
                  key={line}
                  className="mt-1 text-sm font-medium leading-snug text-[var(--text-primary)]"
                >
                  {line}
                </p>
              ))}
            </div>
          </div>
        );

        return href ? (
          <a
            key={label}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="focus-ring rounded-2xl"
          >
            {body}
          </a>
        ) : (
          <div key={label}>{body}</div>
        );
      })}
    </div>
  );
}
