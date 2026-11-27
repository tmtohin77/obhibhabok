"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const menuItems = [
    { name: "ড্যাশবোর্ড", href: "/admin/dashboard" },
    { name: "শিক্ষার্থী", href: "/admin/students" },
    { name: "উপস্থিতি", href: "/admin/attendance" },
    { name: "বেতন", href: "/admin/fees" },
    { name: "ছুটির আবেদন", href: "/admin/leaves" },
    { name: "পরীক্ষার রেজাল্ট", href: "/admin/results" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* মোবাইল হেডার (শুধু ছোট স্ক্রিনে দেখাবে) */}
      <div className="md:hidden bg-emerald-800 text-white p-4 flex justify-between items-center shadow-md">
        <h1 className="text-xl font-bold">অভিভাবক</h1>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 border border-emerald-600 rounded">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
        </button>
      </div>

      {/* সাইডবার (ডেস্কটপে দেখাবে, মোবাইলে টগল করলে) */}
      <aside className={`bg-emerald-800 text-white w-full md:w-64 flex-shrink-0 md:flex md:flex-col ${isMobileMenuOpen ? "block" : "hidden"} md:block transition-all duration-300`}>
        <div className="hidden md:block p-6 text-2xl font-bold border-b border-emerald-700 text-center">
          অভিভাবক
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block px-4 py-3 rounded-md transition-colors ${
                pathname.startsWith(item.href)
                  ? "bg-emerald-900 font-semibold"
                  : "hover:bg-emerald-700"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-emerald-700">
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-3 rounded-md hover:bg-red-600 transition-colors font-semibold"
          >
            লগআউট
          </button>
        </div>
      </aside>

      {/* মূল কন্টেন্ট */}
      <main className="flex-1 overflow-x-hidden p-4 md:p-8 w-full">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}