import type { Metadata } from "next";
import { Cairo, Tajawal } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800"],
});

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "السكن الجامعي",
  description: "نظام إدارة السكن الجامعي",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${tajawal.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-tajawal bg-slate-50 text-slate-900">
        {children}
        <Toaster
          dir="rtl"
          position="top-center"
          richColors
          closeButton
          toastOptions={{
            duration: 3500,
            style: { fontFamily: "var(--font-tajawal), sans-serif" },
            classNames: {
              toast: "!rounded-xl !border-[#D5C9AE] !shadow-md !font-tajawal",
              title: "!font-extrabold !text-[#1E4831]",
              description: "!text-[#3E5E4D]",
              closeButton: "!border-[#D5C9AE] !bg-white !text-[#657F71]",
            },
          }}
        />
      </body>
    </html>
  );
}
