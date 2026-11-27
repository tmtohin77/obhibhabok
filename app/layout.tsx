import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
// @ts-ignore Next.js handles global CSS imports at build time.
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["bengali", "latin"],
  variable: "--font-hind-siliguri",
});

export const metadata: Metadata = {
  title: "অভিভাবক - মাদরাসা ম্যানেজমেন্ট",
  description: "মাদরাসা শিক্ষার্থী ও অভিভাবক ব্যবস্থাপনা অ্যাপ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn">
      <body className={`${hindSiliguri.className} antialiased`}>
        {children}
      </body>
    </html>
  );
}