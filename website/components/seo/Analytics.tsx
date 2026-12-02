import Script from "next/script";

// Google Analytics 4 and Meta Pixel, switched on by the IDs in Admin → Settings → Site settings → Analytics.
// IDs are checked against a strict pattern before they go into the inline script.
const GA_ID = /^(G|GT|AW|UA)-[A-Z0-9-]+$/i;
const PIXEL_ID = /^\d{5,20}$/;

export default function Analytics({ googleAnalyticsId, metaPixelId }: { googleAnalyticsId?: string | null; metaPixelId?: string | null }) {
  const ga = googleAnalyticsId && GA_ID.test(googleAnalyticsId) ? googleAnalyticsId : null;
  const pixel = metaPixelId && PIXEL_ID.test(metaPixelId) ? metaPixelId : null;

  return (
    <>
      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
        </>
      )}
      {pixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
