"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Pencil, X } from "lucide-react";
import {
  apiFetch,
  type StudentDetailsBundleResponse,
} from "@/lib/api/api-client";
import { FormMessage, GradeField, ReadOnlyField, TextField } from "./FormFields";

type OfficeValues = {
  passport: string;
  passportExpiryDate: string;
  iqamaExpiryDate: string;
  roomNumber: string;
  flatNumber: string;
  phone: string;
  grade: string;
};

const dateInputValue = (value: unknown): string =>
  value ? String(value).slice(0, 10) : "";

/**
 * Office-only edit modal. Supervisors/managers may change ONLY office-owned
 * fields: passport / iqama / room / flat / phone / التقدير (grade). Student-owned
 * details stay in the read-only StudentDetailsViewer and are edited by students.
 */
export default function StudentEditModal({
  userId,
  bundle,
  onClose,
  onUpdated,
}: {
  userId: string;
  bundle: StudentDetailsBundleResponse;
  onClose: () => void;
  onUpdated: (bundle: StudentDetailsBundleResponse) => void;
}) {
  const personal = bundle.personal as
    | (Record<string, unknown> & { passport?: string; passportExpiryDate?: string; iqamaExpiryDate?: string })
    | null;

  const [values, setValues] = useState<OfficeValues>({
    passport: personal?.passport ?? "",
    passportExpiryDate: dateInputValue(personal?.passportExpiryDate),
    iqamaExpiryDate: dateInputValue(personal?.iqamaExpiryDate),
    roomNumber: bundle.user?.roomNumber ?? "",
    flatNumber: bundle.user?.flatNumber ?? "",
    phone: bundle.user?.phone ?? "",
    grade: bundle.academic?.grade ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const [personalUpdate, academicUpdate] = await Promise.all([
        apiFetch<StudentDetailsBundleResponse>(
          `/api/student-details/${userId}/details`,
          {
            method: "PATCH",
            body: JSON.stringify({
              section: "personal",
              fields: {
                passport: values.passport.trim(),
                passportExpiryDate: values.passportExpiryDate,
                iqamaExpiryDate: values.iqamaExpiryDate,
                roomNumber: values.roomNumber.trim(),
                flatNumber: values.flatNumber.trim(),
                phone: values.phone.trim(),
              },
            }),
          },
        ),
        apiFetch<StudentDetailsBundleResponse>(
          `/api/student-details/${userId}/details`,
          {
            method: "PATCH",
            body: JSON.stringify({
              section: "academic",
              fields: { grade: values.grade.trim() },
            }),
          },
        ),
      ]);
      onUpdated(academicUpdate ?? personalUpdate);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حفظ التعديلات.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#132F20]/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-details-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[#D5C9AE] bg-[#F9F5EC] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#D5C9AE] p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#1E4831]/20 bg-[#DCE6E0] text-[#1E4831]">
              <Pencil className="h-5 w-5" />
            </span>
            <div>
              <h2 id="edit-details-title" className="text-lg font-extrabold text-[#1E4831]">
                تعديل بيانات المكتب
              </h2>
              <p className="mt-1 text-xs text-[#657F71]">
                تُعدّل هنا فقط البيانات التي يديرها المشرف أو المدير. بقية البيانات يدخلها الطالب بنفسه.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="إغلاق"
            className="cursor-pointer rounded-lg p-1.5 text-[#657F71] transition-colors hover:bg-[#DCE6E0] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">
            {/* Minimal read-only identity context */}
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-dashed border-[#B9A988] bg-[#F4EFE2] p-4 sm:grid-cols-2">
              <ReadOnlyField label="الاسم" value={bundle.user?.name} />
              <ReadOnlyField label="البريد الإلكتروني" value={bundle.user?.email} ltr />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Expiry dates paired side-by-side on desktop/tablet. */}
              <TextField
                name="office-passport-expiry"
                label="تاريخ انتهاء الجواز"
                type="date"
                ltr
                required
                value={values.passportExpiryDate}
                onChange={(value) => setValues((current) => ({ ...current, passportExpiryDate: value }))}
              />
              <TextField
                name="office-iqama-expiry"
                label="تاريخ انتهاء الإقامة"
                type="date"
                ltr
                required
                value={values.iqamaExpiryDate}
                onChange={(value) => setValues((current) => ({ ...current, iqamaExpiryDate: value }))}
              />
              <TextField
                name="office-room"
                label="رقم الغرفة"
                ltr
                required
                value={values.roomNumber}
                onChange={(value) => setValues((current) => ({ ...current, roomNumber: value }))}
                placeholder="مثال: 204"
              />
              <TextField
                name="office-flat"
                label="رقم الشقة"
                ltr
                required
                value={values.flatNumber}
                onChange={(value) => setValues((current) => ({ ...current, flatNumber: value }))}
                placeholder="مثال: 3"
              />
              <div className="sm:col-span-2">
                <TextField
                  name="office-phone"
                  label="رقم الهاتف"
                  type="tel"
                  ltr
                  required
                  value={values.phone}
                  onChange={(value) => setValues((current) => ({ ...current, phone: value }))}
                  placeholder="+20 1xxxxxxxxx"
                />
              </div>
              <div className="sm:col-span-2">
                <TextField
                  name="office-passport"
                  label="رقم الجواز / الهوية"
                  ltr
                  required
                  value={values.passport}
                  onChange={(value) => setValues((current) => ({ ...current, passport: value }))}
                  placeholder="مثال: A05879464 — تُحفظ الحروف كما كُتبت"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-sm font-semibold text-[#1E4831]">التقدير</label>
                <GradeField
                  value={values.grade}
                  onChange={(value) => setValues((current) => ({ ...current, grade: value }))}
                />
                <p className="text-[11px] text-[#657F71]">
                  اختر تقديرًا جاهزًا أو «أخرى (اكتب التقدير)» لحالات السنة الأولى والتقديرات الخاصة.
                  يظهر للطالب للقراءة فقط.
                </p>
              </div>
            </div>

            {error && <FormMessage text={error} tone="error" />}
          </div>

          <div className="flex flex-wrap gap-3 border-t border-[#D5C9AE] bg-[#F9F5EC] p-6">
            <button
              type="submit"
              disabled={busy}
              className="cursor-pointer rounded-xl bg-[#1E4831] px-6 py-2.5 text-sm font-bold text-[#F9F5EC] transition-all hover:bg-[#132F20] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "جارٍ الحفظ..." : "حفظ بيانات المكتب"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="cursor-pointer rounded-xl border border-[#D5C9AE] bg-white px-6 py-2.5 text-sm font-bold text-[#1E4831] transition-colors hover:bg-[#DDD1B2]/60 disabled:cursor-not-allowed disabled:opacity-60"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
