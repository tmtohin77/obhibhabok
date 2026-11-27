"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function FeesPage() {
  const supabase = createClient();
  const [fees, setFees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchFees = async () => {
    const { data } = await supabase
      .from("fees")
      .select(`*, students (name, class)`)
      .order("created_at", { ascending: false });
    if (data) setFees(data);
  };

  useEffect(() => {
    fetchFees();
  }, [supabase]);

  const handleMarkAsPaid = async (id: string) => {
    setLoading(true);
    const { error } = await supabase
      .from("fees")
      .update({ paid: true, paid_at: new Date().toISOString() })
      .eq("id", id);

    if (!error) {
      fetchFees(); // ডেটা রিফ্রেশ
    } else {
      alert("সমস্যা হয়েছে: " + error.message);
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">বেতন তালিকা</h1>
        <Link
          href="/admin/fees/new"
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          + নতুন বেতন যোগ করুন
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-sm">
              <th className="p-4 font-medium">শিক্ষার্থীর নাম</th>
              <th className="p-4 font-medium">শ্রেণি</th>
              <th className="p-4 font-medium">বিবরণ</th>
              <th className="p-4 font-medium">টাকা</th>
              <th className="p-4 font-medium">স্ট্যাটাস</th>
              <th className="p-4 font-medium">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody>
            {fees && fees.length > 0 ? (
              fees.map((fee) => (
                <tr key={fee.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="p-4">{fee.students?.name || "অজানা"}</td>
                  <td className="p-4">{fee.students?.class || "-"}</td>
                  <td className="p-4">{fee.title || fee.fee_type}</td>
                  <td className="p-4 font-semibold">৳ {fee.amount}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${fee.paid ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {fee.paid ? 'পরিশোধিত' : 'বকেয়া'}
                    </span>
                  </td>
                                    <td className="p-4">
                    {fee.paid !== true ? (
                      <button
                        onClick={() => handleMarkAsPaid(fee.id)}
                        disabled={loading}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap"
                      >
                        পরিশোধ করুন
                      </button>
                    ) : (
                      <span className="text-emerald-600 text-sm font-medium">সম্পন্ন</span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  কোনো বেতন রেকর্ড পাওয়া যায়নি।
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}