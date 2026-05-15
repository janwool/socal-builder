import "./globals.css";
import Link from "next/link";
import type { ReactNode } from "react";

const navItems = [
  ["Dashboard", "/"],
  ["Matrices", "/matrices"],
  ["Personas", "/personas"],
  ["Accounts", "/accounts"],
  ["Review", "/review"],
  ["Jobs", "/jobs"],
  ["Risks", "/risks"]
] as const;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <aside className="sidebar">
            <div className="brand">Ops Loom</div>
            <div className="caption">Semi-automated social control surface</div>
            <nav className="nav" aria-label="Primary">
              {navItems.map(([label, href]) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
            </nav>
          </aside>
          <main className="content">{children}</main>
        </div>
      </body>
    </html>
  );
}

