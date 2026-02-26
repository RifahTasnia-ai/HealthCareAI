import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Hind_Siliguri, Inter } from "next/font/google";
import { PrototypeProvider } from "@/components/providers/prototype-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-english",
  display: "swap"
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  variable: "--font-bangla",
  weight: ["400", "500", "600", "700"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "HealthCareAI",
  description:
    "HealthCareAI is a 30-day healthcare check-in platform focused on Bangladesh."
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${hindSiliguri.variable}`}>
        <PrototypeProvider>{children}</PrototypeProvider>
      </body>
    </html>
  );
}
