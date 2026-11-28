import { formatDate } from "@/lib/format";
import type { StudentProfileSectionKey } from "@/lib/types/studentDetails";

export type FieldType =
  | "text"
  | "date"
  | "number"
  | "email"
  | "tel"
  | "select"
  | "textarea"
  | "tags"
  | "grade";

export type UserSourceKey = "name" | "email" | "roomNumber" | "flatNumber";

export interface SelectOption {
  value: string;
  label: string;
}

export interface FieldMeta {
  name: string;
  label: string;
  type?: FieldType;
  options?: SelectOption[];
  required?: boolean;
  ltr?: boolean;
  placeholder?: string;
  /** Read-only value sourced from the canonical user record. */
  readOnly?: boolean;
  source?: UserSourceKey;
  /** Only office roles may edit (passport / iqama). */
  officeOnly?: boolean;
}

export interface SectionMeta {
  key: StudentProfileSectionKey;
  label: string;
  shortLabel: string;
  description: string;
  fields: FieldMeta[];
}

const genderOptions: SelectOption[] = [
  { value: "male", label: "ذكر" },
  { value: "female", label: "أنثى" },
];

const religionOptions: SelectOption[] = [
  { value: "", label: "غير محدد" },
  { value: "muslim", label: "مسلم" },
  { value: "christian", label: "مسيحي" },
  { value: "other", label: "أخرى" },
];

const maritalOptions: SelectOption[] = [
  { value: "single", label: "أعزب" },
  { value: "married", label: "متزوج" },
  { value: "divorced", label: "مطلق" },
  { value: "widowed", label: "أرمل" },
];

const levelOptions: SelectOption[] = [
  { value: "level_1", label: "السنة الأولى" },
  { value: "level_2", label: "السنة الثانية" },
  { value: "level_3", label: "السنة الثالثة" },
  { value: "level_4", label: "السنة الرابعة" },
  { value: "level_5", label: "السنة الخامسة" },
];

export const GRADE_OPTIONS: SelectOption[] = [
  { value: "ممتاز", label: "ممتاز" },
  { value: "جيد جدا", label: "جيد جدا" },
  { value: "جيد", label: "جيد" },
  { value: "أخرى", label: "أخرى (اكتب التقدير)" },
];

export const PROGRESS_SYSTEM_OPTIONS: SelectOption[] = [
  { value: "hours", label: "ساعة" },
  { value: "term", label: "الترم" },
];

export const STUDENT_DETAIL_SECTIONS: SectionMeta[] = [
  {
    key: "personal",
    label: "البيانات الشخصية",
    shortLabel: "شخصي",
    description: "الهوية والبيانات الشخصية وبيانات السكن والطوارئ.",
    fields: [
      { name: "fullNameAr", label: "الاسم الكامل (عربي)", required: true, placeholder: "مثال: أحمد محمد العلي" },
      { name: "fullNameEn", label: "الاسم الكامل (إنجليزي)", ltr: true, readOnly: true, source: "name", placeholder: "يُؤخذ من بيانات التسجيل" },
      { name: "email", label: "البريد الإلكتروني", ltr: true, readOnly: true, source: "email", placeholder: "من سجل المستخدم" },
      { name: "roomNumber", label: "رقم الغرفة", ltr: true, readOnly: true, source: "roomNumber", placeholder: "من سجل المستخدم" },
      { name: "flatNumber", label: "رقم الشقة", ltr: true, readOnly: true, source: "flatNumber", placeholder: "من سجل المستخدم" },
      { name: "passport", label: "رقم الجواز / الهوية", ltr: true, required: true, officeOnly: true, placeholder: "مثال: A12345678" },
      { name: "passportExpiryDate", label: "تاريخ انتهاء الجواز", type: "date", required: true, officeOnly: true },
      { name: "iqamaExpiryDate", label: "تاريخ انتهاء الإقامة", type: "date", required: true, officeOnly: true },
      { name: "universityStudentId", label: "رقم الطالب الجامعي", ltr: true, required: true, placeholder: "مثال: 20251234" },
      { name: "birthDate", label: "تاريخ الميلاد", type: "date", required: true },
      { name: "gender", label: "الجنس", type: "select", options: genderOptions, required: true },
      { name: "nationality", label: "الجنسية", required: true, placeholder: "مثال: مصرية" },
      { name: "religion", label: "الديانة", type: "select", options: religionOptions },
      { name: "maritalStatus", label: "الحالة الاجتماعية", type: "select", options: maritalOptions, required: true },
      { name: "detailedAddress", label: "العنوان التفصيلي في بلد الطالب", type: "textarea", required: true, placeholder: "الشارع، المدينة، المحافظة، الدولة" },
      { name: "phone", label: "رقم الهاتف", type: "tel", ltr: true, required: true, placeholder: "+20 1xxxxxxxxx" },
      { name: "personalEmail", label: "البريد الشخصي", type: "email", ltr: true, required: true, placeholder: "name@example.com" },
      { name: "universityEmail", label: "البريد الجامعي (اختياري)", type: "email", ltr: true, placeholder: "name@university.edu" },
      { name: "emergencyContactName", label: "اسم جهة الاتصال للطوارئ", required: true, placeholder: "الاسم الكامل" },
      { name: "emergencyPhone", label: "هاتف الطوارئ", type: "tel", ltr: true, required: true, placeholder: "+20 1xxxxxxxxx" },
    ],
  },
  {
    key: "academic",
    label: "البيانات الأكاديمية",
    shortLabel: "أكاديمي",
    description: "الجامعة والكلية والتخصص والمستوى والتقدير والتقدم الدراسي.",
    fields: [
      { name: "universityName", label: "اسم الجامعة", required: true, placeholder: "مثال: جامعة القاهرة" },
      { name: "faculty", label: "الكلية", required: true, placeholder: "مثال: كلية الطب" },
      { name: "department", label: "القسم / التخصص", required: true, placeholder: "مثال: أمراض القلب" },
      { name: "currentLevel", label: "المستوى الحالي", type: "select", options: levelOptions, required: true },
      { name: "currentSemester", label: "الفصل الدراسي الحالي", required: true, placeholder: "مثال: خريف 2026" },
      { name: "grade", label: "المعدل التراكمي (التقدير)", type: "grade", options: GRADE_OPTIONS, required: true, placeholder: "اختر التقدير" },
      { name: "progressSystem", label: "نظام حساب التقدم", type: "select", options: PROGRESS_SYSTEM_OPTIONS, required: true },
      { name: "completedCredits", label: "المكتمل (ساعات / ترم)", type: "number", required: true, placeholder: "مثال: 60" },
      { name: "remainingCredits", label: "المتبقي للتخرج (ساعات / ترم)", type: "number", required: true, placeholder: "مثال: 40" },
      { name: "enrollmentDate", label: "تاريخ الالتحاق", type: "date", required: true },
      { name: "expectedGraduationDate", label: "تاريخ التخرج المتوقع", type: "date", required: true },
      { name: "academicAdvisor", label: "المشرف الأكاديمي (اختياري)", placeholder: "اسم المشرف" },
      { name: "graduationProject", label: "مشروع التخرج (اختياري)", placeholder: "عنوان المشروع" },
    ],
  },
  {
    key: "skills",
    label: "المهارات والمواهب",
    shortLabel: "مهارات",
    description: "اللغات والمهارات والذكاء الاصطناعي والمواهب (افصل بين العناصر بفاصلة).",
    fields: [
      { name: "languages", label: "اللغات", type: "tags", ltr: true, required: true, placeholder: "العربية (C2), الإنجليزية (B1), الفرنسية (A2)" },
      { name: "computerAndProgrammingSkills", label: "مهارات الحاسوب والبرمجة والذكاء الاصطناعي", type: "tags", ltr: true, required: true, placeholder: "اذكر ما تعرفه بالتفصيل، أو اكتب «لا أعرف بعد» إن لم تكن لديك معرفة" },
      { name: "softSkills", label: "المهارات الشخصية", type: "tags", required: true, placeholder: "مثال: التواصل، العمل الجماعي، إدارة الوقت" },
      { name: "artisticTalents", label: "المواهب الفنية", type: "tags", required: true, placeholder: "مثال: الرسم، العزف، الخطابة — أو اكتب «لا توجد مواهب فنية»" },
      { name: "sportsTalents", label: "المواهب الرياضية", type: "tags", required: true, placeholder: "مثال: كرة القدم، الجري — أو اكتب بوضوح «لا أمارس رياضة ولا توجد لدي مهارة رياضية»" },
      { name: "hobbiesAndInterests", label: "الهوايات والاهتمامات", type: "tags", required: true, placeholder: "مثال: القراءة، التصوير، السفر" },
      { name: "trainingCourses", label: "الدورات التدريبية (اختياري)", type: "tags", placeholder: "اسم الدورة، الجهة، السنة" },
      { name: "professionalCertificates", label: "الشهادات المهنية (اختياري)", type: "tags", placeholder: "اسم الشهادة، الجهة المانحة" },
      { name: "practicalExperience", label: "الخبرات التطبيقية (اختياري)", type: "tags", placeholder: "مثال: تدريب في شركة ... لمدة شهر" },
    ],
  },
  {
    key: "achievements",
    label: "الإنجازات والأنشطة",
    shortLabel: "إنجازات",
    description: "الجوائز والمسابقات والأنشطة والعمل التطوعي والبحوث (افصل بفاصلة).",
    fields: [
      { name: "academicAwards", label: "الجوائز الأكاديمية", type: "tags", placeholder: "مثال: جائزة التفوق 2024 — أو اكتب «لا يوجد»" },
      { name: "competitions", label: "المسابقات", type: "tags", placeholder: "مثال: مسابقة البحث العلمي، المركز الثاني" },
      { name: "studentActivities", label: "الأنشطة الطلابية", type: "tags", placeholder: "مثال: عضو اتحاد الطلاب، منظم فعالية" },
      { name: "volunteering", label: "العمل التطوعي", type: "tags", placeholder: "مثال: تطوع في مستشفى ... 20 ساعة" },
      { name: "publicationsAndResearch", label: "المنشورات والأبحاث", type: "tags", placeholder: "مثال: بحث منشور في مجلة ..." },
    ],
  },
];

export function formatFieldValue(field: FieldMeta, value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (field.type === "select" || field.type === "grade") {
    return field.options?.find((option) => option.value === value)?.label ?? String(value);
  }
  if (field.type === "tags" && Array.isArray(value)) {
    return value.length ? value.join("، ") : "—";
  }
  if (field.type === "date") return formatDate(String(value));
  return String(value);
}
