"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { authClient, fetchAuthJwt } from "@/lib/auth-client";
import { setToken } from "@/lib/api/api-client";

export default function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    try {
      // Sign in through Better Auth (sets the session cookie on the client origin).
      const result = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (result.error) {
        toast.error(result.error.message || "بيانات الدخول غير صحيحة.");
        return;
      }

      // Exchange the session for a signed JWT that wamy-server verifies via JWKS.
      const token = await fetchAuthJwt();
      if (!token) {
        toast.error("تعذر الحصول على رمز الدخول. تأكد من تفعيل JWT في Better Auth ثم حاول مرة أخرى.");
        return;
      }
      setToken(token);
      toast.success("تم تسجيل الدخول بنجاح.");
      router.push("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "تعذر تسجيل الدخول. حاول مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} dir="rtl" className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="signin-email" className="block text-sm font-semibold text-[#1E4831]">
          البريد الإلكتروني
        </label>
        <input
          id="signin-email"
          type="email"
          autoComplete="email"
          required
          dir="ltr"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          className="w-full rounded-xl border border-[#D5C9AE] bg-white px-4 py-3 text-left text-sm text-[#1E4831] outline-none transition-colors placeholder:text-[#657F71] focus:border-[#1E4831] focus:ring-2 focus:ring-[#1E4831]/15"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="signin-password" className="block text-sm font-semibold text-[#1E4831]">
          كلمة المرور
        </label>
        <div className="relative">
          <input
            id="signin-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            dir="ltr"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-[#D5C9AE] bg-white py-3 pr-4 pl-12 text-left text-sm text-[#1E4831] outline-none transition-colors placeholder:text-[#657F71] focus:border-[#1E4831] focus:ring-2 focus:ring-[#1E4831]/15"
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            title={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#657F71] transition-colors hover:bg-[#DCE6E0] hover:text-[#1E4831] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4831]/25"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full cursor-pointer rounded-xl bg-[#DE2F2C] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#BD221F] active:bg-[#931815] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
      </button>

      <p className="text-center text-xs leading-relaxed text-[#657F71]">
        التسجيل متاح للمصرح لهم فقط عبر الإدارة. لا يوجد تسجيل عام.
      </p>
    </form>
  );
}
