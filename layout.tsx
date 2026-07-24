import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Providers, Navbar, Footer } from "@/components/Chrome";

export const metadata: Metadata = {
  title: "Luxora — Elevate Your Everyday Style",
  description:
    "Luxora is a premium e-commerce marketplace for fashion, electronics, beauty, fitness and home decor — crafted for a life well lived.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#f7f5f1] text-stone-900 antialiased">
        <Providers>
          <Navbar />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
