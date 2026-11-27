"use client";

import type { ReactNode } from "react";

type ServiceBookingTriggerProps = {
  children: ReactNode;
  className?: string;
  optionSlug?: string;
};

export default function ServiceBookingTrigger({
  children,
  className,
  optionSlug,
}: ServiceBookingTriggerProps) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        window.dispatchEvent(
          new CustomEvent("open-service-booking", {
            detail: { optionSlug },
          }),
        );
      }}
    >
      {children}
    </button>
  );
}
