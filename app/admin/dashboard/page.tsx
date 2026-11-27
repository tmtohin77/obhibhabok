import { createClient } from "@/lib/supabase/server";

export default async function AdminDashboard() {
  const supabase = createClient();

  // ১. মোট শিক্ষার্থী সংখ্যা
  const { count: totalStudents } = await supabase
    .from("students")
    .select("*", { count: "exact", head: true })
    .eq("active", true);

  // ২. আজকের উপস্থিতি (আজকের তারিখে যারা present)
  const today = new Date().toISOString().split("T")[0];
  const { count: todayAttendance } = await supabase
    .from("attendance")
    .select("*", { count: "exact", head: true })
    .eq("date", today)
    .eq("status", "present");

  // ৩. মোট বকেয়া (যেসব ফি এখনো paid=false)
  const { data: unpaidFees } = await supabase
    .from("fees")
    .select("amount")
    .eq("paid", false);
  
  const totalDue = unpaidFees?.reduce((sum, fee) => sum + Number(fee.amount), 0) || 0;

  // ৪. অপেক্ষমাণ ছুটি (pending leaves)
  const { count: pendingLeaves } = await supabase
    .from("leaves")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending");

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">ড্যাশবোর্ড</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium">মোট শিক্ষার্থী</h3>
          <p className="text-3xl font-bold text-emerald-600 mt-2">{totalStudents || 0}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium">আজকের উপস্থিতি</h3>
          <p className="text-3xl font-bold text-emerald-600 mt-2">{todayAttendance || 0}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium">মোট বকেয়া</h3>
          <p className="text-3xl font-bold text-red-600 mt-2">৳ {totalDue}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium">অপেক্ষমাণ ছুটি</h3>
          <p className="text-3xl font-bold text-orange-500 mt-2">{pendingLeaves || 0}</p>
        </div>
      </div>

      <div className="mt-10 bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
        <p className="text-gray-500">এখানে শীঘ্রই ডেটা এবং চার্ট যুক্ত করা হবে।</p>
      </div>
    </div>
  );
}