import { useCallback } from "react";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe } from "../../../types";

// toggle the wishlist with a toast + undo
export function useSaveToggle() {
  const { toggleSave } = useStore();
  const { toast } = useToasts();
  return useCallback(
    (cafe: Cafe) => {
      const now = toggleSave(cafe.id);
      toast(now ? `saved ${cafe.name} to your wishlist` : `removed ${cafe.name} from your wishlist`, {
        action: { label: "undo", onClick: () => toggleSave(cafe.id) },
      });
    },
    [toggleSave, toast],
  );
}
