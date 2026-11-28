export type UserRole = "manager" | "supervisor" | "student";
export type UserStatus = "active" | "suspended";

export interface IUser {
  _id: string;
  name: string;
  email: string; // unique, normalized trim().toLowerCase()
  role: UserRole;
  status: UserStatus; // default: "active"
  phone: string | null;
  createdBy: string | null; // creator's name (e.g., logged-in manager/supervisor name)
  score?: number; // ONLY present when role === "student" (initialized from INITIAL_REVIEW_SCORE)
  roomNumber?: string | null; // Student-only; null until office roles assign it via StudentEditModal
  flatNumber?: string | null; // Student-only; null until office roles assign it via StudentEditModal
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type tUserRole = UserRole;
export type tUserStatus = UserStatus;
