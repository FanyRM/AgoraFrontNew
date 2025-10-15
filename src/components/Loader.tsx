import { motion, AnimatePresence } from "framer-motion";
import { t } from "i18next";

interface LoaderProps {
  mostrarLoader: boolean;
}

export function Loader({ mostrarLoader }: LoaderProps) {
  return (
    <AnimatePresence>
      {mostrarLoader && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="bg-white dark:bg-[#18191a] rounded-3xl shadow-xl p-16 text-center max-w-lg w-full mx-auto border border-gray-100 dark:border-gray-700"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-gray-200 dark:border-gray-600 border-t-blue-600 dark:border-t-blue-400 mx-auto mb-8"></div>
            <p className="text-gray-600 dark:text-slate-300 text-lg">
              {t("common:Comunes.Cargando")}...
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
