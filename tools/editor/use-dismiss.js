import { useEffect } from "react";

export function useDismiss(open, setOpen, ref) {
  useEffect(() => {
    if (!open) return;
    function dismiss(e) {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !ref.current?.contains(e.target))
      )
        setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, [open, ref, setOpen]);
}
