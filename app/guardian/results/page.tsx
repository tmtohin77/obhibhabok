import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function GuardianResultsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // অভিভাবকের সন্তানদের আইডি বের করা
  const { data: students } = await supabase
    .from("students")
    .select("id, name")
    .eq("guardian_user_id", user.id);
    
  const studentIds = students?.map((s) => s.id) || [];

  // শুধু সেই সন্তানদের রেজাল্ট আনা
  const { data: results } = await supabase
    .from("exam_results")
    .select("*, students(name)")
    .in("student_id", studentIds)
    .order("created_at", { ascending: false });

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">পরীক্ষার রেজাল্ট</h2>
      <div className="space-y-4">
        {results && results.length > 0 ? (
          results.map((r) => (
            <div key={r.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold text-gray-800">{r.students?.name}</h4>
                <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-sm font-bold">{r.grade || "N/A"}</span>
              </div>
              <p className="text-sm text-gray-600">পরীক্ষা: {r.exam_name} | বিষয়: {r.subject}</p>
              <p className="text-lg font-bold text-gray-800 mt-2">{r.marks} / {r.total}</p>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500 mt-10">কোনো রেজাল্ট এখনো প্রকাশ করা হয়নি।</p>
        )}
      </div>
    </div>
  );
}