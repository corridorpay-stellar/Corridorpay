import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CorridorPay — Stellar payouts",
  description: "Pay with XLM, USDC or EURC and request local-currency payouts across African corridors."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
