import type { Metadata } from "next";
import { Geist, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const bengali = Hind_Siliguri({
  variable: "--font-bengali",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Silaia — Every Stitch. Tracked. · সিলাইয়া",
  description:
    "Silaia (সিলাইয়া) — the operating system for tailoring shops and boutiques in Bangladesh. Orders, measurements, inventory and customer tracking, built for the Eid rush.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${bengali.variable} h-full`}>
      <body className="h-full bg-gray-50 antialiased" suppressHydrationWarning>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
