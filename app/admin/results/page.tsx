"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AdminResultsPage() {
  const supabase = createClient();
  const [students, setStudents] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const { data: s } = await supabase.from("students").select("id, name, class");
      if (s) setStudents(s);
      
      const { data: r } = await supabase.from("exam_results").select("*, students(name, class)").order("created_at", { ascending: false });
      if (r) setResults(r);
    };
    fetchData();
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    const { error } = await supabase.from("exam_results").insert({
      student_id: formData.get("student_id"),
      exam_name: formData.get("exam_name"),
      subject: formData.get("subject"),
      marks: Number(formData.get("marks")),
      total: Number(formData.get("total")),
      grade: formData.get("grade"),
    });

    if (error) {
      alert("সমস্যা: " + error.message);
    } else {
      alert("রেজাল্ট সফলভাবে যোগ হয়েছে!");
      window.location.reload();
    }
    setLoading(false);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">পরীক্ষার রেজাল্ট</h1>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">শিক্ষার্থী</label>
          <select name="student_id" required className="w-full border border-gray-300 rounded-lg p-2.5">
            <option value="">-- সিলেক্ট করুন --</option>
            {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.class})</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">পরীক্ষার নাম</label>
          <input name="exam_name" required placeholder="যেমন: প্রথম সাময়িক" className="w-full border border-gray-300 rounded-lg p-2.5" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">বিষয়</label>
          <input name="subject" required placeholder="যেমন: গণিত" className="w-full border border-gray-300 rounded-lg p-2.5" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">প্রাপ্ত নম্বর</label>
          <input name="marks" type="number" required className="w-full border border-gray-300 rounded-lg p-2.5" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">মোট নম্বর</label>
          <input name="total" type="number" required className="w-full border border-gray-300 rounded-lg p-2.5" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">গ্রেড</label>
          <input name="grade" placeholder="যেমন: A+" className="w-full border border-gray-300 rounded-lg p-2.5" />
        </div>
        <div className="col-span-2 mt-2">
          <button disabled={loading} type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-lg font-medium">
            {loading ? "সেভ হচ্ছে..." : "রেজাল্ট যোগ করুন"}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b text-gray-600 text-sm">
              <th className="p-4 font-medium">শিক্ষার্থী</th>
              <th className="p-4 font-medium">পরীক্ষা</th>
              <th className="p-4 font-medium">বিষয়</th>
              <th className="p-4 font-medium">নম্বর</th>
              <th className="p-4 font-medium">গ্রেড</th>
            </tr>
          </thead>
          <tbody>
            {results.map(r => (
              <tr key={r.id} className="border-b hover:bg-gray-50">
                <td className="p-4">{r.students?.name} ({r.students?.class})</td>
                <td className="p-4">{r.exam_name}</td>
                <td className="p-4">{r.subject}</td>
                <td className="p-4">{r.marks} / {r.total}</td>
                <td className="p-4 font-bold text-emerald-600">{r.grade || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}