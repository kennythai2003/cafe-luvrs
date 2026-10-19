import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

// Headless toasts: the provider owns the queue, each concept renders <its own> toaster from
// useToasts().toasts, so feedback looks native to every design.

export interface Toast {
  id: number;
  message: string;
  tone: "info" | "success" | "error";
  action?: { label: string; onClick: () => void };
}

interface ToastApi {
  toasts: Toast[];
  toast: (message: string, opts?: { tone?: Toast["tone"]; action?: Toast["action"]; ms?: number }) => void;
  dismiss: (id: number) => void;
}

const Ctx = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(1);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback<ToastApi["toast"]>(
    (message, opts = {}) => {
      const id = next.current++;
      setToasts((t) => [...t.slice(-2), { id, message, tone: opts.tone ?? "success", action: opts.action }]);
      setTimeout(() => dismiss(id), opts.ms ?? 3200);
    },
    [dismiss],
  );
  const value = useMemo(() => ({ toasts, toast, dismiss }), [toasts, toast, dismiss]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useToasts(): ToastApi {
  const v = useContext(Ctx);
  if (!v) throw new Error("useToasts must be used inside <ToastProvider>");
  return v;
}
