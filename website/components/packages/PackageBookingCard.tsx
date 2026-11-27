"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Crosshair,
  Home,
  LoaderCircle,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  TestTube2,
  X,
} from "lucide-react";

import TestService from "@/services/test.service";
import formSubmissionService from "@/services/formSubmission.service";

type PackageBookingInfo = {
  id: string;
  slug: string;
  title: string;
  amount: number;
  currency: string;
  displayPrice?: string;
  biomarkersCount: number;
  turnaround: string;
};

type LabTest = {
  id: string;
  name: string;
  shortDescription?: string;
  price: number;
  discountPrice: number;
};

type BookingLocation = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  capturedAt: string;
};

type Props = {
  packageData: PackageBookingInfo;
};

const inputClass =
  "h-11 w-full rounded-xl border border-[var(--ba-line)] bg-white px-3.5 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-light)] focus:border-[var(--ba-gold)] focus:ring-2 focus:ring-[var(--ba-gold)]/15";

function formatPrice(amount: number, currency: string) {
  return `${currency} ${Number(amount || 0).toLocaleString("en-AE", {
    maximumFractionDigits: 2,
  })}`;
}

export default function PackageBookingCard({ packageData }: Props) {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [success, setSuccess] = useState(false);

  const [search, setSearch] = useState("");
  const [tests, setTests] = useState<LabTest[]>([]);
  const [selectedTests, setSelectedTests] = useState<LabTest[]>([]);
  const [showTests, setShowTests] = useState(false);
  const [testsLoading, setTestsLoading] = useState(false);
  const [testsError, setTestsError] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");

  const [location, setLocation] = useState<BookingLocation | null>(null);

  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const addOnTotal = useMemo(
    () =>
      selectedTests.reduce(
        (sum, test) => sum + Number(test.discountPrice ?? test.price ?? 0),
        0,
      ),
    [selectedTests],
  );

  const packageAmount = Number(packageData.amount || 0);
  const totalAmount = packageAmount + addOnTotal;
  const priceAvailable = packageAmount > 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash === "#book-package") {
        setIsOpen(true);
      }
    };

    openFromHash();

    window.addEventListener("hashchange", openFromHash);

    return () => {
      window.removeEventListener("hashchange", openFromHash);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) {
        closeBooking();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, submitting]);

  useEffect(() => {
    if (!isOpen || !showTests) return;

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
          setTestsError("Unable to load available tests.");
        }
      } finally {
        if (active) {
          setTestsLoading(false);
        }
      }
    }

    const timer = setTimeout(loadTests, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [isOpen, showTests, search]);

  function openBooking() {
    setError("");
    setSuccess(false);
    setIsOpen(true);
  }

  function closeBooking() {
    if (submitting) return;

    setIsOpen(false);

    if (window.location.hash === "#book-package") {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
    }
  }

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

  function requestCurrentLocation() {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Location services are not supported by this browser.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: Number.isFinite(position.coords.accuracy)
            ? position.coords.accuracy
            : null,
          capturedAt: new Date().toISOString(),
        });

        setLocationError("");
        setLocationLoading(false);
      },
      (error) => {
        let message = "Unable to get your current location.";

        if (error.code === 1) {
          message =
            "Location permission was denied. Please allow location access and try again.";
        }

        if (error.code === 2) {
          message = "Your location could not be determined. Please try again.";
        }

        if (error.code === 3) {
          message = "Location request timed out. Please try again.";
        }

        setLocationError(message);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!appointmentDate) {
      setError("Please select your preferred collection date.");
      return;
    }

    if (!appointmentTime) {
      setError("Please select your preferred collection time.");
      return;
    }

    if (!location) {
      setError("Please share your current location for home collection.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        appointment: `Health Package - ${packageData.title}`,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        appointmentDate,
        appointmentTime,
        package: {
          id: packageData.id,
          slug: packageData.slug,
          title: packageData.title,
          amount: packageAmount,
          currency: packageData.currency,
        },

        addOnTests: selectedTests.map((test) => ({
          name: test.name,
          shortDescription: test.shortDescription || null,
          price: Number(test.price || 0),
          discountPrice: Number(test.discountPrice || 0),
          finalPrice: Number(test.discountPrice ?? test.price ?? 0),
        })),

        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          source: "browser-geolocation",
          capturedAt: location.capturedAt,
        },
      };

      const result =
        await formSubmissionService.createAppointmentSubmission(payload);

      if (!result.success) {
        throw new Error(result.message || "Unable to submit your booking.");
      }

      setSuccess(true);
    } catch (err) {
      console.error("Booking submission error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your booking. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function resetBooking() {
    setSuccess(false);
    setError("");
    setSelectedTests([]);
    setSearch("");
    setShowTests(false);
    setName("");
    setPhone("");
    setLocation(null);
    setLocationError("");
  }

  const modal = (
    <div
      className="fixed inset-0 z-[99999] flex bg-[var(--ba-navy-deep)]/70 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          closeBooking();
        }
      }}
    >
      <div className="flex h-[100dvh] w-full items-end justify-center sm:items-center sm:p-4 lg:p-6">
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="package-booking-title"
          className="flex h-[100dvh] w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:max-h-[calc(100dvh-32px)] sm:rounded-[28px]"
        >
          <header className="flex shrink-0 items-center justify-between border-b border-[var(--ba-line)] bg-[var(--ba-cream)] px-5 py-4 sm:px-7">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Home healthcare booking
              </p>

              <h2
                id="package-booking-title"
                className="mt-1 truncate font-display text-xl text-[var(--text-primary)] sm:text-2xl"
              >
                {success ? "Booking confirmed" : "Book your package"}
              </h2>
            </div>

            <button
              type="button"
              onClick={closeBooking}
              disabled={submitting}
              aria-label="Close booking"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--ba-line)] bg-white text-[var(--text-primary)] transition hover:bg-[var(--ba-paper)] disabled:opacity-50"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          {success ? (
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="p-6 sm:p-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="h-7 w-7" />
                </div>

                <h3 className="mt-5 font-display text-2xl text-[var(--text-primary)] sm:text-3xl">
                  Booking request received
                </h3>

                <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--text-body)]">
                  Thanks, {name}. Your package request has been submitted. Our
                  team will contact you to confirm the home collection details.
                </p>

                <div className="mt-6 rounded-2xl border border-[var(--ba-line)] bg-[var(--ba-cream)] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--text-muted)]">
                        Package
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                        {packageData.title}
                      </p>
                    </div>

                    <p className="shrink-0 font-display text-xl text-[var(--text-primary)]">
                      {priceAvailable
                        ? formatPrice(totalAmount, packageData.currency)
                        : packageData.displayPrice || "Price on request"}
                    </p>
                  </div>

                  {selectedTests.length > 0 && (
                    <div className="mt-4 border-t border-[var(--ba-line)] pt-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                        Add-on tests
                      </p>

                      <div className="mt-3 space-y-2">
                        {selectedTests.map((test) => (
                          <div
                            key={test.id}
                            className="flex items-center justify-between gap-3 text-xs"
                          >
                            <span className="text-[var(--text-body)]">
                              {test.name}
                            </span>

                            <span className="font-semibold text-[var(--text-primary)]">
                              {formatPrice(
                                Number(test.discountPrice ?? test.price ?? 0),
                                packageData.currency,
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex items-center gap-2 border-t border-[var(--ba-line)] pt-4 text-xs text-emerald-800">
                    <MapPin className="h-4 w-4" />
                    Location captured for home collection
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    resetBooking();
                    closeBooking();
                  }}
                  className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--ba-navy-deep)] px-5 py-4 text-sm font-bold text-white transition hover:bg-[var(--ba-navy)]"
                >
                  Done
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <form
                  id="package-booking-form"
                  onSubmit={handleSubmit}
                  className="p-5 sm:p-7"
                >
                  <div className="rounded-2xl border border-[var(--ba-line)] bg-[var(--ba-paper)] p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                          Selected package
                        </p>

                        <h3 className="mt-1 text-base font-semibold text-[var(--text-primary)] sm:text-lg">
                          {packageData.title}
                        </h3>

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--text-body)]">
                          <span className="inline-flex items-center gap-1.5">
                            <TestTube2 className="h-3.5 w-3.5 text-[var(--ba-gold)]" />
                            {packageData.biomarkersCount} biomarkers
                          </span>

                          <span className="inline-flex items-center gap-1.5">
                            <Clock3 className="h-3.5 w-3.5 text-[var(--ba-gold)]" />
                            {packageData.turnaround}
                          </span>

                          <span className="inline-flex items-center gap-1.5">
                            <Home className="h-3.5 w-3.5 text-[var(--ba-gold)]" />
                            Home collection
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                          Package
                        </p>

                        <p className="mt-1 font-display text-xl text-[var(--text-primary)]">
                          {priceAvailable
                            ? formatPrice(packageAmount, packageData.currency)
                            : packageData.displayPrice || "On request"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <section className="mt-7">
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          Add-on tests
                        </p>

                        <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                          Add individual tests to your selected package.
                        </p>
                      </div>

                      <span className="rounded-full bg-[var(--ba-cream)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text-muted)]">
                        {selectedTests.length} selected
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowTests((current) => !current)}
                      className="mt-4 flex w-full items-center justify-between gap-4 rounded-xl border border-[var(--ba-line)] bg-white p-4 text-left transition hover:border-[var(--ba-gold)]"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--ba-gold)]/10 text-[var(--ba-gold)]">
                          <Plus className="h-4 w-4" />
                        </span>

                        <span>
                          <span className="block text-sm font-semibold text-[var(--text-primary)]">
                            Browse available tests
                          </span>

                          <span className="mt-1 block text-xs text-[var(--text-muted)]">
                            Optional add-ons
                          </span>
                        </span>
                      </span>

                      <ArrowRight
                        className={`h-4 w-4 text-[var(--text-muted)] transition-transform ${
                          showTests ? "rotate-90" : ""
                        }`}
                      />
                    </button>

                    {showTests && (
                      <div className="mt-3 rounded-xl border border-[var(--ba-line)] bg-white p-4">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-light)]" />

                          <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search lab tests"
                            className={`${inputClass} pl-9`}
                          />
                        </div>

                        {testsLoading ? (
                          <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--text-muted)]">
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            Loading tests...
                          </div>
                        ) : testsError ? (
                          <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm leading-5 text-red-700">
                            {testsError}
                          </div>
                        ) : tests.length === 0 ? (
                          <div className="py-8 text-center text-sm text-[var(--text-muted)]">
                            No tests found.
                          </div>
                        ) : (
                          <div className="mt-3 max-h-60 divide-y divide-[var(--ba-line)] overflow-y-auto">
                            {tests.map((test) => {
                              const selected = selectedTests.some(
                                (item) => item.id === test.id,
                              );

                              const testPrice = Number(
                                test.discountPrice ?? test.price ?? 0,
                              );

                              return (
                                <div
                                  key={test.id}
                                  className="flex items-center gap-3 py-3"
                                >
                                  <button
                                    type="button"
                                    onClick={() => toggleTest(test)}
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                                      selected
                                        ? "border-[var(--ba-gold)] bg-[var(--ba-gold)] text-white"
                                        : "border-[var(--ba-line)] bg-white"
                                    }`}
                                    aria-label={
                                      selected
                                        ? `Remove ${test.name}`
                                        : `Add ${test.name}`
                                    }
                                  >
                                    {selected && <Check className="h-3 w-3" />}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => toggleTest(test)}
                                    className="min-w-0 flex-1 text-left"
                                  >
                                    <span className="block text-sm font-medium text-[var(--text-primary)]">
                                      {test.name}
                                    </span>

                                    {test.shortDescription && (
                                      <span className="mt-1 block line-clamp-2 text-xs leading-5 text-[var(--text-muted)]">
                                        {test.shortDescription}
                                      </span>
                                    )}
                                  </button>

                                  <span className="shrink-0 text-sm font-semibold text-[var(--text-primary)]">
                                    {formatPrice(
                                      testPrice,
                                      packageData.currency,
                                    )}
                                  </span>

                                  <button
                                    type="button"
                                    onClick={() => toggleTest(test)}
                                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                                      selected
                                        ? "border-red-200 bg-red-50 text-red-600"
                                        : "border-[var(--ba-line)] text-[var(--text-primary)] hover:border-[var(--ba-gold)]"
                                    }`}
                                    aria-label={
                                      selected
                                        ? `Remove ${test.name}`
                                        : `Add ${test.name}`
                                    }
                                  >
                                    {selected ? (
                                      <X className="h-4 w-4" />
                                    ) : (
                                      <Plus className="h-4 w-4" />
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {selectedTests.length > 0 && (
                          <div className="mt-4 border-t border-[var(--ba-line)] pt-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                              Selected tests
                            </p>

                            <div className="mt-3 space-y-2">
                              {selectedTests.map((test) => (
                                <div
                                  key={test.id}
                                  className="flex items-center justify-between gap-3 rounded-lg bg-[var(--ba-paper)] px-3 py-2.5"
                                >
                                  <span className="min-w-0 truncate text-xs text-[var(--text-body)]">
                                    {test.name}
                                  </span>

                                  <div className="flex shrink-0 items-center gap-3">
                                    <span className="text-xs font-semibold">
                                      {formatPrice(
                                        Number(
                                          test.discountPrice ?? test.price ?? 0,
                                        ),
                                        packageData.currency,
                                      )}
                                    </span>

                                    <button
                                      type="button"
                                      onClick={() => removeTest(test.id)}
                                      className="text-xs font-semibold text-red-600"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </section>

                  <section className="mt-7 border-t border-[var(--ba-line)] pt-7">
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        Contact details
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                        We only need your name and phone number to confirm your
                        booking.
                      </p>
                    </div>

                    <div className="mt-4 space-y-4">
                      <Field label="Full name">
                        <input
                          required
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                          autoComplete="name"
                          placeholder="Enter your full name"
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Phone number">
                        <input
                          required
                          type="tel"
                          value={phone}
                          onChange={(event) => setPhone(event.target.value)}
                          autoComplete="tel"
                          placeholder="Enter your phone number"
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Email address">
                        <input
                          required
                          type="email"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          autoComplete="email"
                          placeholder="Enter your email address"
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Preferred collection date">
                        <input
                          required
                          type="date"
                          min={new Date().toLocaleDateString("en-CA")}
                          value={appointmentDate}
                          onChange={(event) =>
                            setAppointmentDate(event.target.value)
                          }
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Preferred collection time (Dubai)">
                        <select
                          required
                          value={appointmentTime}
                          onChange={(event) =>
                            setAppointmentTime(event.target.value)
                          }
                          className={inputClass}
                        >
                          <option value="">Select preferred time</option>
                          {Array.from({ length: 50 }, (_, index) => {
                            const totalMinutes = 6 * 60 + 45 + index * 15;
                            const hours = Math.floor(totalMinutes / 60);
                            const minutes = totalMinutes % 60;
                            const value = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
                            const period = hours >= 12 ? "PM" : "AM";
                            const displayHour = hours % 12 || 12;
                            const label = `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;

                            return (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            );
                          })}
                          <option value="19:00">7:00 PM</option>
                        </select>
                      </Field>
                    </div>
                  </section>

                  <section className="mt-7 border-t border-[var(--ba-line)] pt-7">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          Home collection location
                        </p>

                        <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                          Share your current location so our team can arrange
                          collection at the right place.
                        </p>
                      </div>

                      <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ba-gold)]" />
                    </div>

                    {!location ? (
                      <button
                        type="button"
                        onClick={requestCurrentLocation}
                        disabled={locationLoading}
                        className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--ba-gold)] bg-[var(--ba-gold)]/5 px-5 py-3 text-sm font-semibold text-[var(--ba-navy-deep)] transition hover:bg-[var(--ba-gold)]/10 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {locationLoading ? (
                          <>
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            Detecting your location...
                          </>
                        ) : (
                          <>
                            <Crosshair className="h-4 w-4" />
                            Use my current location
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-emerald-700">
                            <Check className="h-4 w-4" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-emerald-900">
                              Location captured
                            </p>

                            <p className="mt-1 text-xs leading-5 text-emerald-800/75">
                              Your precise coordinates will be sent securely
                              with the booking request.
                            </p>

                            {location.accuracy !== null && (
                              <p className="mt-2 text-[11px] font-medium text-emerald-800">
                                Accuracy: approximately{" "}
                                {Math.round(location.accuracy)}m
                              </p>
                            )}

                            <button
                              type="button"
                              onClick={requestCurrentLocation}
                              disabled={locationLoading}
                              className="mt-3 text-xs font-semibold text-emerald-900 underline underline-offset-2"
                            >
                              {locationLoading
                                ? "Updating..."
                                : "Update location"}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {locationError && (
                      <div className="mt-3 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">
                        {locationError}
                      </div>
                    )}

                    <p className="mt-3 flex items-start gap-2 text-[11px] leading-5 text-[var(--text-muted)]">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      Your location is used to arrange your home collection.
                    </p>
                  </section>

                  {error && (
                    <div
                      role="alert"
                      className="mt-6 rounded-xl bg-red-50 p-3 text-sm leading-5 text-red-700"
                    >
                      {error}
                    </div>
                  )}
                </form>
              </div>

              <div className="shrink-0 border-t border-[var(--ba-line)] bg-white px-5 py-4 sm:px-7">
                <div className="mb-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      Estimated total
                    </p>

                    <p className="mt-0.5 font-display text-2xl text-[var(--text-primary)]">
                      {priceAvailable
                        ? formatPrice(totalAmount, packageData.currency)
                        : packageData.displayPrice || "Price on request"}
                    </p>
                  </div>

                  {selectedTests.length > 0 && (
                    <div className="text-right">
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Add-ons
                      </p>

                      <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                        {formatPrice(addOnTotal, packageData.currency)}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  form="package-booking-form"
                  disabled={submitting || locationLoading || !location}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--ba-navy-deep)] px-5 py-4 text-sm font-bold text-white transition hover:bg-[var(--ba-navy)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      Submitting request...
                    </>
                  ) : (
                    <>
                      Request booking
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <p className="mt-2 text-center text-[10px] leading-4 text-[var(--text-muted)]">
                  Appointment availability will be confirmed by our team.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );

  return (
    <>
      <div
        id="book-package"
        className="overflow-hidden rounded-[28px] border border-[var(--ba-line)] bg-white shadow-[0_20px_50px_rgba(13,29,51,0.08)]"
      >
        <div className="border-b border-[var(--ba-line)] bg-[var(--ba-cream)] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Selected package
          </p>

          <h2 className="mt-2 font-display text-2xl leading-tight text-[var(--text-primary)]">
            {packageData.title}
          </h2>
        </div>

        <div className="p-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs text-[var(--text-muted)]">Total price</p>

              <p className="mt-1 font-display text-3xl text-[var(--text-primary)]">
                {priceAvailable
                  ? formatPrice(packageAmount, packageData.currency)
                  : packageData.displayPrice || "Price on request"}
              </p>
            </div>

            <span className="rounded-full bg-[var(--ba-sage)]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--ba-sage)]">
              One-time
            </span>
          </div>

          <div className="my-6 h-px bg-[var(--ba-line)]" />

          <div className="space-y-4">
            <BookingPoint
              icon={TestTube2}
              title={`${packageData.biomarkersCount} biomarkers`}
            />

            <BookingPoint
              icon={Clock3}
              title={`${packageData.turnaround} results`}
            />

            <BookingPoint icon={Home} title="Professional home collection" />

            <BookingPoint
              icon={ShieldCheck}
              title="Digital laboratory report"
            />
          </div>

          <button
            type="button"
            onClick={openBooking}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--ba-navy-deep)] px-5 py-4 text-sm font-bold text-white transition hover:bg-[var(--ba-navy)] hover:shadow-lg"
          >
            Book this package
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-4 text-center text-[11px] leading-5 text-[var(--text-muted)]">
            Add optional tests and share your collection location during
            booking.
          </p>
        </div>
      </div>

      {mounted && isOpen && createPortal(modal, document.body)}
    </>
  );
}

function BookingPoint({
  icon: Icon,
  title,
}: {
  icon: typeof TestTube2;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--ba-gold)]/10 text-[var(--ba-gold)]">
        <Icon className="h-4 w-4" />
      </div>

      <span className="text-sm font-medium text-[var(--text-primary)]">
        {title}
      </span>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-[var(--text-primary)]">
        {label}
      </span>

      {children}
    </label>
  );
}
