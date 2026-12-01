"use client";

import Image from "next/image";

export default function WelcomeMessage() {
  return (
    <section id="about" dir="rtl" className="bg-[#FAF7F2] py-10 lg:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Content: first when stacked on mobile, LEFT (end in RTL) on large screens */}
          <div className="order-1 flex flex-col items-start lg:order-2 lg:col-span-6">
            <span className="about-reveal inline-block rounded-full bg-[#DCE6E0] px-3.5 py-1 text-xs font-bold tracking-wide text-[#1E4831] sm:text-sm">
              عن السكن
            </span>

            <h2 className="about-reveal about-reveal-1 mt-3 text-3xl font-extrabold leading-[1.3] text-[#1E4831] sm:text-4xl lg:text-[38px]">
              مجتمع قائم على الثقة والإيمان{" "}
              <span className="text-[#132F20]">والانتماء.</span>
            </h2>

            <div className="about-reveal about-reveal-2 mt-6 w-full space-y-5">
              <div className="space-y-1.5">
                <h3 className="flex items-center gap-2 text-base font-extrabold text-[#1E4831] sm:text-lg">
                  <span aria-hidden="true" className="h-4 w-1 rounded-full bg-[#1E4831]" />
                  رسالتنا
                </h3>
                <p className="text-sm leading-[1.9] text-[#3E5E4D] sm:text-[15px]">
                  {'تتمثل رسالة سكن الندوة الجامعي بمصر في " تقديم خدمات متكاملة لطلاب الوافدين تضمن لهم الراحة والدعم النفسي والاجتماعي في بيئة تعزز القيم التربوية والتعايش الايجابي ".'}
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="flex items-center gap-2 text-base font-extrabold text-[#1E4831] sm:text-lg">
                  <span aria-hidden="true" className="h-4 w-1 rounded-full bg-[#1E4831]" />
                  رؤيتنا
                </h3>
                <p className="text-sm leading-[1.9] text-[#3E5E4D] sm:text-[15px]">
                  {'تتمثل رؤية سكن الندوة بمصر في " أن يكون سكن الندوة الجامعي نموذجاً يُحتذى به في مساعدة الطلاب الوافدين على التميز العلمي والتفوق الدراسي علي المستوي الدولي".'}
                </p>
              </div>
            </div>

            <div className="about-reveal about-reveal-3 mt-6 flex w-full flex-col items-start gap-1 border-t border-[#D5C9AE] pt-4">
              <span
                style={{ fontFamily: "var(--font-cairo), sans-serif" }}
                className="text-base font-extrabold text-[#1E4831] sm:text-lg"
              >
                د. إسلام عيسى
              </span>
              <span className="rounded-full bg-[#DCE6E0] px-2.5 py-1 text-xs font-semibold text-[#3E5E4D]">
                المنسق التعليمي للمنح في مصر
              </span>
            </div>
          </div>

          {/* One clean framed image: RIGHT (start in RTL) on large screens */}
          <div className="about-reveal about-reveal-2 order-2 lg:order-1 lg:col-span-6">
            <div className="group relative h-72 w-full overflow-hidden rounded-3xl border border-[#D5C9AE] bg-[#FAF7F2] shadow-md sm:h-96 lg:h-105">
              <Image
                src="/islam.jpg"
                alt="المبنى الرئيسي لسكن وامي الطلابي"
                fill
                unoptimized
                className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#132F20]/70 via-[#132F20]/10 to-transparent" />
              <div className="absolute bottom-4 right-4 z-10 rounded-xl border border-white/15 bg-[#132F20]/85 px-3.5 py-1.5 text-xs font-semibold text-[#FAF7F2] backdrop-blur-sm">
                أبطال الندوة العالمية بمصر
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
