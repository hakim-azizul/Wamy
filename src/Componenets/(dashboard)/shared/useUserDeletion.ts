"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { apiFetch, type UserResponse } from "@/lib/api/api-client";
import type { IUser } from "@/lib/types/users";

/** Shared delete flow: modal state + confirmed API call with toast feedback. */
export function useUserDeletion(onDeleted: (id: string) => void) {
  const [target, setTarget] = useState<IUser | null>(null);
  const [busy, setBusy] = useState(false);

  const open = useCallback((user: IUser) => {
    setTarget(user);
  }, []);

  const cancel = useCallback(() => {
    if (busy) return;
    setTarget(null);
  }, [busy]);

  const confirm = useCallback(async () => {
    if (!target || busy) return;
    setBusy(true);
    try {
      await apiFetch<UserResponse>(`/api/users/${target._id}`, { method: "DELETE" });
      onDeleted(target._id);
      setTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "تعذر حذف الحساب.");
    } finally {
      setBusy(false);
    }
  }, [target, busy, onDeleted]);

  return { target, busy, open, cancel, confirm };
}
