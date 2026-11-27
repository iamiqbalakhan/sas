"use client";

import { useEffect, useRef } from "react";

export default function GroworaLeadForm() {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.gwLeadFormHeight) {
        const iframe = iframeRef.current;

        if (iframe) {
          iframe.style.height = `${event.data.gwLeadFormHeight}px`;
        }
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  return (
    <div id="growora-lead-form" className="scroll-mt-24 px-4 py-8">
      <iframe
        ref={iframeRef}
        src="https://www.heygrowfy.com/l/sila-al-shifa?business=6a340286c512f70f03c80338&embed=1"
        title="Lead Form"
        loading="lazy"
        style={{
          display: "block",
          width: "100%",
          maxWidth: "480px",
          margin: "0 auto",
          border: 0,
          minHeight: "200px",
        }}
      />
    </div>
  );
}
