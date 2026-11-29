import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = "info", duration = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const toast = {
    success: (msg, duration) => addToast(msg, "success", duration),
    error: (msg, duration) => addToast(msg, "error", duration),
    info: (msg, duration) => addToast(msg, "info", duration),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[100] flex max-w-sm flex-col gap-2.5 pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((item) => {
            const styles = {
              success:
                "border-emerald-400/30 bg-[#131D20]/90 text-emerald-100 shadow-[0_0_24px_rgba(16,185,129,0.2)]",
              error:
                "border-pink/40 bg-[#221320]/90 text-pink-100 shadow-[0_0_24px_rgba(236,72,153,0.2)]",
              info:
                "border-cyan/30 bg-[#121926]/90 text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.2)]",
            };

            const Icon =
              item.type === "success"
                ? CheckCircle2
                : item.type === "error"
                ? AlertCircle
                : Info;

            const iconColor =
              item.type === "success"
                ? "text-emerald-400"
                : item.type === "error"
                ? "text-pink"
                : "text-cyan";

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 backdrop-blur-xl ${styles[item.type]}`}
              >
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
                <p className="text-sm font-medium leading-snug flex-1">{item.message}</p>
                <button
                  type="button"
                  onClick={() => removeToast(item.id)}
                  className="text-ink-secondary hover:text-white transition-colors"
                  aria-label="Close notification"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
