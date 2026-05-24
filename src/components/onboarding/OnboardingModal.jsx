import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  FileText, Brain, BarChart3, X, ChevronRight, Sparkles
} from 'lucide-react';

const STEPS = [
  {
    icon: Sparkles,
    color: 'text-[#D4AF37]',
    bg: 'bg-[#D4AF37]/10 border-[#D4AF37]/20',
    title: '¡Bienvenido a GEMAILLA AI!',
    subtitle: 'Tu asesor empresarial inteligente',
    description: 'Gestión fiscal, financiera y operativa con inteligencia artificial. Empieza en segundos.',
    image: 'https://media.base44.com/images/public/69d17647833ac72d8e266862/f9baabc0c_image.png',
  },
  {
    icon: FileText,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/20',
    title: 'Sube tus documentos',
    subtitle: 'Facturas, contratos, CFDIs — todo automático',
    description: 'La IA extrae datos, detecta anomalías fiscales y genera insights financieros sin que toques nada.',
    features: ['OCR para PDF y XML CFDI', 'Clasificación automática', 'Análisis de riesgo fiscal'],
  },
  {
    icon: Brain,
    color: 'text-purple-400',
    bg: 'bg-purple-500/10 border-purple-500/20',
    title: 'Pregúntale a la IA',
    subtitle: 'Tu asesor fiscal disponible 24/7',
    description: 'Consulta en lenguaje natural sobre tus finanzas, obligaciones ante el SAT o cualquier documento.',
    features: ['Preguntas en español natural', 'Contexto de tu empresa real', 'Alertas proactivas de cumplimiento'],
  },
  {
    icon: BarChart3,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    title: 'Visualiza tus finanzas',
    subtitle: 'Estados financieros + Predicciones',
    description: 'Estados de resultados, flujo de caja, presupuestos y predicciones de ingresos generados automáticamente.',
    features: ['Reportes en PDF con un clic', 'Predicciones a 12 meses', 'Detección de anomalías'],
  },
];

const ONBOARDING_KEY = 'gemailla_onboarding_done';

export default function OnboardingModal() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const done = localStorage.getItem(ONBOARDING_KEY);
    if (!done) setTimeout(() => setOpen(true), 600);
  }, []);

  const finish = () => {
    localStorage.setItem(ONBOARDING_KEY, 'true');
    setOpen(false);
  };

  const next = () => {
    if (step < STEPS.length - 1) setStep(s => s + 1);
    else finish();
  };

  const current = STEPS[step];
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;
  const isFirst = step === 0;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', damping: 24, stiffness: 280 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <div className="relative w-full max-w-md bg-[#090909] border border-[#D4AF37]/25 rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl">
              {/* Progress bar */}
              <div className="h-0.5 bg-white/5 w-full">
                <motion.div
                  className="h-0.5 bg-[#D4AF37]"
                  animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              {/* Skip */}
              <button
                onClick={finish}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors z-10"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="p-6 sm:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Icon */}
                    <div className="flex justify-center mb-5">
                      {isFirst ? (
                        <img src={current.image} alt="GEMAILLA" className="w-20 h-20 object-contain" />
                      ) : (
                        <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center ${current.bg}`}>
                          <Icon className={`w-7 h-7 ${current.color}`} />
                        </div>
                      )}
                    </div>

                    <h2 className="text-xl font-bold text-center text-foreground mb-1">{current.title}</h2>
                    <p className="text-xs text-center text-[#D4AF37] font-medium mb-3">{current.subtitle}</p>
                    <p className="text-sm text-muted-foreground text-center leading-relaxed">
                      {current.description}
                    </p>

                    {current.features && (
                      <ul className="mt-4 space-y-2">
                        {current.features.map((f, i) => (
                          <li key={i} className="flex items-center gap-2.5 text-sm text-foreground">
                            <span className="w-4 h-4 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] text-[10px] font-bold flex items-center justify-center shrink-0">✓</span>
                            {f}
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                <div className="flex items-center justify-between mt-6 gap-3">
                  {/* Dots */}
                  <div className="flex gap-1.5">
                    {STEPS.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setStep(i)}
                        className={`rounded-full transition-all duration-200 ${
                          i === step ? 'w-5 h-2 bg-[#D4AF37]' : 'w-2 h-2 bg-white/15 hover:bg-white/30'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    {!isFirst && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setStep(s => s - 1)}
                        className="text-muted-foreground h-9 px-3"
                      >
                        Atrás
                      </Button>
                    )}
                    <Button
                      onClick={next}
                      className="bg-[#D4AF37] text-black hover:bg-[#D4AF37]/90 font-semibold gap-1.5 h-9 px-5"
                    >
                      {isLast ? 'Comenzar' : 'Siguiente'}
                      {!isLast ? <ChevronRight className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}