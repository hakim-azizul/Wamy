"use client";

import {
  GRADE_OPTIONS,
  UNIVERSITY_OPTIONS,
  type FieldMeta,
  type SelectOption,
} from "@/lib/studentDetailsMeta";

const INPUT_CLASS =
  "w-full rounded-xl border border-[#D5C9AE] bg-white px-4 py-2.5 text-sm text-[#1E4831] outline-none transition-colors placeholder:text-[#657F71] focus:border-[#1E4831] focus:ring-2 focus:ring-[#1E4831]/15";

export interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  ltr?: boolean;
  placeholder?: string;
  options?: SelectOption[];
  textarea?: boolean;
  name?: string;
}

export function TextField({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  ltr = false,
  placeholder,
  options,
  textarea = false,
  name,
}: TextFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-semibold text-[#1E4831]">
        {label}
        {required && <span className="mr-1 text-[#DE2F2C]">*</span>}
      </label>

      {options ? (
        <select
          id={name}
          required={required}
          dir={ltr ? "ltr" : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={INPUT_CLASS}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : textarea ? (
        <textarea
          id={name}
          required={required}
          dir={ltr ? "ltr" : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          rows={3}
          className={INPUT_CLASS}
        />
      ) : (
        <input
          id={name}
          type={type}
          required={required}
          dir={ltr ? "ltr" : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          step={type === "number" ? "any" : undefined}
          className={INPUT_CLASS}
        />
      )}
    </div>
  );
}

export function MetaField({
  meta,
  value,
  onChange,
}: {
  meta: FieldMeta;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <TextField
      name={meta.name}
      label={meta.label}
      type={
        meta.type === "tags" || meta.type === "grade" || meta.type === "university"
          ? "text"
          : meta.type
      }
      required={meta.required}
      ltr={meta.ltr}
      placeholder={meta.placeholder}
      options={meta.options}
      textarea={meta.type === "textarea"}
      value={value}
      onChange={onChange}
    />
  );
}

/** Egyptian grade selector with a free-text box revealed for «أخرى». */
export function GradeField({
  value,
  onChange,
  required = false,
}: {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  const fixed = GRADE_OPTIONS.slice(0, 3).some((option) => option.value === value);
  const isOther = !fixed && Boolean(value);
  const selectValue = isOther || value === "أخرى" ? "أخرى" : value;

  return (
    <div className="space-y-2">
      <select
        required={required}
        value={selectValue}
        onChange={(event) => onChange(event.target.value)}
        className={INPUT_CLASS}
      >
        <option value="">اختر التقدير</option>
        {GRADE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {selectValue === "أخرى" && (
        <input
          required={required}
          value={isOther ? value : ""}
          onChange={(event) => onChange(event.target.value || "أخرى")}
          placeholder="مثال: مستجد (السنة الأولى) أو تقدير خاص"
          className={INPUT_CLASS}
        />
      )}
    </div>
  );
}

/** University dropdown with a free-text box revealed for «أخرى». */
export function UniversityField({
  value,
  onChange,
  required = false,
}: {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  const fixed = UNIVERSITY_OPTIONS.slice(0, 4).some((option) => option.value === value);
  const isOther = !fixed && Boolean(value);
  const selectValue = isOther || value === "أخرى" ? "أخرى" : value;

  return (
    <div className="space-y-2">
      <select
        required={required}
        value={selectValue}
        onChange={(event) => onChange(event.target.value)}
        className={INPUT_CLASS}
      >
        <option value="">اختر الجامعة</option>
        {UNIVERSITY_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {selectValue === "أخرى" && (
        <input
          required={required}
          value={isOther ? value : ""}
          onChange={(event) => onChange(event.target.value || "أخرى")}
          placeholder="اكتب اسم الجامعة"
          className={INPUT_CLASS}
        />
      )}
    </div>
  );
}

/** Read-only field whose value comes from the canonical Better Auth user record. */
export function ReadOnlyField({
  label,
  value,
  ltr = false,
  emptyLabel = "—",
  hint = "من بيانات الحساب — للقراءة فقط",
}: {
  label: string;
  value: string | null | undefined;
  ltr?: boolean;
  emptyLabel?: string;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold text-[#1E4831]">{label}</label>
      <div
        dir={ltr ? "ltr" : undefined}
        className="w-full cursor-default rounded-xl border border-dashed border-[#B9A988] bg-[#F4EFE2] px-4 py-2.5 text-sm font-bold text-[#3E5E4D]"
      >
        {value || emptyLabel}
      </div>
      <p className="text-[11px] text-[#657F71]">{hint}</p>
    </div>
  );
}

export function FormMessage({ text, tone }: { text: string; tone: "error" | "success" }) {
  return (
    <p
      role="alert"
      className={`rounded-xl border px-4 py-3 text-sm font-medium ${
        tone === "error"
          ? "border-[#DE2F2C]/25 bg-[#FDE8E7] text-[#931815]"
          : "border-[#1E4831]/20 bg-[#DCE6E0] text-[#1E4831]"
      }`}
    >
      {text}
    </p>
  );
}
