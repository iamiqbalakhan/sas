"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export default function GroworaLeadModal() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.gwLeadFormHeight && iframeRef.current) {
        iframeRef.current.style.height = `${event.data.gwLeadFormHeight}px`;
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--ba-navy-deep)] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[var(--ba-navy)] hover:shadow-lg"
      >
        Talk to Our Care Team
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--ba-navy-deep)]/70 p-3 backdrop-blur-sm sm:p-6"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setOpen(false);
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="growora-modal-title"
              className="relative flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[var(--ba-gold)]/20 bg-white shadow-2xl"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-[var(--ba-navy-deep)]/10 bg-[var(--ba-navy-deep)] px-5 py-4 sm:px-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ba-gold)]">
                    SAS Homecares
                  </p>
                  <h2
                    id="growora-modal-title"
                    className="mt-1 text-lg font-semibold text-white"
                  >
                    Talk to Our Care Team
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close lead form"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5">
                <iframe
                  ref={iframeRef}
                  src="https://www.heygrowfy.com/l/sila-al-shifa?business=6a340286c512f70f03c80338&embed=1"
                  title="SAS Homecares Lead Form"
                  loading="lazy"
                  className="mx-auto block w-full border-0"
                  style={{
                    minHeight: "450px",
                  }}
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
