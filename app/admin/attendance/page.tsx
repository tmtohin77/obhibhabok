"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

type Student = {
  id: string;
  name: string;
  class: string;
  roll_no: string;
};

export default function AttendancePage() {
  const supabase = createClient();
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendanceData, setAttendanceData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // অনন্য শ্রেণির তালিকা তৈরি করা
  const classes = Array.from(new Set(students.map((s) => s.class)));

  // শিক্ষার্থীদের লিস্ট আনা
  useEffect(() => {
    const fetchStudents = async () => {
      const { data } = await supabase.from("students").select("*").eq("active", true);
      if (data) setStudents(data);
    };
    fetchStudents();
  }, [supabase]);

  // শ্রেণি সিলেক্ট করলে আগের হাজিরা লোড করা (ঐচ্ছিক)
  const handleClassChange = async (cls: string) => {
    setSelectedClass(cls);
    setMessage("");
    
    // ডিফল্টভাবে সবাইকে 'present' সেট করা
    const filtered = students.filter((s) => s.class === cls);
    const initialData: Record<string, string> = {};
    filtered.forEach((s) => {
      initialData[s.id] = "present";
    });
    setAttendanceData(initialData);
  };

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendanceData((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage("");

    const recordsToInsert = Object.keys(attendanceData).map((studentId) => ({
      student_id: studentId,
      date: date,
      status: attendanceData[studentId],
    }));

    // আগের রেকর্ড থাকলে আপডেট হবে, না থাকলে নতুন হবে (Upsert)
    const { error } = await supabase
      .from("attendance")
      .upsert(recordsToInsert, { onConflict: "student_id, date" });

    if (error) {
      setMessage("সমস্যা হয়েছে: " + error.message);
    } else {
      setMessage("সফলভাবে হাজিরা সেভ হয়েছে!");
    }
    setLoading(false);
  };

  const filteredStudents = students.filter((s) => s.class === selectedClass);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">উপস্থিতি (হাজিরা)</h1>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-wrap gap-4 items-end">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">শ্রেণি নির্বাচন করুন</label>
          <select
            value={selectedClass}
            onChange={(e) => handleClassChange(e.target.value)}
            className="border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none min-w-[200px]"
          >
            <option value="">-- সিলেক্ট করুন --</option>
            {classes.map((cls) => (
              <option key={cls} value={cls}>{cls}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">তারিখ</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
      </div>

      {selectedClass && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-sm">
                <th className="p-4 font-medium">রোল</th>
                <th className="p-4 font-medium">নাম</th>
                <th className="p-4 font-medium text-center">উপস্থিতি</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="p-4">{student.roll_no || "-"}</td>
                  <td className="p-4">{student.name}</td>
                  <td className="p-4">
                    <div className="flex justify-center gap-2">
                      {["present", "absent", "late"].map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(student.id, status)}
                          className={`px-3 py-1 rounded text-sm font-medium border transition-colors ${
                            attendanceData[student.id] === status
                              ? status === "present"
                                ? "bg-emerald-100 border-emerald-500 text-emerald-700"
                                : status === "absent"
                                ? "bg-red-100 border-red-500 text-red-700"
                                : "bg-orange-100 border-orange-500 text-orange-700"
                              : "bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100"
                          }`}
                        >
                          {status === "present" ? "উপস্থিত" : status === "absent" ? "অনুপস্থিত" : "দেরি"}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="p-4 border-t border-gray-100 flex justify-end items-center gap-4">
            {message && <span className="text-sm font-medium text-emerald-600">{message}</span>}
            <button
              onClick={handleSave}
              disabled={loading || filteredStudents.length === 0}
              className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              {loading ? "সেভ হচ্ছে..." : "হাজিরা সেভ করুন"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}