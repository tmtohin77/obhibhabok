import type { Metadata, Viewport } from "next";
import { Hind_Siliguri } from "next/font/google";
// @ts-ignore Next.js handles global CSS imports at build time.
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["bengali", "latin"],
  variable: "--font-hind-siliguri",
});

// PWA মেটাডেটা এবং মোবাইল স্ক্রিনের জন্য Viewport সেটিংস
export const metadata: Metadata = {
  title: "অভিভাবক - মাদরাসা ম্যানেজমেন্ট",
  description: "মাদরাসা শিক্ষার্থী ও অভিভাবক ব্যবস্থাপনা অ্যাপ",
  manifest: "/manifest.webmanifest", // Next.js অটোমেটিক manifest.ts-কে এই লিংকে কনভার্ট করে
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "অভিভাবক",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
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
        
        {/* Service Worker রেজিস্ট্রেশন স্ক্রিপ্ট */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
                      console.log('Service Worker registration successful');
                    },
                    function(err) {
                      console.log('Service Worker registration failed: ', err);
                    }
                  );
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}