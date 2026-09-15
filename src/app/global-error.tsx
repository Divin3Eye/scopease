"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <main
          style={{
            minHeight: "100vh",
            background: "#f8f7f4",
            color: "#0b1220",
            display: "grid",
            placeItems: "center",
            padding: "24px",
            fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          }}
        >
          <section
            style={{
              width: "100%",
              maxWidth: "672px",
              border: "1px solid rgba(11, 18, 32, 0.1)",
              borderRadius: "8px",
              background: "#ffffff",
              padding: "32px",
              boxShadow: "0 24px 80px rgba(15, 23, 42, 0.08)",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                display: "grid",
                placeItems: "center",
                borderRadius: "999px",
                background: "#fef2f2",
                color: "#b91c1c",
              }}
            >
              <AlertTriangle size={20} aria-hidden />
            </div>
            <p
              style={{
                marginTop: "32px",
                color: "#b91c1c",
                fontSize: "12px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.16em",
              }}
            >
              App error
            </p>
            <h1 style={{ margin: "12px 0 0", fontSize: "40px", lineHeight: 1.1, fontWeight: 700 }}>
              Scopease could not load.
            </h1>
            <p style={{ marginTop: "20px", maxWidth: "560px", color: "#64748b", fontSize: "16px", lineHeight: 1.7 }}>
              A page-level recovery screen could not start, so this fallback caught the issue. Try again, or reopen your dashboard in a fresh tab.
            </p>
            {error.digest && (
              <p
                style={{
                  marginTop: "16px",
                  border: "1px solid #fecaca",
                  borderRadius: "8px",
                  background: "#fef2f2",
                  padding: "10px 12px",
                  color: "rgba(127, 29, 29, 0.72)",
                  fontSize: "12px",
                }}
              >
                Error reference: {error.digest}
              </p>
            )}
            <button
              type="button"
              onClick={reset}
              style={{
                marginTop: "32px",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                border: 0,
                borderRadius: "999px",
                background: "#0b1220",
                color: "#ffffff",
                padding: "12px 20px",
                fontSize: "14px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <RotateCcw size={16} aria-hidden />
              Try again
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
