"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const loginCode = formData.get("loginCode") as string;
    const phone = formData.get("phone") as string;
    const password = formData.get("password") as string;

    try {
      // ১. সরাসরি ডেটাবেসের ফাংশন দিয়ে শিক্ষার্থী খোঁজা (RLS বাইপাস)
      const { data: studentData, error: studentError } = await supabase
        .rpc("check_student_login_code", { login_code_param: loginCode });

      if (studentError || !studentData) {
        throw new Error("এই লগইন কোডের কোনো শিক্ষার্থী পাওয়া যায়নি। সঠিক কোড দিন।");
      }

      // ডেটা যদি অ্যারে হিসেবে আসে, তবে সেটা নিন
      const student = Array.isArray(studentData) ? studentData[0] : studentData;

      if (student.guardian_user_id) {
        throw new Error("এই শিক্ষার্থীর জন্য ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা হয়েছে।");
      }

      // ২. নতুন ইউজার তৈরি (ফোন নম্বরকে হিডেন ইমেইল হিসেবে ব্যবহার)
      const hiddenEmail = `user${phone}@guardian.obhibhabok.com`;
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: hiddenEmail,
        password: password,
        options: {
          data: {
            full_name: student.guardian_name || "অভিভাবক",
            phone: phone,
            role: "guardian",
          },
        },
      });

      if (authError) throw new Error(authError.message);
      if (!authData.user) throw new Error("একাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।");

      // ৩. শিক্ষার্থীর সাথে অভিভাবককে লিংক করা
      const { error: updateError } = await supabase
        .from("students")
        .update({ guardian_user_id: authData.user.id })
        .eq("id", student.id);

      if (updateError) throw new Error("শিক্ষার্থীর সাথে লিংক করা যায়নি।");

      // সফল হলে ড্যাশবোর্ডে পাঠানো
      router.push("/guardian/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-emerald-700">অভিভাবক</h1>
          <p className="text-gray-500 mt-2 text-sm">প্রথমবার লগইন করছেন? নিচের তথ্য দিন।</p>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">শিক্ষার্থীর লগইন কোড *</label>
            <input required name="loginCode" type="text" placeholder="যেমন: RA-2026-5553" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">মোবাইল নম্বর *</label>
            <input required name="phone" type="tel" placeholder="017XXXXXXXX" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">পাসওয়ার্ড *</label>
            <input required name="password" type="password" placeholder="কমপক্ষে ৬ অক্ষর" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>

          <button disabled={loading} type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-lg font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50">
            {loading ? "অপেক্ষা করুন..." : "একাউন্ট তৈরি করুন"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          আগে থেকেই অ্যাকাউন্ট আছে?{" "}
          <Link href="/login" className="text-emerald-600 font-semibold hover:underline">
            লগইন করুন
          </Link>
        </div>
      </div>
    </div>
  );
}