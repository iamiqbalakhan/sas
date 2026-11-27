"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  ClipboardList,
  LoaderCircle,
  Plus,
  ShieldCheck,
  ShoppingBag,
  TestTube2,
  X,
} from "lucide-react";

import TestService from "@/services/test.service";

type BookingPackage = {
  id: string;
  slug: string;
  title: string;
  tagline?: string;
  pricing: {
    amount: number;
    currency: string;
    displayPrice?: string;
  };
  biomarkersCount?: number;
};

type LabTest = {
  id: string;
  name: string;
  shortDescription?: string;
  price: number;
  discountPrice: number;
};

type Props = {
  packages: BookingPackage[];
  serviceName?: string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

function money(value: number, currency = "AED") {
  return `${currency} ${Number(value || 0).toLocaleString("en-AE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export default function ServiceBookingSection({
  packages,
  serviceName = "IV Therapy at Home",
}: Props) {
  const [selectedPackage, setSelectedPackage] = useState<BookingPackage | null>(
    null,
  );
  const [tests, setTests] = useState<LabTest[]>([]);
  const [selectedTests, setSelectedTests] = useState<LabTest[]>([]);
  const [search, setSearch] = useState("");
  const [testsLoading, setTestsLoading] = useState(true);
  const [testsError, setTestsError] = useState("");
  const [showAllTests, setShowAllTests] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadTests() {
      try {
        setTestsLoading(true);
        setTestsError("");

        const response = await TestService.getTests({
          page: 1,
          limit: 100,
          search: search.trim() || undefined,
          sortBy: "name",
          sortOrder: "asc",
        });

        if (active) {
          setTests(response.data || []);
        }
      } catch {
        if (active) {
          setTestsError("Tests could not be loaded. Please try again.");
        }
      } finally {
        if (active) setTestsLoading(false);
      }
    }

    const timer = setTimeout(loadTests, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search]);

  const packagePrice = Number(selectedPackage?.pricing.amount || 0);

  const testsTotal = useMemo(
    () =>
      selectedTests.reduce(
        (total, test) => total + Number(test.discountPrice || test.price || 0),
        0,
      ),
    [selectedTests],
  );

  const totalAmount = packagePrice + testsTotal;
  const currency = selectedPackage?.pricing.currency || "AED";

  const visibleTests = showAllTests ? tests : tests.slice(0, 8);

  function toggleTest(test: LabTest) {
    setSelectedTests((current) =>
      current.some((item) => item.id === test.id)
        ? current.filter((item) => item.id !== test.id)
        : [...current, test],
    );
  }

  function removeTest(testId: string) {
    setSelectedTests((current) => current.filter((test) => test.id !== testId));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    if (!selectedPackage) {
      setSubmitError("Please select a health package.");
      return;
    }

    if (!API_BASE_URL) {
      setSubmitError("Booking API is not configured.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_BASE_URL}/v1/public/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          appointment: serviceName,
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          date,
          time,
          packageId: selectedPackage.id,
          packageSlug: selectedPackage.slug,
          packageTitle: selectedPackage.title,
          packagePrice,
          addOnTests: selectedTests.map((test) => ({
            id: test.id,
            name: test.name,
            price: Number(test.discountPrice || test.price || 0),
          })),
          totalAmount,
          currency,
        }),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to submit your request.");
      }

      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to submit your request. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="book-service"
      className="scroll-mt-24 border-y border-[var(--ba-line)] bg-[var(--ba-paper)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
            <span className="h-px w-6 bg-[var(--ba-gold)]" />
            Book your care
          </p>

          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-[var(--ba-navy-deep)] sm:text-4xl">
            Choose a package and personalise your booking
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--text-body)] sm:text-base">
            Select one package, add any optional tests you need, and send your
            appointment request. Our team will confirm the details with you.
          </p>
        </div>

        {submitted ? (
          <div className="mt-10 rounded-2xl border border-emerald-200 bg-white p-8 sm:p-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
              <CheckCircle2 size={28} />
            </div>

            <h3 className="mt-5 text-2xl font-semibold text-[var(--ba-navy-deep)]">
              Appointment request received
            </h3>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--text-body)]">
              Thank you, {name}. Your request has been submitted. Our team will
              contact you to confirm your appointment and selected services.
            </p>

            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setSelectedPackage(null);
                setSelectedTests([]);
                setName("");
                setPhone("");
                setAddress("");
                setDate("");
                setTime("");
              }}
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--ba-navy-deep)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900"
            >
              Make another booking
              <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-9 grid items-start gap-7 lg:grid-cols-[1fr_360px]"
          >
            <div className="space-y-8">
              <section className="rounded-2xl border border-[var(--ba-line)] bg-white p-5 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ba-navy-deep)]">
                      <ShoppingBag
                        size={18}
                        className="text-[var(--ba-gold)]"
                      />
                      1. Choose a package
                    </div>
                    <p className="mt-2 text-sm text-[var(--text-body)]">
                      Select one package to continue.
                    </p>
                  </div>

                  <span className="rounded-full bg-[var(--ba-paper)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)]">
                    {packages.length} available
                  </span>
                </div>

                {packages.length === 0 ? (
                  <div className="mt-5 rounded-xl border border-dashed border-[var(--ba-line)] p-6 text-sm text-[var(--text-body)]">
                    No packages are currently available. Please contact our team
                    for assistance.
                  </div>
                ) : (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {packages.map((pkg) => {
                      const selected = selectedPackage?.id === pkg.id;
                      const price = Number(pkg.pricing?.amount || 0);

                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => setSelectedPackage(pkg)}
                          aria-pressed={selected}
                          className={`relative rounded-xl border p-4 text-left transition ${
                            selected
                              ? "border-[var(--ba-gold)] bg-[var(--ba-gold)]/[0.07] ring-1 ring-[var(--ba-gold)]"
                              : "border-[var(--ba-line)] bg-white hover:border-[var(--ba-gold)]/70"
                          }`}
                        >
                          <span className="flex items-start justify-between gap-3">
                            <span className="text-sm font-semibold leading-5 text-[var(--ba-navy-deep)]">
                              {pkg.title}
                            </span>

                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                selected
                                  ? "border-[var(--ba-gold)] bg-[var(--ba-gold)] text-white"
                                  : "border-[var(--ba-line)] text-transparent"
                              }`}
                            >
                              <Check size={12} />
                            </span>
                          </span>

                          {pkg.tagline && (
                            <span className="mt-2 block text-xs leading-5 text-[var(--text-body)]">
                              {pkg.tagline}
                            </span>
                          )}

                          <span className="mt-4 block text-base font-bold text-[var(--ba-navy-deep)]">
                            {price > 0
                              ? money(price, pkg.pricing.currency || "AED")
                              : pkg.pricing.displayPrice || "Price on request"}
                          </span>

                          {pkg.biomarkersCount ? (
                            <span className="mt-1 block text-xs text-[var(--text-muted)]">
                              {pkg.biomarkersCount} biomarkers
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-[var(--ba-line)] bg-white p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ba-navy-deep)]">
                      <TestTube2 size={18} className="text-[var(--ba-gold)]" />
                      2. Add optional tests
                    </div>
                    <p className="mt-2 text-sm text-[var(--text-body)]">
                      Add individual tests to your selected package.
                    </p>
                  </div>

                  <span className="rounded-full bg-[var(--ba-paper)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)]">
                    {selectedTests.length} selected
                  </span>
                </div>

                <div className="relative mt-5">
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setShowAllTests(false);
                    }}
                    placeholder="Search tests by name..."
                    className="h-11 w-full rounded-lg border border-[var(--ba-line)] bg-white px-4 text-sm outline-none transition focus:border-[var(--ba-gold)] focus:ring-2 focus:ring-[var(--ba-gold)]/15"
                  />
                </div>

                {testsLoading ? (
                  <div className="flex items-center justify-center gap-2 py-10 text-sm text-[var(--text-muted)]">
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Loading available tests...
                  </div>
                ) : testsError ? (
                  <div className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                    {testsError}
                  </div>
                ) : tests.length === 0 ? (
                  <div className="mt-4 rounded-lg border border-dashed border-[var(--ba-line)] p-6 text-center text-sm text-[var(--text-body)]">
                    No tests match your search.
                  </div>
                ) : (
                  <>
                    <div className="mt-4 divide-y divide-[var(--ba-line)]">
                      {visibleTests.map((test) => {
                        const selected = selectedTests.some(
                          (item) => item.id === test.id,
                        );
                        const price = Number(
                          test.discountPrice || test.price || 0,
                        );

                        return (
                          <div
                            key={test.id}
                            className="flex items-center gap-3 py-4"
                          >
                            <button
                              type="button"
                              onClick={() => toggleTest(test)}
                              aria-pressed={selected}
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                                selected
                                  ? "border-[var(--ba-gold)] bg-[var(--ba-gold)] text-white"
                                  : "border-[var(--ba-line)] bg-white text-transparent hover:border-[var(--ba-gold)]"
                              }`}
                            >
                              <Check size={13} />
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleTest(test)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <span className="block text-sm font-medium text-[var(--ba-navy-deep)]">
                                {test.name}
                              </span>
                              {test.shortDescription && (
                                <span className="mt-1 block line-clamp-2 text-xs leading-5 text-[var(--text-muted)]">
                                  {test.shortDescription}
                                </span>
                              )}
                            </button>

                            <div className="shrink-0 text-right">
                              <p className="text-sm font-semibold text-[var(--ba-navy-deep)]">
                                {money(price, currency)}
                              </p>
                              {Number(test.price) > price && (
                                <p className="text-xs text-[var(--text-muted)] line-through">
                                  {money(Number(test.price), currency)}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleTest(test)}
                              aria-label={selected ? "Remove test" : "Add test"}
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition ${
                                selected
                                  ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                                  : "border-[var(--ba-line)] text-[var(--ba-navy-deep)] hover:border-[var(--ba-gold)] hover:bg-[var(--ba-paper)]"
                              }`}
                            >
                              {selected ? <X size={15} /> : <Plus size={15} />}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {tests.length > 8 && (
                      <button
                        type="button"
                        onClick={() => setShowAllTests((current) => !current)}
                        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--ba-navy-deep)] hover:text-emerald-800"
                      >
                        {showAllTests ? "Show fewer tests" : "View more tests"}
                        <ChevronDown
                          size={15}
                          className={showAllTests ? "rotate-180" : ""}
                        />
                      </button>
                    )}
                  </>
                )}

                {selectedTests.length > 0 && (
                  <div className="mt-5 rounded-xl bg-[var(--ba-paper)] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Selected add-ons
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {selectedTests.map((test) => (
                        <span
                          key={test.id}
                          className="inline-flex items-center gap-2 rounded-full border border-[var(--ba-line)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--ba-navy-deep)]"
                        >
                          {test.name}
                          <button
                            type="button"
                            onClick={() => removeTest(test.id)}
                            aria-label={`Remove ${test.name}`}
                            className="text-[var(--text-muted)] hover:text-red-600"
                          >
                            <X size={13} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-[var(--ba-line)] bg-white p-5 sm:p-7">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ba-navy-deep)]">
                  <ClipboardList size={18} className="text-[var(--ba-gold)]" />
                  3. Appointment details
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <FormField label="Full name">
                    <input
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      autoComplete="name"
                      placeholder="Enter your full name"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Phone number">
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      autoComplete="tel"
                      placeholder="Enter your phone number"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Preferred date">
                    <input
                      required
                      type="date"
                      min={new Date().toISOString().split("T")[0]}
                      value={date}
                      onChange={(event) => setDate(event.target.value)}
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Preferred time">
                    <select
                      required
                      value={time}
                      onChange={(event) => setTime(event.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select a time</option>
                      <option value="09:00">09:00 AM</option>
                      <option value="10:00">10:00 AM</option>
                      <option value="11:00">11:00 AM</option>
                      <option value="12:00">12:00 PM</option>
                      <option value="13:00">01:00 PM</option>
                      <option value="14:00">02:00 PM</option>
                      <option value="15:00">03:00 PM</option>
                      <option value="16:00">04:00 PM</option>
                      <option value="17:00">05:00 PM</option>
                      <option value="18:00">06:00 PM</option>
                    </select>
                  </FormField>

                  <div className="sm:col-span-2">
                    <FormField label="Home address">
                      <textarea
                        required
                        rows={3}
                        value={address}
                        onChange={(event) => setAddress(event.target.value)}
                        autoComplete="street-address"
                        placeholder="Enter your full address and area"
                        className={`${inputClass} h-auto min-h-24 resize-y py-3`}
                      />
                    </FormField>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-5 text-[var(--text-muted)]">
                  Your preferred date and time are requests. The appointment
                  will be confirmed by our team.
                </p>
              </section>
            </div>

            <aside className="lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-2xl border border-[var(--ba-line)] bg-white">
                <div className="bg-[var(--ba-navy-deep)] px-5 py-4 text-white sm:px-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ba-gold)]">
                    Booking summary
                  </p>
                  <h3 className="mt-1 text-lg font-semibold">
                    Your selected care
                  </h3>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">
                        Service
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[var(--ba-navy-deep)]">
                        {serviceName}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-[var(--ba-line)] pt-4">
                    <p className="text-xs text-[var(--text-muted)]">
                      Selected package
                    </p>
                    <div className="mt-1 flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-[var(--ba-navy-deep)]">
                        {selectedPackage?.title || "Choose a package"}
                      </p>
                      <p className="shrink-0 text-sm font-semibold text-[var(--ba-navy-deep)]">
                        {selectedPackage
                          ? packagePrice > 0
                            ? money(packagePrice, currency)
                            : selectedPackage.pricing.displayPrice ||
                              "Price on request"
                          : "—"}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-[var(--ba-line)] pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs text-[var(--text-muted)]">
                        Add-on tests
                      </p>
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        {selectedTests.length} selected
                      </p>
                    </div>

                    {selectedTests.length > 0 ? (
                      <div className="mt-3 space-y-2">
                        {selectedTests.map((test) => (
                          <div
                            key={test.id}
                            className="flex items-start justify-between gap-3"
                          >
                            <p className="text-xs leading-5 text-[var(--text-body)]">
                              {test.name}
                            </p>
                            <p className="shrink-0 text-xs font-medium text-[var(--ba-navy-deep)]">
                              {money(
                                Number(test.discountPrice || test.price || 0),
                                currency,
                              )}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-[var(--text-muted)]">
                        No add-on tests selected.
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[var(--ba-line)] pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[var(--ba-navy-deep)]">
                        Total
                      </p>
                      <p className="text-xl font-bold text-[var(--ba-navy-deep)]">
                        {selectedPackage && packagePrice > 0
                          ? money(totalAmount, currency)
                          : "Price on request"}
                      </p>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                      Final amount and appointment availability will be
                      confirmed by the care team.
                    </p>
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700"
                    >
                      {submitError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !selectedPackage}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--ba-gold)] px-5 py-3 text-sm font-bold text-[var(--ba-navy-deep)] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle size={16} className="animate-spin" />
                        Submitting request...
                      </>
                    ) : (
                      <>
                        Request appointment
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>

                  <p className="flex items-start gap-2 text-[11px] leading-5 text-[var(--text-muted)]">
                    <ShieldCheck
                      size={14}
                      className="mt-0.5 shrink-0 text-emerald-800"
                    />
                    Package and test selection is subject to clinical
                    suitability and confirmation by our team.
                  </p>
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>
    </section>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-[var(--ba-navy-deep)]">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "h-11 w-full rounded-lg border border-[var(--ba-line)] bg-white px-3.5 text-sm text-[var(--ba-navy-deep)] outline-none transition placeholder:text-[var(--text-light)] focus:border-[var(--ba-gold)] focus:ring-2 focus:ring-[var(--ba-gold)]/15";
