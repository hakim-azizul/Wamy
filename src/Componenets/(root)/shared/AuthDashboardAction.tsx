"use client";

import { Link } from "@heroui/react";
import type { AuthStatus } from "@/lib/useAuthStatus";

type Variant = "pill" | "menu" | "cta";

const SIGN_IN_HREF = "/signin";
const DASHBOARD_HREF = "/dashboard";

function Welcome({ name, className }: { name: string | null; className?: string }) {
  return (
    <span className={className}>
      مرحبًا، <span className="font-extrabold text-[#1E4831]">{name ?? "عضو السكن"}</span>
    </span>
  );
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
      />
    </svg>
  );
}

/**
 * Public-site auth action, driven by a single shared `AuthStatus` so desktop
 * and mobile navigation can never disagree. While the session is being checked
 * it renders a neutral placeholder — no Sign In flash for logged-in users.
 *
 * signed out → تسجيل الدخول ; signed in → welcome + لوحة التحكم
 */
export default function AuthDashboardAction({
  auth,
  variant = "pill",
  onNavigate,
}: {
  auth: AuthStatus;
  variant?: Variant;
  onNavigate?: () => void;
}) {
  const { checking, isAuthenticated, name } = auth;

  if (checking) {
    const placeholder =
      variant === "menu"
        ? "block h-6 w-28 rounded-lg bg-[#E2D6B8]/50"
        : variant === "cta"
          ? "block h-10 w-28 rounded-xl bg-[#E2D6B8]/50"
          : "block h-10 w-28 rounded-full bg-[#E2D6B8]/50";
    return <span aria-hidden="true" className={placeholder} />;
  }

  if (variant === "menu") {
    return isAuthenticated ? (
      <div className="space-y-1">
        <Welcome name={name} className="block text-xs font-semibold text-[#657F71]" />
        <Link
          href={DASHBOARD_HREF}
          onPress={onNavigate}
          className="nav-link-underline py-1.5 text-base font-semibold text-[#1E4831] transition-colors hover:text-[#DE2F2C]"
        >
          لوحة التحكم
        </Link>
      </div>
    ) : (
      <Link
        href={SIGN_IN_HREF}
        onPress={onNavigate}
        className="nav-link-underline py-1.5 text-base font-semibold text-[#1E4831] transition-colors hover:text-[#DE2F2C]"
      >
        تسجيل الدخول
      </Link>
    );
  }

  if (variant === "cta") {
    return isAuthenticated ? (
      <div className="flex flex-wrap items-center gap-3">
        <Welcome name={name} className="text-xs font-semibold text-[#3E5E4D]" />
        <Link
          href={DASHBOARD_HREF}
          className="inline-flex items-center justify-center rounded-xl bg-[#DE2F2C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#BD221F] active:bg-[#931815]"
        >
          لوحة التحكم
        </Link>
      </div>
    ) : (
      <Link
        href={SIGN_IN_HREF}
        className="inline-flex items-center justify-center rounded-xl bg-[#DE2F2C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#BD221F] active:bg-[#931815]"
      >
        تسجيل الدخول
      </Link>
    );
  }

  return isAuthenticated ? (
    <div className="flex items-center gap-2 md:gap-3">
      <Welcome
        name={name}
        className="hidden max-w-[10rem] truncate text-xs font-semibold text-[#3E5E4D] md:inline"
      />
      <Link
        href={DASHBOARD_HREF}
        className="group flex flex-row items-center gap-2 rounded-full border border-[#1E4831]/40 bg-[#F9F5EC]/70 px-5 py-2.5 text-sm font-semibold text-[#1E4831] transition-all duration-300 hover:border-[#1E4831] hover:bg-[#1E4831] hover:text-[#F9F5EC] active:bg-[#132F20]"
      >
        <UserIcon className="h-4 w-4 transition-colors duration-300" />
        لوحة التحكم
      </Link>
    </div>
  ) : (
    <Link
      href={SIGN_IN_HREF}
      className="group flex flex-row items-center gap-2 rounded-full border border-[#1E4831]/40 bg-[#F9F5EC]/70 px-5 py-2.5 text-sm font-semibold text-[#1E4831] transition-all duration-300 hover:border-[#1E4831] hover:bg-[#1E4831] hover:text-[#F9F5EC] active:bg-[#132F20]"
    >
      <UserIcon className="h-4 w-4 text-[#1E4831] transition-colors duration-300 group-hover:text-[#F9F5EC]" />
      تسجيل الدخول
    </Link>
  );
}
