"use client";

import Image from "next/image";
import { useState } from "react";
import { ClipboardList, X, ShieldCheck } from "lucide-react";
import formSubmissionService from "@/services/formSubmission.service";

type Test = {
  id: string;
  name: string;
  discountPrice: number | string;
};

type TestCartDrawerProps = {
  selectedTests: Test[];
  totalAmount: number;
  totalSavings: number;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onRemove: (id: string) => void;
};

export default function TestCartDrawer({
  selectedTests,
  totalAmount,
  totalSavings,
  open,
  onOpen,
  onClose,
  onRemove,
}: TestCartDrawerProps) {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    appointmentDate: "",
    appointmentTime: "",
  });

  const getLocation = (): Promise<{
    latitude: number;
    longitude: number;
    accuracy: number | null;
    source: string;
    capturedAt: string;
  } | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy ?? null,
            source: "browser-geolocation",
            capturedAt: new Date().toISOString(),
          });
        },
        () => {
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        },
      );
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");

    if (!form.name.trim()) {
      setError("Please enter your name");
      return;
    }

    if (!form.phone.trim()) {
      setError("Please enter your phone number");
      return;
    }

    if (selectedTests.length === 0) {
      setError("Please select at least one test");
      return;
    }

    try {
      setSubmitting(true);

      const location = await getLocation();

      const response = await formSubmissionService.createTestBookingSubmission({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        appointmentDate: form.appointmentDate,
        appointmentTime: form.appointmentTime,
        tests: selectedTests.map((test) => ({
          id: test.id,
        })),
        location,
      });

      if (response.success) {
        setSuccess(true);
      }
    } catch (error: any) {
      console.error("Test booking failed:", error);

      setError(
        error?.response?.data?.message ||
          "Unable to submit your booking. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const closeBooking = () => {
    if (submitting) return;

    setBookingOpen(false);
    setSuccess(false);
    setError("");
  };

  return (
    <>
      {/* FLOATING BAR */}
      {selectedTests.length > 0 && !open && (
        <button
          onClick={onOpen}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--ba-line)] bg-[var(--ba-navy-deep)] backdrop-blur-xl transition-all"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3 text-white">
              <ClipboardList className="h-5 w-5 text-[var(--ba-gold)]" />

              <span className="text-sm font-medium">
                {selectedTests.length}{" "}
                {selectedTests.length === 1 ? "Test" : "Tests"} Selected
              </span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-lg font-bold text-white">
                AED {totalAmount}
              </span>

              <span className="rounded-md bg-[var(--ba-gold)] px-5 py-2.5 text-sm font-semibold text-white">
                View Package
              </span>
            </div>
          </div>
        </button>
      )}

      {/* DRAWER */}
      {open && (
        <>
          <div
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />

          <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--ba-line)] px-6 py-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Your Package
                </p>

                <h3 className="mt-0.5 text-lg font-semibold text-[var(--ba-navy)]">
                  {selectedTests.length}{" "}
                  {selectedTests.length === 1 ? "Test" : "Tests"} Selected
                </h3>
              </div>

              <button
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--text-muted)] transition hover:bg-[var(--ba-paper)]"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="space-y-1">
                {selectedTests.map((test) => (
                  <div
                    key={test.id}
                    className="flex items-center justify-between gap-3 border-b border-[var(--ba-line)] py-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[var(--ba-navy)]">
                        {test.name}
                      </p>

                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        Individual Lab Test
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="whitespace-nowrap text-sm font-semibold text-[var(--ba-navy)]">
                        AED {test.discountPrice}
                      </span>

                      <button
                        onClick={() => onRemove(test.id)}
                        aria-label={`Remove ${test.name}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--text-light)] transition hover:bg-red-50 hover:text-red-500"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[var(--ba-line)] bg-[var(--ba-cream)] px-6 py-5">
              {totalSavings > 0 && (
                <div className="mb-2 flex items-center justify-between text-sm font-medium text-[var(--ba-sage-dark)]">
                  <span>Total Savings</span>
                  <span>AED {totalSavings}</span>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-[var(--ba-line)] pt-3 text-2xl font-bold text-[var(--ba-navy)]">
                <span>Total</span>
                <span>AED {totalAmount}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setError("");
                  setBookingOpen(true);
                }}
                className="mt-5 w-full rounded-lg bg-[var(--ba-gold)] py-3.5 text-[15px] font-semibold text-white transition hover:brightness-95"
              >
                Continue
              </button>

              <div className="mt-4 flex items-center justify-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center justify-center rounded-md shadow-sm ring-1 ring-[var(--ba-line)]">
                    <Image
                      src="/images/tabby-logo.svg"
                      alt="Tabby"
                      width={56}
                      height={20}
                      className="h-4 w-auto"
                    />
                  </div>

                  <div className="inline-flex items-center justify-center rounded-md shadow-sm ring-1 ring-[var(--ba-line)]">
                    <Image
                      src="/images/tamara.webp"
                      alt="Tamara"
                      width={56}
                      height={20}
                      className="h-4 w-auto"
                    />
                  </div>
                </div>
              </div>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-[var(--text-muted)]">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--ba-gold)]" />
                DHA Licensed &middot; Secure Checkout
              </p>
            </div>
          </div>
        </>
      )}

      {/* BOOKING MODAL */}
      {bookingOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--ba-line)] px-6 py-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Test Booking
                </p>

                <h3 className="mt-1 text-xl font-semibold text-[var(--ba-navy)]">
                  Enter Your Details
                </h3>
              </div>

              {!submitting && (
                <button
                  type="button"
                  onClick={closeBooking}
                  className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--ba-paper)]"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {success ? (
              <div className="px-6 py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50">
                  <ShieldCheck className="h-7 w-7 text-green-600" />
                </div>

                <h3 className="mt-5 text-xl font-semibold text-[var(--ba-navy)]">
                  Booking Submitted
                </h3>

                <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
                  Your test booking request has been submitted successfully. Our
                  team will contact you shortly.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    closeBooking();
                    onClose();
                  }}
                  className="mt-6 w-full rounded-lg bg-[var(--ba-gold)] py-3.5 text-sm font-semibold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="px-6 py-6">
                <div className="mb-5 rounded-lg bg-[var(--ba-paper)] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[var(--text-muted)]">
                      Selected Tests
                    </span>

                    <span className="text-sm font-semibold text-[var(--ba-navy)]">
                      {selectedTests.length}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sm text-[var(--text-muted)]">
                      Total
                    </span>

                    <span className="font-semibold text-[var(--ba-navy)]">
                      AED {totalAmount}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[var(--ba-navy)]">
                      Full Name
                    </label>

                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="Enter your full name"
                      className="h-11 w-full rounded-lg border border-[var(--ba-line)] bg-white px-4 text-sm outline-none focus:border-[var(--ba-gold)] focus:ring-2 focus:ring-[var(--ba-gold)]/15"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[var(--ba-navy)]">
                      Phone Number
                    </label>

                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      placeholder="Enter your phone number"
                      className="h-11 w-full rounded-lg border border-[var(--ba-line)] bg-white px-4 text-sm outline-none focus:border-[var(--ba-gold)] focus:ring-2 focus:ring-[var(--ba-gold)]/15"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[var(--ba-navy)]">
                      Email
                      <span className="ml-1 text-xs font-normal text-[var(--text-light)]">
                        (Optional)
                      </span>
                    </label>

                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      placeholder="Enter your email"
                      className="h-11 w-full rounded-lg border border-[var(--ba-line)] bg-white px-4 text-sm outline-none focus:border-[var(--ba-gold)] focus:ring-2 focus:ring-[var(--ba-gold)]/15"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[var(--ba-navy)]">
                      Preferred Booking Date
                    </label>
                    <input
                      type="date"
                      required
                      min={new Date().toLocaleDateString("en-CA")}
                      value={form.appointmentDate}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          appointmentDate: e.target.value,
                        }))
                      }
                      className="h-11 w-full rounded-lg border border-[var(--ba-line)] bg-white px-4 text-sm outline-none focus:border-[var(--ba-gold)] focus:ring-2 focus:ring-[var(--ba-gold)]/15"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[var(--ba-navy)]">
                      Preferred Booking Time (Dubai)
                    </label>
                    <select
                      required
                      value={form.appointmentTime}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          appointmentTime: e.target.value,
                        }))
                      }
                      className="h-11 w-full rounded-lg border border-[var(--ba-line)] bg-white px-4 text-sm outline-none focus:border-[var(--ba-gold)] focus:ring-2 focus:ring-[var(--ba-gold)]/15"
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
                      <option value="19:00">07:00 PM</option>
                    </select>
                  </div>
                </div>

                {error && (
                  <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 w-full rounded-lg bg-[var(--ba-gold)] py-3.5 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Submit Booking"}
                </button>

                <p className="mt-3 text-center text-xs text-[var(--text-muted)]">
                  Your details are securely submitted to our healthcare team.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
