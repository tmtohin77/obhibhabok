"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AdminLeavesPage() {
  const supabase = createClient();
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLeaves = async () => {
    const { data } = await supabase
      .from("leaves")
      .select("*, students(name, class)")
      .order("created_at", { ascending: false });
    if (data) setLeaves(data);
  };

  useEffect(() => {
    fetchLeaves();
  }, [supabase]);

  const handleAction = async (id: string, status: string) => {
    setLoading(true);
    const { error } = await supabase
      .from("leaves")
      .update({ status })
      .eq("id", id);

    if (!error) {
      fetchLeaves(); // ডেটা রিফ্রেশ
    } else {
      alert("সমস্যা হয়েছে: " + error.message);
    }
    setLoading(false);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">ছুটির আবেদন</h1>
      
      <div className="space-y-4">
        {leaves.length === 0 ? (
          <p className="text-gray-500 text-center">কোনো আবেদন নেই।</p>
        ) : (
          leaves.map((leave) => (
            <div key={leave.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
              <div>
                <h4 className="font-bold text-gray-800">{leave.students?.name} ({leave.students?.class})</h4>
                <p className="text-sm text-gray-600">{leave.from_date} থেকে {leave.to_date}</p>
                <p className="text-sm text-gray-700 mt-1">কারণ: {leave.reason}</p>
              </div>
              <div>
                {leave.status === "pending" ? (
                  <div className="flex gap-2">
                    <button onClick={() => handleAction(leave.id, 'approved')} disabled={loading} className="bg-emerald-500 text-white px-3 py-1 rounded text-sm">অনুমোদন</button>
                    <button onClick={() => handleAction(leave.id, 'rejected')} disabled={loading} className="bg-red-500 text-white px-3 py-1 rounded text-sm">বাতিল</button>
                  </div>
                ) : (
                  <span className={`px-3 py-1 rounded text-sm font-medium ${leave.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                    {leave.status === 'approved' ? 'অনুমোদিত' : 'বাতিল'}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}