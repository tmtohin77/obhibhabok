"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function NewFeePage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<any[]>([]);
  const [error, setError] = useState("");

  // শিক্ষার্থীদের লিস্ট আনা
  useEffect(() => {
    const fetchStudents = async () => {
      const { data } = await supabase.from("students").select("id, name, class").eq("active", true);
      if (data) setStudents(data);
    };
    fetchStudents();
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    
    const { error: insertError } = await supabase.from("fees").insert({
      student_id: formData.get("student_id"),
      fee_type: formData.get("fee_type"),
      title: formData.get("title"),
      amount: Number(formData.get("amount")),
      month: formData.get("month"),
      paid: false, // ডিফল্টভাবে বকেয়া থাকবে
    });

    if (insertError) {
      setError("বেতন যোগ করতে সমস্যা হয়েছে: " + insertError.message);
      setLoading(false);
    } else {
      router.push("/admin/fees");
      router.refresh();
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">নতুন বেতন যোগ করুন</h1>
      
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">শিক্ষার্থী নির্বাচন করুন *</label>
          <select required name="student_id" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none">
            <option value="">-- সিলেক্ট করুন --</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.class})</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">বেতনের ধরন *</label>
            <select required name="fee_type" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none">
              <option value="tuition">মাসিক টিউশন</option>
              <option value="hostel">হোস্টেল</option>
              <option value="meal">খাবার</option>
              <option value="exam">পরীক্ষা</option>
              <option value="other">অন্যান্য</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">মাস (যেমন: 2026-11)</label>
            <input name="month" type="text" placeholder="2026-11" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">বিবরণ (Title)</label>
          <input name="title" type="text" placeholder="যেমন: নভেম্বর মাসের বেতন" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">টাকার পরিমাণ *</label>
          <input required name="amount" type="number" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
        </div>

        <button disabled={loading} type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-lg font-medium hover:bg-emerald-700 transition-colors mt-4 disabled:opacity-50">
          {loading ? "সেভ হচ্ছে..." : "সেভ করুন"}
        </button>
      </form>
    </div>
  );
}