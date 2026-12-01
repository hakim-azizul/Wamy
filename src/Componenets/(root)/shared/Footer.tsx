"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin, Mail, Phone } from "lucide-react";

export default function Footer() {
  const quickLinks = [
    { label: "من نحن", href: "#about" },
    { label: "حياة الطالب", href: "#student-life" },
  ];

  return (
    <footer
      dir="rtl"
      className="bg-linear-to-b from-[#EBE2CA] to-[#E2D6B8] text-[#1E4831] border-t border-[#D5C9AE]"
    >
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-6 sm:px-6 md:pt-12 md:pb-8 lg:px-8 lg:pt-16 lg:pb-10">
        {/* মূল গ্রিড: মোবাইলে ২ কলাম (ব্র্যান্ড পূর্ণ প্রস্থ), lg-এ ১২ কলাম */}
        <div className="grid grid-cols-[0.85fr_1.45fr] gap-x-4 gap-y-5 pb-8 md:gap-x-6 md:gap-y-8 md:pb-10 lg:grid-cols-12 lg:gap-10 lg:pb-12">
          {/* ডান পাশ: লোগো ও সংক্ষিপ্ত পরিচিতি (মোবাইলে পূর্ণ প্রস্থ, lg-এ ৫ কলাম) */}
          <div className="col-span-2 space-y-2.5 md:space-y-4 lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2 md:gap-3">
              <Image
                src="/Logo.png"
                alt="WAMY Logo"
                width={150}
                height={46}
                className="h-7 w-auto max-w-24 object-contain md:h-9 md:max-w-32"
              />
              <span aria-hidden="true" className="h-7 w-px shrink-0 bg-[#B9A988] md:h-8" />
              <Image
                src="/Partner_Logo.png"
                alt="شريك السكن الجامعي"
                width={240}
                height={38}
                className="h-6 w-auto max-w-36 object-contain md:h-7 md:max-w-44"
              />
            </Link>

            <p className="max-w-md text-xs leading-relaxed text-[#3E5E4D] md:text-sm">
              بيئة سكنية وتعليمية آمنة للطلاب الدوليين في مصر، تجمع بين
              الاستقرار الأكاديمي، والرعاية اليومية، والروح الأخوية الممتدة.
            </p>
          </div>

          {/* মাঝের অংশ: روابط سريعة (lg-এ ৩ কলাম) */}
          <div className="min-w-0 space-y-2 md:space-y-4 lg:col-span-3">
            <h3 className="text-xs font-extrabold text-[#1E4831] md:text-base">
              روابط سريعة
            </h3>
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium text-[#3E5E4D] md:block md:space-y-2.5 md:text-sm">
              {quickLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="nav-link-underline transition-colors hover:text-[#132F20]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* বাম পাশ: تواصل معنا (lg-এ ৪ কলাম) */}
          <div className="min-w-0 space-y-2 md:space-y-4 lg:col-span-4">
            <h3 className="text-xs font-extrabold text-[#1E4831] md:text-base">
              تواصل معنا
            </h3>

            <ul className="space-y-2 text-[11px] leading-snug text-[#3E5E4D] md:space-y-3 md:text-sm md:leading-normal">
              <li className="flex items-start gap-2 md:gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#D5C9AE] bg-[#FAF7F2] text-[#1E4831] md:h-8 md:w-8 md:rounded-xl">
                  <MapPin className="h-3.5 w-3.5 md:h-4 md:w-4" />
                </span>
                <span className="wrap-break-word">مدينة نصر، القاهرة، جمهورية مصر العربية</span>
              </li>

              <li className="flex items-center gap-2 md:gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#D5C9AE] bg-[#FAF7F2] text-[#1E4831] md:h-8 md:w-8 md:rounded-xl">
                  <Mail className="h-3.5 w-3.5 md:h-4 md:w-4" />
                </span>
                <a
                  href="mailto:housing@wamy-egypt.org"
                  className="break-all hover:text-[#132F20] transition-colors"
                >
                  housing@wamy-egypt.org
                </a>
              </li>

              <li className="flex items-center gap-2 md:gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#D5C9AE] bg-[#FAF7F2] text-[#1E4831] md:h-8 md:w-8 md:rounded-xl">
                  <Phone className="h-3.5 w-3.5 md:h-4 md:w-4" />
                </span>
                <span dir="ltr" className="text-right">
                  +20 2 0000 0000
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* নিচের কপিরাইট বার */}
        <div className="flex flex-col items-center justify-center gap-1.5 border-t border-[#C9BC9E] pt-5 text-center text-[11px] text-[#3E5E4D] md:flex-row md:items-center md:justify-between md:gap-4 md:pt-6 md:text-xs">
          <p>
            © {new Date().getFullYear()} الندوة العالمية للشباب الإسلامي — السكن
            الجامعي. جميع الحقوق محفوظة.
          </p>
          <p className="text-[#657F71]">
            نظام إدارة السكن الطلابي — بوابة الأعضاء
          </p>
        </div>
      </div>
    </footer>
  );
}
