import type { Metadata } from "next";
import StudentScoreDetailView from "@/Componenets/(dashboard)/shared/StudentScoreDetailView";

export const metadata: Metadata = { title: "نقاط الطالب | السكن الجامعي" };

export default function StudentScoreDetailPage() {
  return <StudentScoreDetailView />;
}
