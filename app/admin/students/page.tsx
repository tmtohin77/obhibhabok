import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function StudentsPage() {
  const supabase = createClient();
  
  // ডেটাবেস থেকে শিক্ষার্থীদের লিস্ট আনা
  const { data: students } = await supabase
    .from("students")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">শিক্ষার্থী তালিকা</h1>
        <Link
          href="/admin/students/new"
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          + নতুন শিক্ষার্থী যোগ করুন
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-sm">
              <th className="p-4 font-medium">নাম</th>
              <th className="p-4 font-medium">শ্রেণি</th>
              <th className="p-4 font-medium">লগইন কোড</th>
              <th className="p-4 font-medium">অভিভাবকের ফোন</th>
            </tr>
          </thead>
          <tbody>
            {students && students.length > 0 ? (
              students.map((student) => (
                <tr key={student.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="p-4">{student.name || "নামহীন"}</td>
                  <td className="p-4">{student.class || "নেই"}</td>
                  <td className="p-4 font-mono text-emerald-700 bg-emerald-50 px-2 py-1 rounded inline-block mt-2">
                    {student.login_code}
                  </td>
                  <td className="p-4">{student.guardian_phone || "নেই"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="p-8 text-center text-gray-500">
                  কোনো শিক্ষার্থী পাওয়া যায়নি। নতুন যোগ করুন।
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}