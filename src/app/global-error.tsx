"use client";

// Shown only if the app crashes in the browser. Add ?debug to the URL to see
// the error itself (used to diagnose problems on the live site).
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  const debug = typeof window !== "undefined" && window.location.search.includes("debug");
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: 32 }}>
        <h1>Something went wrong</h1>
        <p>
          Please reload the page, or call <a href="tel:+17744980528">(774) 498-0528</a>.
        </p>
        {debug ? (
          <pre id="tp-debug" style={{ whiteSpace: "pre-wrap", fontSize: 12 }}>
            {String(error?.name)}: {String(error?.message)}
            {"\n"}
            {String(error?.stack).slice(0, 3000)}
          </pre>
        ) : null}
      </body>
    </html>
  );
}
