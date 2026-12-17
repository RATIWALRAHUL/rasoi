"use client";

import { useEffect, useRef } from "react";

/**
 * Coordinates native `<dialog>` top-layer lifecycle (`showModal()` / `close()`)
 * and provides a drag-safe light-dismiss fallback where `closedby` is unsupported.
 */
export function useModalDialog(open: boolean) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [open]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dlg.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handleDown = (e: PointerEvent) => {
      pressedOutsideRef.current = isOutside(e);
    };
    const handleUp = (e: PointerEvent) => {
      if (pressedOutsideRef.current && isOutside(e)) {
        dlg.close();
      }
      pressedOutsideRef.current = false;
    };

    dlg.addEventListener("pointerdown", handleDown);
    dlg.addEventListener("pointerup", handleUp);
    return () => {
      dlg.removeEventListener("pointerdown", handleDown);
      dlg.removeEventListener("pointerup", handleUp);
    };
  }, []);

  return dialogRef;
}

export const closedByAnyProps = { closedby: "any" } as Record<string, string>;
