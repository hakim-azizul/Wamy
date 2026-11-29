"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { promoteUserToManager } from "@/lib/api/api-client";
import type { IUser } from "@/lib/types/users";

/** Shared promotion flow: confirm modal state + PATCH call with toast feedback. */
export function useUserPromotion(onPromoted: (user: IUser) => void) {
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
      const { user } = await promoteUserToManager(target._id);
      onPromoted(user);
      setTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "تعذر ترقية المشرف.");
    } finally {
      setBusy(false);
    }
  }, [target, busy, onPromoted]);

  return { target, busy, open, cancel, confirm };
}
