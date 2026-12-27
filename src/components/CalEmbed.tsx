'use client'

import Script from 'next/script'
import { useEffect, useState } from 'react'

import { Skeleton } from '@/components/ui/skeleton'

export default function CalEmbed() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const root = document.getElementById('my-cal-inline-30min')
    if (!root) return

    const markReady = () => {
      if (root.querySelector('iframe')) setReady(true)
    }

    markReady()
    const observer = new MutationObserver(markReady)
    observer.observe(root, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div className="relative min-h-[700px] w-full">
        {ready ? null : (
          <div
            role="status"
            aria-label="Loading calendar"
            className="border-border/70 absolute inset-0 border p-6"
          >
            <Skeleton className="h-8 w-48" />
            <Skeleton className="mt-6 h-[520px] w-full" />
          </div>
        )}
        <div
          id="my-cal-inline-30min"
          className="border-border/70 bg-background min-h-[700px] w-full border"
        />
      </div>
      <Script id="cal-inline-30min" strategy="afterInteractive">
        {`(function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
Cal("init", "30min", { origin: "https://app.cal.com" });
Cal.config = Cal.config || {};
Cal.config.forwardQueryParams = true;
Cal.ns["30min"]("inline", {
  elementOrSelector: "#my-cal-inline-30min",
  config: { layout: "month_view", useSlotsViewOnSmallScreen: "true" },
  calLink: "hoangndst/30min",
});
Cal.ns["30min"]("ui", { hideEventTypeDetails: false, layout: "month_view" });`}
      </Script>
    </>
  )
}
