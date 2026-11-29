"use client";

import { useEffect, useState } from "react";
import { apiFetch, type UserResponse } from "@/lib/api/api-client";
import type { UserRole } from "@/lib/types/users";

export type AuthStatus = {
  /** True until the session check (including JWT refresh) has settled. */
  checking: boolean;
  isAuthenticated: boolean;
  role: UserRole | null;
  name: string | null;
};

/**
 * Single lightweight auth state for public-site navigation.
 *
 * Always asks the API for `/api/auth/me` — `apiFetch` refreshes the JWT from
 * Better Auth's session cookie when needed — so a logged-in user is never
 * misidentified as signed out just because the cached token is missing/stale.
 */
export function useAuthStatus(): AuthStatus {
  const [checking, setChecking] = useState(true);
  const [role, setRole] = useState<UserRole | null>(null);
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    apiFetch<UserResponse>("/api/auth/me")
      .then((data) => {
        if (!active) return;
        setRole(data.user.role);
        setName(data.user.name ?? null);
      })
      .catch(() => {
        if (!active) return;
        setRole(null);
        setName(null);
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { checking, isAuthenticated: Boolean(role), role, name };
}
