import { Button, Card, CardBody, CardHeader, Chip } from "@heroui/react";
import { useEffect, useState } from "react";

// Componente de ícono SVG personalizado
type IconName = "send" | "check" | "clock" | "trending" | "plus" | "eye" | "download" | "users" | "bell";

type IconProps = {
  name: IconName;
  className?: string;
};

const Icon = ({ name, className = "w-6 h-6" }: IconProps) => {
  const icons: Record<IconName, JSX.Element> = {
    send: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
      </svg>
    ),
    check: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    clock: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    trending: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    plus: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
    ),
    eye: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
        />
      </svg>
    ),
    download: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
    ),
    users: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
        />
      </svg>
    ),
    bell: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5z" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10.97 4.97a.235.235 0 0 0-.02.022L7.477 9.417 2.384 4.323a.75.75 0 0 0-1.06 1.061L6.97 10.94a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"
        />
      </svg>
    ),
  };

  return icons[name] || null;
};

// Componente de barra animada
type AnimatedBarProps = {
  height: number;
  delay?: number;
  color?: string;
  label: string;
};

const AnimatedBar = ({ height, delay = 0, color = "bg-blue-500", label }: AnimatedBarProps) => {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimate(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`w-8 ${color} rounded-t-lg transition-all duration-1000 ease-out shadow-lg hover:shadow-xl transform hover:scale-105`}
        style={{
          height: animate ? `${height}px` : "0px",
          background: color.includes("gradient") ? color : undefined,
        }}
      ></div>
      <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">{label}</span>
    </div>
  );
};

// Componente de barra semanal animada
type WeeklyBarProps = {
  height: number;
  delay?: number;
  label: string;
};

const WeeklyBar = ({ height, delay = 0, label }: WeeklyBarProps) => {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimate(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="w-6 bg-gradient-to-t from-cyan-600 to-cyan-400 rounded-t-lg transition-all duration-1000 ease-out shadow-lg hover:shadow-xl transform hover:scale-105"
        style={{
          height: animate ? `${height}px` : "0px",
        }}
      ></div>
      <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">{label}</span>
    </div>
  );
};

// Componente de círculo de progreso animado
const AnimatedCircle = ({ percentage }: { percentage: number }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setProgress(percentage), 500);
    return () => clearTimeout(timer);
  }, [percentage]);

  const circumference = 2 * Math.PI * 28;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-16 h-16">
      <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="none" className="text-gray-200 dark:text-gray-700" />
        <circle
          cx="32"
          cy="32"
          r="28"
          stroke="currentColor"
          strokeWidth="4"
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          className="text-blue-500 transition-all duration-2000 ease-out"
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-bold text-gray-900 dark:text-white">{progress}%</span>
      </div>
    </div>
  );
};

export function DashboardIndex() {
  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">Sensus</h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg">Dashboard de Encuestas</p>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
          <CardBody className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Encuestas Enviadas</p>
                <p className="text-3xl font-bold">0</p>
              </div>
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <Icon name="send" className="w-7 h-7 text-white" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
          <CardBody className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium">Encuestas Respondidas</p>
                <p className="text-3xl font-bold">0</p>
              </div>
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <Icon name="check" className="w-7 h-7 text-white" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-white dark:bg-gray-800 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
          <CardBody className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Encuestas Pendientes</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">0</p>
              </div>
              <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
                <Icon name="clock" className="w-7 h-7 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-white dark:bg-gray-800 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
          <CardBody className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Tasa respuesta</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">0%</p>
              </div>
              <AnimatedCircle percentage={89} />
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Gráficos y contenido principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Respuestas Mensuales */}
        <div className="lg:col-span-2">
          <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                  <Icon name="trending" className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Respuestas Mensuales</h3>
              </div>
            </CardHeader>
            <CardBody>
              <div className="h-64 flex items-end justify-between gap-4 px-4">
                <AnimatedBar height={80} delay={100} color="bg-gradient-to-t from-blue-700 to-blue-500" label="Ene" />
                <AnimatedBar height={120} delay={200} color="bg-gradient-to-t from-blue-700 to-blue-500" label="Feb" />
                <AnimatedBar height={160} delay={300} color="bg-gradient-to-t from-blue-700 to-blue-500" label="Mar" />
                <AnimatedBar height={180} delay={400} color="bg-gradient-to-t from-blue-700 to-blue-500" label="Abr" />
                <AnimatedBar height={200} delay={500} color="bg-gradient-to-t from-blue-700 to-blue-500" label="May" />
                <AnimatedBar height={140} delay={600} color="bg-gradient-to-t from-blue-700 to-blue-500" label="Jun" />
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Notificaciones */}
        <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300">
          <CardHeader className="flex justify-between items-center pb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <Icon name="bell" className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Notificaciones</h3>
            </div>
            <Chip size="sm" color="warning" variant="flat" className="animate-pulse">
              NEW
            </Chip>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-l-4 border-green-500 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors duration-200">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2 animate-pulse"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Encuesta completada</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">La encuesta "Satisfacción del cliente" ha alcanzado 100 respuestas</p>
                  <p className="text-xs text-gray-500 mt-2">Hace 5 min</p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border-l-4 border-orange-500 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors duration-200">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 animate-pulse"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Recordatorio</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">La encuesta "Feedback del producto" expira en 2 días</p>
                  <p className="text-xs text-gray-500 mt-2">Hace 1 hora</p>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Respuestas semanales y Acciones rápidas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Respuestas Semanales */}
        <div className="lg:col-span-2">
          <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg flex items-center justify-center">
                  <Icon name="trending" className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Respuestas Semanales</h3>
              </div>
            </CardHeader>
            <CardBody>
              <div className="h-64 flex items-end justify-between gap-3 px-4">
                <WeeklyBar height={60} delay={100} label="Lun" />
                <WeeklyBar height={90} delay={200} label="Mar" />
                <WeeklyBar height={120} delay={300} label="Mié" />
                <WeeklyBar height={150} delay={400} label="Jue" />
                <WeeklyBar height={180} delay={500} label="Vie" />
                <WeeklyBar height={100} delay={600} label="Sáb" />
                <WeeklyBar height={70} delay={700} label="Dom" />
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Acciones rápidas */}
        <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                <Icon name="plus" className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Acciones rápidas</h3>
            </div>
          </CardHeader>
          <CardBody className="space-y-3">
            <Button
              color="primary"
              size="lg"
              className="w-full justify-start h-12 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transition-all duration-300"
              startContent={<Icon name="plus" className="w-5 h-5" />}
            >
              Crear Nueva Encuesta
            </Button>

            <Button
              variant="flat"
              size="lg"
              className="w-full justify-start h-12 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300"
              startContent={<Icon name="eye" className="w-5 h-5" />}
            >
              Ver Respuestas Recientes
            </Button>

            <Button
              variant="flat"
              size="lg"
              className="w-full justify-start h-12 hover:bg-gray-100 dark:hover:bggr-ay-700 transition-all duration-300"
              startContent={<Icon name="download" className="w-5 h-5" />}
            >
              Exportar Datos
            </Button>

            <Button
              variant="flat"
              size="lg"
              className="w-full justify-start h-12 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300"
              startContent={<Icon name="users" className="w-5 h-5" />}
            >
              Gestionar Contactos
            </Button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
