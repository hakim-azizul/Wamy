"use client";

import { useState } from "react";
import { Link } from "@heroui/react";
import Image from "next/image";
import { useAuthStatus } from "@/lib/useAuthStatus";
import AuthDashboardAction from "./AuthDashboardAction";

export default function AppNavbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState("#about");
  // One shared auth state for the desktop pill and the mobile menu item.
  const auth = useAuthStatus();

  // Only anchors that actually exist on the home page.
  const navItems = [
    { label: "من نحن", href: "#about" },
    { label: "حياة الطالب", href: "#student-life" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-[#EBE2CA]/95 backdrop-blur-md border-b border-[#D5C9AE]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* ডান পাশের অংশ: মোবাইল মেনু বাটন + লোগো + partner লোগো */}
        <div className="flex items-center gap-3">
          {/* মোবাইল মেনু টগল বাটন */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            className="inline-flex items-center justify-center rounded-lg p-2 text-[#1E4831] hover:bg-[#DDD1B2]/70 md:hidden focus:outline-none transition-colors"
          >
            {isMenuOpen ? (
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>

          {/* ব্র্যান্ড মার্ক: /Logo.png | /Partner_Logo.png — exact filenames in public/.
              Compact on mobile so the menu button + divider fit without overflow. */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3">
            <Image
              src="/Logo.png"
              alt="WAMY Logo"
              width={200}
              height={82}
              unoptimized
              className="h-7 w-auto max-w-28 object-contain sm:h-10 sm:max-w-40"
            />
            <span aria-hidden="true" className="h-7 w-px shrink-0 bg-[#B9A988] sm:h-8" />
            <Image
              src="/Partner_Logo.png"
              alt="شريك السكن الجامعي"
              width={240}
              height={38}
              unoptimized
              className="h-5 w-auto max-w-32 object-contain sm:h-8 sm:max-w-48"
            />
          </Link>
        </div>

        {/* ডেস্কটপ নেভিগেশন লিংকসমূহ */}
        <ul className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => {
            const isActive = activeLink === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setActiveLink(item.href)}
                  className={`nav-link-underline text-[15px] font-medium text-[#1E4831] hover:text-[#132F20] transition-colors ${
                    isActive ? "active font-semibold text-[#132F20]" : ""
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop auth / dashboard action (hidden on small screens — shown in the menu). */}
        <div className="hidden md:block">
          <AuthDashboardAction auth={auth} variant="pill" />
        </div>
      </nav>

      {/* মোবাইল ডিভাইসের জন্য ড্রপডাউন মেনু */}
      {isMenuOpen && (
        <div className="border-t border-[#D5C9AE] bg-[#F9F5EC] px-6 py-4 md:hidden">
          <ul className="flex flex-col gap-3">
            {navItems.map((item) => {
              const isActive = activeLink === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onPress={() => {
                      setActiveLink(item.href);
                      setIsMenuOpen(false);
                    }}
                    className={`nav-link-underline py-1.5 text-base font-medium text-[#1E4831] hover:text-[#132F20] ${
                      isActive ? "active font-semibold text-[#132F20]" : ""
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <AuthDashboardAction
                auth={auth}
                variant="menu"
                onNavigate={() => setIsMenuOpen(false)}
              />
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}