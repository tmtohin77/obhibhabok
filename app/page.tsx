import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function GuardianDashboard() {
  const supabase = createClient();
  
  // লগইন করা ইউজারের তথ্য আনা
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // এই অভিভাবকের সন্তানদের তথ্য আনা
  const { data: students } = await supabase
    .from("students")
    .select("*")
    .eq("guardian_user_id", user.id);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">স্বাগতম, অভিভাবক!</h2>
      
      {students && students.length > 0 ? (
        students.map((student) => (
          <div key={student.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 mb-4">
            <h3 className="text-xl font-bold text-emerald-700 mb-2">{student.name}</h3>
            <p className="text-gray-600 text-sm mb-1">শ্রেণি: {student.class} {student.roll_no ? `| রোল: ${student.roll_no}` : ""}</p>
            <p className="text-gray-600 text-sm">লগইন কোড: <span className="font-mono font-semibold">{student.login_code}</span></p>
          </div>
        ))
      ) : (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center text-gray-500">
          আপনার সাথে কোনো শিক্ষার্থী যুক্ত নেই।
        </div>
      )}
    </div>
  );
}