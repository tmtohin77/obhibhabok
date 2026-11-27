"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function NewStudentPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const guardianEmail = formData.get("guardian_email") as string;
    
    // অটোমেটিক লগইন কোড জেনারেট (RA-2026-XXXX)
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const loginCode = `RA-2026-${randomNum}`;

    let guardianUserId = null;

    // যদি অভিভাবকের ইমেইল দেওয়া হয়, তবে তার user_id খুঁজে বের করা
    if (guardianEmail) {
      const { data: userId, error: rpcError } = await supabase.rpc("get_user_id_by_email", {
        email_input: guardianEmail,
      });
      
      if (rpcError) {
        console.error("User ID খুঁজতে সমস্যা:", rpcError);
      } else if (userId) {
        guardianUserId = userId;
      } else {
        setError("এই ইমেইল দিয়ে কোনো অভিভাবক অ্যাকাউন্ট খুঁজে পাওয়া যায়নি।");
        setLoading(false);
        return;
      }
    }

    const { error: insertError } = await supabase.from("students").insert({
      name: formData.get("name"),
      class: formData.get("class"),
      roll_no: formData.get("roll_no"),
      guardian_name: formData.get("guardian_name"),
      guardian_phone: formData.get("guardian_phone"),
      guardian_email: guardianEmail,
      guardian_user_id: guardianUserId, // অভিভাবকের আইডি এখানে সেভ হচ্ছে
      login_code: loginCode,
    });

    if (insertError) {
      setError("শিক্ষার্থী যোগ করতে সমস্যা হয়েছে: " + insertError.message);
      setLoading(false);
    } else {
      router.push("/admin/students");
      router.refresh();
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">নতুন শিক্ষার্থী যোগ করুন</h1>
      
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">শিক্ষার্থীর নাম *</label>
          <input required name="name" type="text" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">শ্রেণি *</label>
            <input required name="class" type="text" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">রোল নম্বর</label>
            <input name="roll_no" type="text" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">অভিভাবকের নাম</label>
            <input name="guardian_name" type="text" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">অভিভাবকের ফোন</label>
            <input name="guardian_phone" type="text" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
        </div>

        {/* নতুন যোগ করা ফিল্ড: অভিভাবকের ইমেইল */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">অভিভাবকের ইমেইল (লগইন আইডি) *</label>
          <input required name="guardian_email" type="email" placeholder="যে ইমেইল দিয়ে অভিভাবক অ্যাকাউন্ট খুলেছেন" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
          <p className="text-xs text-gray-500 mt-1">এই ইমেইল দিয়েই গার্ডিয়ানের অ্যাকাউন্ট লিংক হবে।</p>
        </div>

        <button disabled={loading} type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-lg font-medium hover:bg-emerald-700 transition-colors mt-4 disabled:opacity-50">
          {loading ? "সেভ হচ্ছে..." : "সেভ করুন"}
        </button>
      </form>
    </div>
  );
}
