"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    let emailOrPhone = formData.get("email") as string;
    const password = formData.get("password") as string;

    // যদি ব্যবহারকারী শুধু মোবাইল নম্বর দেয় (অর্থাৎ @ চিহ্ন না থাকে)
    if (!emailOrPhone.includes("@")) {
      emailOrPhone = `user${emailOrPhone}@guardian.obhibhabok.com`;
    }

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: emailOrPhone,
      password: password,
    });

    if (authError) {
      setError("ইমেইল বা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।");
      setLoading(false);
    } else {
      // লগইন সফল হলে রোল চেক করে ড্যাশবোর্ডে পাঠানো হবে (মিডলওয়্যার এটি হ্যান্ডেল করবে)
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-emerald-700">অভিভাবক</h1>
          <p className="text-gray-500 mt-2 text-sm">আকাউন্টে প্রবেশ করুন</p>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ইমেইল / মোবাইল নম্বর</label>
            <input required name="email" type="text" placeholder="example@email.com বা 017XXXXXXXX" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">পাসওয়ার্ড</label>
            <input required name="password" type="password" placeholder="••••••••" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>

          <button disabled={loading} type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-lg font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50">
            {loading ? "প্রবেশ করা হচ্ছে..." : "প্রবেশ করুন"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          প্রথমবার? লগইন কোড দিয়ে{" "}
          <Link href="/signup" className="text-emerald-600 font-semibold hover:underline">
            নিবন্ধন করুন
          </Link>
        </div>
      </div>
    </div>
  );
}