export type StudentProfileSectionKey =
  | "personal"
  | "academic"
  | "skills"
  | "achievements";

export type GenderOption = "male" | "female";
export type ReligionOption = "muslim" | "christian" | "other";
export type MaritalStatusOption = "single" | "married" | "divorced" | "widowed";
export type ProgressSystemOption = "hours" | "term";

export type AcademicLevelOption =
  | "level_1"
  | "level_2"
  | "level_3"
  | "level_4"
  | "level_5";

export interface BaseStudentDetailCollection {
  _id?: string;
  userId: string; // Reference to Better Auth user._id (unique per student)
  isCompleted: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// الورقة 1: البيانات الشخصية (student_personal_info)
export interface StudentPersonalInfo extends BaseStudentDetailCollection {
  fullNameAr: string; // الاسم الكامل (عربي)
  fullNameEn: string; // مأخوذ من سجل المستخدم (للقراءة فقط)
  passport: string; // رقم الجواز / الهوية (normalized trim().toLowerCase()) — office roles only
  passportExpiryDate: Date | string; // office roles only
  iqamaExpiryDate: Date | string; // office roles only
  universityStudentId: string;
  birthDate: Date | string;
  gender: GenderOption;
  nationality: string;
  religion?: ReligionOption | null;
  maritalStatus: MaritalStatusOption;
  detailedAddress: string;
  phone: string;
  personalEmail: string;
  universityEmail?: string | null;
  emergencyContactName: string;
  emergencyPhone: string;
}

// الورقة 2: البيانات الأكاديمية (student_academic_info)
export interface StudentAcademicInfo extends BaseStudentDetailCollection {
  universityName: string; // اسم الجامعة (قبل الكلية)
  faculty: string;
  department: string;
  currentLevel: AcademicLevelOption;
  currentSemester: string;
  grade: string; // ممتاز / جيد جدا / جيد / نص حر عند «أخرى»
  progressSystem: ProgressSystemOption; // ساعة أو الترم
  completedCredits: number; // عدد الساعات أو الترم المكتملة
  remainingCredits: number; // المتبقي للتخرج
  enrollmentDate: Date | string;
  expectedGraduationDate: Date | string;
  academicAdvisor?: string | null;
  graduationProject?: string | null;
}

// الورقة 3: المهارات والمواهب (student_skills_talents)
export interface StudentSkillsAndTalents extends BaseStudentDetailCollection {
  languages: string[]; // كل لغة مع مستواها: English (B1)
  computerAndProgrammingSkills: string[]; // يشمل الذكاء الاصطناعي
  softSkills: string[];
  artisticTalents: string[];
  sportsTalents: string[];
  hobbiesAndInterests: string[];
  trainingCourses?: string[] | null;
  professionalCertificates?: string[] | null;
  practicalExperience?: string[] | null;
}

// الورقة 4: الإنجازات والأنشطة (student_achievements)
export interface StudentAchievementsAndActivities
  extends BaseStudentDetailCollection {
  academicAwards?: string[] | null;
  competitions?: string[] | null;
  studentActivities?: string[] | null;
  volunteering?: string[] | null;
  publicationsAndResearch?: string[] | null;
}

/** Read-only canonical fields sourced from Better Auth's `user` document. */
export interface StudentAccountFields {
  name: string;
  email: string;
  roomNumber: string | null;
  flatNumber: string | null;
}

export interface StudentFullDetailsBundle {
  userId: string;
  user?: StudentAccountFields | null;
  personal: StudentPersonalInfo | null;
  academic: StudentAcademicInfo | null;
  skills: StudentSkillsAndTalents | null;
  achievements: StudentAchievementsAndActivities | null;
  completionSummary?: {
    completedSections: number;
    totalSections: 4;
  };
}
