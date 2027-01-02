import React from "react";
import { X, CheckCircle2, AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { AppProvider, useApp } from "./context/AppContext";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { AppRouter } from "./routes";

const ToastHost: React.FC = () => {
  const { notification, clearNotification } = useApp();

  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.18 }}
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 max-w-sm w-[calc(100vw-2rem)]"
        >
          <div
            className={`px-4 py-3 rounded-xl shadow-lg border flex items-center gap-3 text-xs font-medium ${
              notification.type === "error"
                ? "bg-rose-950 text-rose-100 border-rose-700/60"
                : notification.type === "success"
                ? "bg-stone-900 text-stone-50 border-amber-600/40"
                : "bg-stone-900 text-stone-100 border-stone-700"
            }`}
          >
            {notification.type === "error" ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span className="flex-1 leading-snug">{notification.message}</span>
            <button
              onClick={clearNotification}
              aria-label="Tutup notifikasi"
              className="text-stone-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <ToastHost />
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
