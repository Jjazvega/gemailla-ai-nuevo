import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Shield, TrendingUp, Brain, Building2, Users, ArrowRight } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-3xl mx-auto py-10 px-4 animate-fade-in">
      <h1 className="text-3xl font-bold text-foreground mb-4">
        Acerca de <span className="text-[#D4AF37]">GEMAILLA AI</span>
      </h1>

      <p className="text-muted-foreground text-sm leading-relaxed mb-6">
        GEMAILLA AI es una plataforma de inteligencia artificial especializada en asesoría empresarial, 
        fiscal y financiera para empresas mexicanas. Combinamos tecnología de vanguardia con el profundo 
        conocimiento del marco tributario mexicano para ayudarte a tomar decisiones estratégicas con 
        información en tiempo real.
      </p>

      {/* What the app does */}
      <div className="rounded-xl border border-[#D4AF37]/20 bg-card p-6 mb-6 space-y-3">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-[#D4AF37]" />
          <h2 className="text-sm font-bold text-[#D4AF37] uppercase tracking-widest">¿Qué hace GEMAILLA AI?</h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Nuestra plataforma analiza automáticamente tus documentos fiscales —facturas, CFDIs, contratos, 
          estados de cuenta— utilizando OCR avanzado e inteligencia artificial. Detecta inconsistencias, 
          riesgos de auditoría y oportunidades de ahorro fiscal antes de que se conviertan en problemas. 
          También ofrece predicciones financieras a 3 y 12 meses, simulador de escenarios what-if, 
          gestión de nómina, CRM integrado y un asistente virtual disponible 24/7 para consultas fiscales 
          en lenguaje natural.
        </p>
      </div>

      {/* Who it's for */}
      <div className="rounded-xl border border-[#D4AF37]/20 bg-card p-6 mb-6 space-y-3">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-4 h-4 text-[#D4AF37]" />
          <h2 className="text-sm font-bold text-[#D4AF37] uppercase tracking-widest">¿Para quién es?</h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          GEMAILLA AI está diseñada para directores generales, contadores, despachos contables y pequeñas 
          y medianas empresas en México que buscan modernizar su gestión fiscal y financiera. Si administras 
          una o varias empresas, necesitas cumplir con tus obligaciones ante el SAT, optimizar tu carga 
          tributaria y tomar decisiones estratégicas con datos reales, GEMAILLA AI es tu aliado perfecto. 
          También es ideal para asesores fiscales que gestionan múltiples clientes desde una sola plataforma.
        </p>
      </div>

      {/* Who builds it */}
      <div className="rounded-xl border border-[#D4AF37]/20 bg-card p-6 mb-6 space-y-3">
        <div className="flex items-center gap-2 mb-4">
          <Building2 className="w-4 h-4 text-[#D4AF37]" />
          <h2 className="text-sm font-bold text-[#D4AF37] uppercase tracking-widest">¿Quién lo construye?</h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          GEMAILLA AI es desarrollado por un equipo de ingenieros, expertos fiscales y especialistas en 
          inteligencia artificial con sede en México. Nuestro equipo combina años de experiencia en el 
          marco normativo mexicano —LISR, LIVA, CFF, normativas del SAT— con las más recientes 
          tecnologías de procesamiento de lenguaje natural y análisis de datos. Nuestra misión es 
          democratizar el acceso a asesoría fiscal de alta calidad, haciéndola accesible, automatizada 
          y proactiva para cualquier empresa en el país.
        </p>
      </div>

      {/* Feature highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { icon: Shield, color: 'text-red-400', bg: 'bg-red-500/10', title: 'Detección de riesgos fiscales', desc: 'IA que anticipa problemas antes de auditoría.' },
          { icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10', title: 'Predicciones financieras', desc: 'Proyecciones a 3 y 12 meses con datos reales.' },
          { icon: Brain, color: 'text-[#D4AF37]', bg: 'bg-[#D4AF37]/10', title: 'Asistente fiscal IA', desc: 'Consultas fiscales en lenguaje natural 24/7.' },
        ].map((item, i) => (
          <div key={i} className={`p-4 rounded-xl border border-white/5 ${item.bg}`}>
            <item.icon className={`w-5 h-5 mb-2 ${item.color}`} />
            <p className="text-xs font-semibold text-foreground mb-1">{item.title}</p>
            <p className="text-[11px] text-muted-foreground">{item.desc}</p>
          </div>
        ))}
      </div>

      <Link
        to="/contact"
        className="inline-flex items-center gap-2 text-sm text-[#D4AF37] font-semibold hover:gap-3 transition-all"
      >
        Contáctanos <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}