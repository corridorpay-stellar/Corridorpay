"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/send", label: "Send" },
  { href: "/markets", label: "Markets" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/track", label: "Track" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  return <header className="topbar">
    <Link className="brand" href="/"><span className="brand-mark">C</span><span>Corridor<span className="brand-light">Pay</span></span></Link>
    <nav className="site-nav" aria-label="Main navigation">
      {LINKS.map((link) => <Link key={link.href} href={link.href} className={pathname === link.href ? "active" : undefined}>{link.label}</Link>)}
    </nav>
    <span className="network-pill"><span className="pulse" /> Stellar payment rails</span>
  </header>;
}
