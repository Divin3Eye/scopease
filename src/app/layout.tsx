import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Scopease — stop losing money to scope creep",
  description: "Lock scope with clients, quote change orders, invoice only approved work.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-50 text-zinc-900 antialiased">
        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
            <a href="/" className="text-lg font-bold">Scopease</a>
            <nav className="flex gap-4 text-sm">
              <a href="/dashboard" className="hover:underline">Dashboard</a>
              <a href="/projects/new" className="hover:underline">New project</a>
              <a href="/login" className="hover:underline">Login</a>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
