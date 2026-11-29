"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch, type UsersResponse } from "@/lib/api/api-client";
import type { IUser } from "@/lib/types/users";
import StudentDirectory from "../shared/StudentDirectory";

export default function ManagerStudentsView() {
  const [students, setStudents] = useState<IUser[]>([]);

  useEffect(() => {
    apiFetch<UsersResponse>("/api/users")
      .then((data) => setStudents(data.users.filter((user) => user.role === "student")))
      .catch((err) => toast.error(err instanceof Error ? err.message : "تعذر تحميل الطلاب."));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#1E4831] sm:text-3xl">دليل الطلاب</h1>
        <p className="mt-1 text-sm text-[#3E5E4D]">
          عرض جميع الطلاب وتفقد ملفاتهم المكوّنة من خمسة أقسام.
        </p>
      </div>

      <StudentDirectory
        students={students}
        onDeleted={(id: string) => {
          setStudents((current) => current.filter((student) => student._id !== id));
          toast.success("تم حذف الطالب وجميع سجلاته بنجاح.");
        }}
      />
    </div>
  );
}
