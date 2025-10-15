import { Avatar, Button, Card, CardBody, Divider, Link } from "@heroui/react";
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { LandingNavbar } from "./LandingNavbar";

// Componente para contador animado simplificado
function AnimatedCounter({ end, suffix = "" }: { end: number; suffix?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCount(prevCount => {
        const increment = Math.ceil(end / 100);
        const nextCount = prevCount + increment;
        return nextCount >= end ? end : nextCount;
      });
    }, 20);

    return () => clearInterval(timer);
  }, [end]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

export function LandingLayout() {

  const backgroundTerms = [
    "ENCUESTAS", "FEEDBACK", "OPINIONES", "DATOS", "INSIGHTS", "ANÁLISIS",
    "RESPUESTAS", "TENDENCIAS", "MÉTRICAS", "RESULTADOS", "PARTICIPANTES",
    "CUESTIONARIOS", "FORMULARIOS", "SONDEOS", "EVALUACIÓN", "SATISFACCIÓN",
    "INVESTIGACIÓN", "ESTADÍSTICAS", "DASHBOARD", "REPORTES"
  ];

  const surveyTerms = [
    "ENCUESTAS", "FEEDBACK", "OPINIONES", "DATOS", "ANÁLISIS", "INSIGHTS",
    "RESPUESTAS", "TENDENCIAS", "MÉTRICAS", "RESULTADOS"
  ];

  const [currentTermIndex, setCurrentTermIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsVisible(false);
      setTimeout(() => {
        setCurrentTermIndex((prev) => (prev + 1) % surveyTerms.length);
        setIsVisible(true);
      }, 300);
    }, 2500);
    return () => clearInterval(interval);
  }, [surveyTerms.length]);

  const features = [
    {
      icon: (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" />
        </svg>
      ),
      title: "Creación Intuitiva",
      description: "Diseña encuestas hermosas en minutos con nuestro editor visual potenciado por IA",
      gradient: "from-purple-500 to-pink-500",
      borderColor: "border-purple-400/30 hover:border-purple-400/60"
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z" />
        </svg>
      ),
      title: "Análisis Avanzado",
      description: "Obtén insights profundos con gráficos interactivos y reportes en tiempo real",
      gradient: "from-cyan-500 to-blue-500",
      borderColor: "border-cyan-400/30 hover:border-cyan-400/60"
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
        </svg>
      ),
      title: "Colaboración",
      description: "Trabaja en equipo y comparte resultados de forma segura con control granular",
      gradient: "from-green-500 to-emerald-500",
      borderColor: "border-green-400/30 hover:border-green-400/60"
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2 0-.68.07-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2zm.25 1.56c.6 1.11 1.06 2.31 1.38 3.56-1.84.63-3.37 1.9-4.33 3.56h2.95zm1.38-9.12c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56h-2.95zM16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z" />
        </svg>
      ),
      title: "Multi-idioma",
      description: "Crea encuestas en múltiples idiomas para audiencias globales",
      gradient: "from-orange-500 to-red-500",
      borderColor: "border-orange-400/30 hover:border-orange-400/60"
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1M12,7C13.4,7 14.8,8.6 14.8,10V11.5C15.4,11.5 16,12.1 16,12.7V16.7C16,17.4 15.4,18 14.7,18H9.2C8.6,18 8,17.4 8,16.8V12.8C8,12.1 8.6,11.5 9.2,11.5V10C9.2,8.6 10.6,7 12,7M12,8.2C11.2,8.2 10.5,8.7 10.5,10V11.5H13.6V10C13.6,8.7 12.8,8.2 12,8.2Z" />
        </svg>
      ),
      title: "Seguridad Total",
      description: "Protección de datos con encriptación de nivel empresarial y cumplimiento GDPR",
      gradient: "from-indigo-500 to-purple-500",
      borderColor: "border-indigo-400/30 hover:border-indigo-400/60"
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M2.81 14.07L5.64 6.63L8.48 14.07L15.89 17L8.48 19.93L5.64 11.37L2.81 14.07M15.89 17L18.72 8.56L21.56 17L18.72 25.44L15.89 17M13.05 2.81L20.49 5.64L13.05 8.48L10.12 15.89L7.19 8.48L14.63 5.64L13.05 2.81Z" />
        </svg>
      ),
      title: "Integración API",
      description: "Conecta con tus herramientas favoritas mediante nuestra API robusta",
      gradient: "from-teal-500 to-cyan-500",
      borderColor: "border-teal-400/30 hover:border-teal-400/60"
    }
  ];

  const testimonials = [
    {
      name: "María González",
      role: "Directora de Marketing",
      company: "TechCorp",
      content: "Sensus transformó completamente cómo recopilamos feedback. Los insights son increíbles y las visualizaciones son espectaculares.",
      rating: 5,
      avatar: "MG",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      name: "Carlos Ruiz",
      role: "Product Manager",
      company: "StartupXYZ",
      content: "La interfaz es tan intuitiva que nuestro equipo adoptó la herramienta inmediatamente. Las gráficas animadas son impresionantes.",
      rating: 5,
      avatar: "CR",
      gradient: "from-cyan-500 to-blue-500"
    },
    {
      name: "Ana López",
      role: "HR Manager",
      company: "GlobalInc",
      content: "Perfecta para encuestas de empleados. Los reportes automáticos nos ahorran horas y las estadísticas son muy claras.",
      rating: 5,
      avatar: "AL",
      gradient: "from-green-500 to-emerald-500"
    }
  ];

  const stats = [
    { value: 50000, label: "Encuestas Creadas", suffix: "+", color: "text-purple-600 dark:text-purple-400" },
    { value: 2000000, label: "Respuestas Recopiladas", suffix: "+", color: "text-cyan-600 dark:text-cyan-400" },
    { value: 98, label: "Satisfacción del Cliente", suffix: "%", color: "text-green-600 dark:text-green-400" },
    { value: 150, label: "Países Activos", suffix: "+", color: "text-orange-600 dark:text-orange-400" }
  ];

  const animationStyles = `
    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-20px) rotate(5deg); }
    }
    
    @keyframes scroll-left {
      0% { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }
    
    @keyframes scroll-right {
      0% { transform: translateX(-50%); }
      100% { transform: translateX(0); }
    }

    @keyframes gradient {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }

    @keyframes pulse-glow {
      0%, 100% { box-shadow: 0 0 20px rgba(168, 85, 247, 0.4); }
      50% { box-shadow: 0 0 30px rgba(168, 85, 247, 0.6), 0 0 40px rgba(168, 85, 247, 0.3); }
    }

    @keyframes bounce-in {
      0% { transform: scale(0.3) translateY(100px); opacity: 0; }
      50% { transform: scale(1.05) translateY(-10px); }
      70% { transform: scale(0.9) translateY(0px); }
      100% { transform: scale(1) translateY(0px); opacity: 1; }
    }
    
    .animate-float {
      animation: float 6s ease-in-out infinite;
    }
    
    .animate-scroll-left {
      animation: scroll-left 40s linear infinite;
    }
    
    .animate-scroll-right {
      animation: scroll-right 40s linear infinite;
    }

    .animate-gradient {
      background-size: 200% 200%;
      animation: gradient 3s ease infinite;
    }

    .animate-pulse-glow {
      animation: pulse-glow 2s ease-in-out infinite;
    }

    .animate-bounce-in {
      animation: bounce-in 1s ease-out forwards;
    }

    .glass-effect {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .dark .glass-effect {
      background: rgba(0, 0, 0, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
  `;

  return (
    <>
      <style>{animationStyles}</style>
      <div className="relative min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-900 dark:via-black dark:to-slate-800 overflow-hidden">

        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Scrolling background text */}
          <div className="absolute top-1/4 left-0 w-full overflow-hidden opacity-[0.02] dark:opacity-[0.05]">
            <div className="flex whitespace-nowrap animate-scroll-left">
              {backgroundTerms.concat(backgroundTerms).map((term, index) => (
                <span key={index} className="text-8xl font-black mx-8 text-slate-900 dark:text-white">
                  {term}
                </span>
              ))}
            </div>
          </div>
          <div className="absolute top-2/3 left-0 w-full overflow-hidden opacity-[0.02] dark:opacity-[0.05]">
            <div className="flex whitespace-nowrap animate-scroll-right">
              {backgroundTerms.slice().reverse().concat(backgroundTerms.slice().reverse()).map((term, index) => (
                <span key={index} className="text-6xl font-black mx-6 text-slate-900 dark:text-white">
                  {term}
                </span>
              ))}
            </div>
          </div>

          {/* Floating shapes */}
          <div className="absolute top-20 left-20 w-32 h-32 bg-gradient-to-r from-purple-400/30 to-pink-400/30 rounded-full blur-xl animate-float"></div>
          <div
            className="absolute top-40 right-32 w-24 h-24 bg-gradient-to-r from-cyan-400/30 to-blue-400/30 rounded-full blur-lg animate-float"
            style={{ animationDelay: "2s" }}
          ></div>
          <div
            className="absolute bottom-32 left-1/4 w-40 h-40 bg-gradient-to-r from-green-400/25 to-emerald-400/25 rounded-full blur-2xl animate-float"
            style={{ animationDelay: "4s" }}
          ></div>
          <div
            className="absolute bottom-40 right-32 w-28 h-28 bg-gradient-to-r from-orange-400/30 to-red-400/30 rounded-full blur-lg animate-float"
            style={{ animationDelay: "3s" }}
          ></div>

          {/* Light rays */}
          <div className="absolute top-1/4 left-1/4 w-96 h-1 bg-gradient-to-r from-transparent via-purple-400/40 to-transparent rotate-45 animate-pulse"></div>
          <div
            className="absolute top-1/3 right-1/4 w-80 h-1 bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent -rotate-45 animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
          <div
            className="absolute bottom-1/3 left-1/3 w-72 h-1 bg-gradient-to-r from-transparent via-pink-400/40 to-transparent rotate-12 animate-pulse"
            style={{ animationDelay: "2s" }}
          ></div>

          {/* Small particles */}
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-gradient-to-r from-purple-400 to-cyan-400 rounded-full opacity-20 animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`,
              }}
            />
          ))}
        </div>

        {/* Header */}
        <header className="relative border-b border-white/20 dark:border-slate-700/50 backdrop-blur-sm">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-cyan-500/10 to-pink-500/10"></div>
          <LandingNavbar />
        </header>

        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center py-20">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-cyan-500/5"></div>
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center space-y-8 max-w-5xl mx-auto">

              {/* Main Title */}
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-purple-600 via-cyan-500 to-pink-500 bg-clip-text text-transparent animate-gradient">
                  Sensus
                </span>
              </h1>

              {/* Dynamic Text */}
              <div className="mb-8">
                <div
                  className={`text-2xl md:text-3xl lg:text-4xl font-semibold transition-all duration-500 ${isVisible ? "opacity-100 transform translate-y-0 scale-100" : "opacity-0 transform translate-y-8 scale-95"
                    }`}
                >
                  <span className="bg-gradient-to-r from-purple-400 via-cyan-400 to-pink-400 bg-clip-text text-transparent font-bold animate-gradient">
                    {surveyTerms[currentTermIndex]}
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
                Sensus es un sistema de gestión de encuestas ultra-moderno que potencia la próxima generación de
                investigación digital con visualizaciones espectaculares.
              </p>


            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <svg className="w-6 h-6 text-slate-600 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-sm relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-cyan-500/5"></div>
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                <span className="bg-gradient-to-r from-purple-600 to-cyan-500 bg-clip-text text-transparent">
                  Estadísticas
                </span>{" "}
                en Tiempo Real
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center space-y-2 group">
                  <div
                    className={`text-4xl md:text-5xl font-bold ${stat.color} group-hover:scale-110 transition-transform duration-300 animate-bounce-in`}
                    style={{ animationDelay: `${index * 0.2}s` }}
                  >
                    <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 font-medium">{stat.label}</div>
                  <div className="w-12 h-1 bg-gradient-to-r from-purple-500 to-cyan-500 mx-auto rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
          <div className="container mx-auto px-6">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-4xl font-bold">
                <span className="bg-gradient-to-r from-purple-600 to-cyan-500 bg-clip-text text-transparent">
                  Características
                </span>{" "}
                Poderosas
              </h2>
              <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
                Todo lo que necesitas para crear, distribuir y analizar encuestas profesionales
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <Card
                  key={index}
                  className={`group hover:shadow-2xl transition-all duration-300 hover:scale-105 glass-effect ${feature.borderColor} hover:shadow-purple-500/10`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CardBody className="p-6">
                    <Avatar
                      className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} mb-4 group-hover:scale-110 transition-transform duration-300`}
                    >
                      {feature.icon}
                    </Avatar>
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {feature.description}
                    </p>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 bg-slate-50/30 dark:bg-slate-900/30 backdrop-blur-sm">
          <div className="container mx-auto px-6">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-4xl font-bold">
                Lo que dicen nuestros{" "}
                <span className="bg-gradient-to-r from-cyan-600 to-pink-500 bg-clip-text text-transparent">Clientes</span>
              </h2>
              <p className="text-xl text-slate-600 dark:text-slate-300">Más de 10,000 empresas confían en Sensus</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <Card
                  key={index}
                  className="glass-effect hover:shadow-xl transition-all duration-300 hover:scale-105 border-white/20 dark:border-slate-700/50"
                >
                  <CardBody className="p-6">
                    <div className="flex items-center space-x-1 mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <svg
                          key={i}
                          className="w-5 h-5 fill-yellow-400 text-yellow-400 animate-pulse"
                          style={{ animationDelay: `${i * 0.1}s` }}
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                      ))}
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                      "{testimonial.content}"
                    </p>
                    <div className="flex items-center space-x-3">
                      <Avatar className={`w-12 h-12 bg-gradient-to-r ${testimonial.gradient} text-white font-bold`}>
                        {testimonial.avatar}
                      </Avatar>
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">{testimonial.name}</div>
                        <div className="text-sm text-slate-600 dark:text-slate-400">
                          {testimonial.role} en {testimonial.company}
                        </div>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <div className="container mx-auto px-6">
            <Card className="glass-effect border-white/20 dark:border-slate-700/50 shadow-2xl bg-gradient-to-r from-purple-500/10 via-cyan-500/10 to-pink-500/10 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-cyan-500/5"></div>
              <CardBody className="text-center space-y-8 py-16 relative z-10">
                <h2 className="text-4xl font-bold text-slate-900 dark:text-white">
                  ¿Listo para{" "}
                  <span className="bg-gradient-to-r from-purple-600 to-cyan-500 bg-clip-text text-transparent">Comenzar?</span>
                </h2>
                <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
                  Únete a miles de empresas que ya están creando encuestas increíbles con Sensus
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:shadow-xl transition-all duration-300 hover:scale-105 text-white font-semibold"
                    startContent={
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    }
                  >
                    Ver Demo
                  </Button>
                  <Button
                    size="lg"
                    variant="bordered"
                    className="border-purple-400/50 hover:bg-purple-400/10 text-slate-900 dark:text-white font-semibold"
                    endContent={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    }
                  >
                    Comenzar Gratis
                  </Button>
                </div>
              </CardBody>
            </Card>
          </div>
        </section>

        {/* Main Content - Outlet */}
        <section className="py-12 bg-slate-100/50 dark:bg-slate-900/50 backdrop-blur-sm">
          <div className="container mx-auto max-w-7xl px-6">
            <Card className="glass-effect border-white/20 dark:border-slate-700/50 backdrop-blur-sm">
              <CardBody className="p-8">
                <Outlet />
              </CardBody>
            </Card>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-white/80 border-slate-200 dark:bg-slate-900/80 dark:border-slate-700 border-t backdrop-blur-sm">
          <div className="container mx-auto max-w-7xl px-6 py-12">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-xl flex items-center justify-center animate-pulse-glow">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M13,9V3.5L18.5,9M6,2C4.89,2 4,2.89 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2H6Z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-cyan-500 bg-clip-text text-transparent">
                    Sensus
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">Encuestas Inteligentes</p>
                </div>
              </div>

              <p className="text-slate-600 dark:text-slate-300 mb-6 max-w-md mx-auto">
                Investigación Inteligente para organizaciones modernas
              </p>

              <div className="flex flex-wrap justify-center gap-6 mb-8 text-sm">
                <Link className="text-slate-600 hover:text-purple-500 dark:text-slate-300 dark:hover:text-purple-400 transition-colors" href="#">
                  Características
                </Link>
                <Link className="text-slate-600 hover:text-purple-500 dark:text-slate-300 dark:hover:text-purple-400 transition-colors" href="#">
                  Precios
                </Link>
                <Link className="text-slate-600 hover:text-purple-500 dark:text-slate-300 dark:hover:text-purple-400 transition-colors" href="#">
                  Términos de Servicio
                </Link>
                <Link className="text-slate-600 hover:text-purple-500 dark:text-slate-300 dark:hover:text-purple-400 transition-colors" href="#">
                  Política de Privacidad
                </Link>
                <Link className="text-slate-600 hover:text-purple-500 dark:text-slate-300 dark:hover:text-purple-400 transition-colors" href="#">
                  Soporte
                </Link>
                <Link className="text-slate-600 hover:text-purple-500 dark:text-slate-300 dark:hover:text-purple-400 transition-colors" href="#">
                  API
                </Link>
              </div>

              <Divider className="mb-6 bg-slate-200 dark:bg-slate-700" />

              <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
                <div className="flex items-center space-x-6 text-sm text-slate-600 dark:text-slate-400">
                  <span>Privacidad</span>
                  <span>Términos</span>
                  <span>Soporte</span>
                  <span>Blog</span>
                </div>

                <div className="flex justify-center items-center gap-3">
                  <span className="text-slate-500 text-sm">© 2024 Desarrollado por</span>
                  <Link
                    isExternal
                    href="#"
                    className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-purple-500 to-cyan-500 text-white rounded-full text-sm font-medium hover:shadow-lg transition-all duration-300 hover:scale-105"
                  >
                    NADGlobal
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
