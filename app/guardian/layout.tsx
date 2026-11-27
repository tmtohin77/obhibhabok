"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

export default function GuardianLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  // সার্ভিস ওয়ার্কার রেজিস্ট্রেশন
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => console.log("SW registered:", reg))
        .catch((err) => console.log("SW registration failed:", err));
    }
  }, []);

  // নোটিফিকেশন চালু করার ফাংশন
  const subscribeToPush = async () => {
    try {
      if (!("serviceWorker" in navigator)) {
        alert("আপনার ব্রাউজার নোটিফিকেশন সাপোর্ট করে না।");
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        alert("নোটিফিকেশন পারমিশন দেওয়া হয়নি।");
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
      });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // সাবস্ক্রিপশন ডেটাবেসে সেভ করা
      const { error } = await supabase.from("push_subscriptions").insert({
        user_id: user.id,
        endpoint: subscription.endpoint,
        p256dh: subscription.toJSON().keys?.p256dh,
        auth: subscription.toJSON().keys?.auth,
      });

      if (error) throw error;
      
      setIsSubscribed(true);
      alert("নোটিফিকেশন সফলভাবে চালু হয়েছে!");
    } catch (error: any) {
      console.error(error);
      alert("নোটিফিকেশন চালু করতে সমস্যা হয়েছে: " + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* টপ বার */}
      <header className="bg-emerald-700 text-white p-4 shadow-md flex justify-between items-center sticky top-0 z-10">
        <h1 className="text-xl font-bold">অভিভাবক পোর্টাল</h1>
        <button onClick={handleLogout} className="text-sm bg-emerald-800 px-3 py-1.5 rounded-md hover:bg-red-600 transition-colors">
          লগআউট
        </button>
      </header>

      {/* মূল কন্টেন্ট */}
      <main className="p-4 max-w-lg mx-auto">
        {!isSubscribed && (
          <div className="bg-emerald-100 text-emerald-800 p-4 rounded-xl mb-4 flex justify-between items-center shadow-sm">
            <span className="text-sm font-medium">বকেয়া বেতনের অ্যালার্ট পেতে নোটিফিকেশন চালু করুন।</span>
            <button onClick={subscribeToPush} className="bg-emerald-600 text-white px-3 py-1.5 rounded-md text-sm whitespace-nowrap ml-2">
              চালু করুন
            </button>
          </div>
        )}
        {children}
      </main>

      {/* বটম নেভিগেশন */}
      <nav className="fixed bottom-0 w-full bg-white border-t border-gray-200 flex justify-around p-2 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <Link href="/guardian/dashboard" className={`flex flex-col items-center p-2 ${pathname === "/guardian/dashboard" ? "text-emerald-600" : "text-gray-500 hover:text-emerald-500"}`}>
          <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
          <span className="text-xs font-medium">হোম</span>
        </Link>
        <Link href="/guardian/results" className={`flex flex-col items-center p-2 ${pathname === "/guardian/results" ? "text-emerald-600" : "text-gray-500 hover:text-emerald-500"}`}>
          <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <span className="text-xs font-medium">রেজাল্ট</span>
        </Link>
        <Link href="/guardian/leaves" className={`flex flex-col items-center p-2 ${pathname === "/guardian/leaves" ? "text-emerald-600" : "text-gray-500 hover:text-emerald-500"}`}>
           <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          <span className="text-xs font-medium">ছুটি</span>
        </Link>
      </nav>
    </div>
  );
}