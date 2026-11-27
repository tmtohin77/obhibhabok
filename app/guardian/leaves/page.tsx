"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LeavePage() {
  const supabase = createClient();
  const [leaves, setLeaves] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // ডেটা লোড করা
  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // সন্তানদের তথ্য আনা
      const { data: studentData } = await supabase
        .from("students")
        .select("id, name")
        .eq("guardian_user_id", user.id);
      
      if (studentData) setStudents(studentData);

      // আগের আবেদনগুলো আনা
      const { data: leaveData } = await supabase
        .from("leaves")
        .select("*, students(name)")
        .eq("applied_by", user.id)
        .order("created_at", { ascending: false });
      
      if (leaveData) setLeaves(leaveData);
    };
    fetchData();
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from("leaves").insert({
      student_id: formData.get("student_id"),
      from_date: formData.get("from_date"),
      to_date: formData.get("to_date"),
      reason: formData.get("reason"),
      applied_by: user?.id,
      status: "pending",
    });

    if (!error) {
      setShowForm(false);
      window.location.reload(); // পেজ রিলোড করে নতুন ডেটা আনা
    } else {
      alert("সমস্যা হয়েছে: " + error.message);
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">ছুটির আবেদন</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          {showForm ? "বাতিল করুন" : "+ নতুন আবেদন"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">শিক্ষার্থী</label>
            <select name="student_id" required className="w-full border border-gray-300 rounded-lg p-2 text-sm">
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">শুরুর তারিখ</label>
              <input type="date" name="from_date" required className="w-full border border-gray-300 rounded-lg p-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">শেষের তারিখ</label>
              <input type="date" name="to_date" required className="w-full border border-gray-300 rounded-lg p-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">কারণ</label>
            <textarea name="reason" required rows={3} className="w-full border border-gray-300 rounded-lg p-2 text-sm"></textarea>
          </div>
          <button disabled={loading} type="submit" className="w-full bg-emerald-600 text-white py-2 rounded-lg text-sm font-medium">
            {loading ? "পাঠানো হচ্ছে..." : "আবেদন পাঠান"}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {leaves.length === 0 ? (
          <p className="text-center text-gray-500 text-sm mt-10">কোনো ছুটির আবেদন নেই।</p>
        ) : (
          leaves.map((leave) => (
            <div key={leave.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-gray-800">{leave.students?.name}</h4>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  leave.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                  leave.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                }`}>
                  {leave.status === 'approved' ? 'অনুমোদিত' : leave.status === 'rejected' ? 'বাতিল' : 'অপেক্ষমাণ'}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">{leave.from_date} থেকে {leave.to_date}</p>
              <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">{leave.reason}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}