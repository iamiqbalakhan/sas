const MAP_SRC =
  "https://maps.google.com/maps?q=M16%2C%20Karama%20Gold%20Building%2C%20Near%20Central%20Bus%20Station%2C%20Karama%2C%20Dubai&t=m&z=10&output=embed&iwloc=near";

export default function ContactMap() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">
        Visit Our Center
      </p>
      <h2 className="mt-2 font-display text-2xl text-[var(--text-primary)] sm:text-3xl">
        M16, Karama Gold Building, Near Central Bus Station, Karama, Dubai
      </h2>

      <div className="mt-6 overflow-hidden rounded-[24px] border border-[var(--ba-line)] shadow-sm">
        <iframe
          src={MAP_SRC}
          title="SAS Homecares location"
          width="100%"
          height="380"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block"
        />
      </div>
    </section>
  );
}
