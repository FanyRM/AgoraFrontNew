import { Card, Chip } from "@heroui/react";
import { useTheme } from "@heroui/use-theme";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export default function FormSuccessPage() {
  const [showConfetti, setShowConfetti] = useState(false);
  const [animationStep, setAnimationStep] = useState(0);
  const { theme } = useTheme();
  const { t } = useTranslation(["form", "common"]);
  const isDark = theme === "dark";

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(true), 300);

    const steps = [
      () => setAnimationStep(1),
      () => setAnimationStep(2),
      () => setAnimationStep(3),
    ];

    steps.forEach((step, index) => {
      setTimeout(step, (index + 1) * 500);
    });

    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-6 relative overflow-hidden ${isDark
          ? "bg-[#18191a]" // fondo dark personalizado
          : "bg-gradient-to-br from-green-50 via-blue-50 to-purple-50"
        }`}
    >
      {/* Decoración */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {showConfetti &&
          [...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 rounded-full animate-bounce"
              style={{
                backgroundColor: [
                  "#10b981",
                  "#3b82f6",
                  "#8b5cf6",
                  "#f59e0b",
                  "#ef4444",
                ][i % 5],
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            />
          ))}
      </div>

      {/* Contenido */}
      <Card
        className={`max-w-2xl w-full backdrop-blur-md shadow-2xl border-0 relative ${isDark ? "bg-[#18191a]/90 border-[#2a2b2d]" : "bg-white/80"
          }`}
      >
        <div className="p-12 text-center">
          {/* Icono de éxito */}
          <div
            className={`mx-auto mb-8 relative transform transition-all duration-1000 ${animationStep >= 1 ? "scale-100 rotate-0" : "scale-0 rotate-180"
              }`}
          >
            <div
              className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg relative ${isDark
                  ? "bg-gradient-to-br from-green-500 to-green-700"
                  : "bg-gradient-to-br from-green-400 to-green-600"
                }`}
            >
              <svg
                className="w-12 h-12 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                  className={`transition-all duration-700 delay-300 ${animationStep >= 2 ? "opacity-100" : "opacity-0"
                    }`}
                />
              </svg>
            </div>
          </div>

          {/* Título */}
          <div
            className={`mb-6 transform transition-all duration-800 delay-200 ${animationStep >= 1
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
              }`}
          >
            <h1
              className={`text-4xl font-bold bg-clip-text text-transparent mb-2 ${isDark
                  ? "bg-gradient-to-r from-green-400 to-blue-400"
                  : "bg-gradient-to-r from-green-600 to-blue-600"
                }`}
            >
              {t("FormSuccess.Title")}
            </h1>
            <p className={isDark ? "text-gray-300" : "text-gray-600"}>
              {t("FormSuccess.Subtitle")}
            </p>
          </div>

          {/* Mensaje */}
          <div
            className={`mb-8 transform transition-all duration-800 delay-400 ${animationStep >= 2
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
              }`}
          >
            <Card
              className={`border shadow-inner p-6 ${isDark
                  ? "bg-[#18191a]/70 border-green-800/40"
                  : "bg-gradient-to-r from-green-50 to-blue-50 border-green-200/50"
                }`}
            >
              <div className="flex items-center justify-center space-x-3 mb-4">
                <Chip color="success" variant="flat" className="font-semibold">
                  {t("FormSuccess.Confirmation.Chip")}
                </Chip>
              </div>
              <p className={isDark ? "text-gray-300" : "text-gray-700"}>
                {t("FormSuccess.Confirmation.Message")}
              </p>
            </Card>
          </div>

          {/* Footer */}
          <div
            className={`mt-8 transform transition-all duration-800 delay-900 ${animationStep >= 3
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
              }`}
          >
            <div
              className={`flex items-center justify-center space-x-2 text-sm ${isDark ? "text-gray-400" : "text-gray-500"
                }`}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{t("FormSuccess.Footer.Help")}</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
