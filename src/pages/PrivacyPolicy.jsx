import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Lock, Eye, Database, UserCheck, Bell, Mail, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const Section = ({ icon: Icon, title, children, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.07 }}
    className="bg-card border border-border rounded-2xl p-6"
  >
    <div className="flex items-center gap-3 mb-4">
      <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
        <Icon className="w-4.5 h-4.5 text-primary" />
      </div>
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
    </div>
    <div className="text-sm text-muted-foreground leading-relaxed space-y-2">{children}</div>
  </motion.div>
);

export default function PrivacyPolicy() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="text-center py-6">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Shield className="w-8 h-8 text-primary" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Aviso de Privacidad</h1>
        <p className="text-muted-foreground text-sm">GEMAILLA AI — Asesor Empresarial Inteligente</p>
        <div className="flex justify-center gap-2 mt-3 flex-wrap">
          <Badge className="bg-primary/10 text-primary border-primary/20 border text-xs">Última actualización: Mayo 2026</Badge>
          <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border text-xs">✓ Cumple con LFPDPPP</Badge>
          <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 border text-xs">✓ Cifrado TLS 1.3</Badge>
        </div>
      </motion.div>

      {/* Intro */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-primary/5 border border-primary/20 rounded-2xl p-5"
      >
        <p className="text-sm text-foreground leading-relaxed">
          En <strong className="text-primary">GEMAILLA AI</strong>, la privacidad y seguridad de tu información empresarial y personal es nuestra máxima prioridad.
          Este aviso describe cómo recopilamos, usamos, protegemos y tratamos tus datos, en cumplimiento con la{' '}
          <strong>Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)</strong> de México
          y estándares internacionales de seguridad de la información.
        </p>
      </motion.div>

      <Section icon={Database} title="1. Datos que Recopilamos" index={1}>
        <p>Recopilamos únicamente la información necesaria para prestarte el servicio:</p>
        <ul className="space-y-1.5 mt-2">
          {[
            'Datos de identidad: nombre, correo electrónico y rol dentro de la organización.',
            'Datos fiscales y financieros: transacciones, documentos contables, RFC de empresas asociadas.',
            'Datos de recursos humanos: información de empleados registrada por el administrador de la empresa.',
            'Datos de uso: registros de actividad (audit logs) para trazabilidad y cumplimiento normativo.',
            'Datos técnicos: dirección IP, tipo de dispositivo y navegador para seguridad y soporte.',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <ChevronRight className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section icon={Lock} title="2. Seguridad y Cifrado de Datos" index={2}>
        <p>Implementamos múltiples capas de seguridad para proteger tu información:</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
          {[
            { label: 'Cifrado en tránsito', desc: 'TLS 1.3 en todas las comunicaciones entre cliente y servidor.' },
            { label: 'Cifrado en reposo', desc: 'AES-256 para datos almacenados en base de datos y archivos.' },
            { label: 'Control de acceso', desc: 'Acceso granular por rol (Director, Cliente Premium, Invitado) con RLS a nivel de base de datos.' },
            { label: 'Autenticación segura', desc: 'Sesiones con tokens JWT de corta duración y renovación automática.' },
            { label: 'Audit logging', desc: 'Registro inmutable de todas las acciones críticas de usuarios.' },
            { label: 'Segmentación de datos', desc: 'Cada empresa tiene acceso exclusivamente a sus propios datos mediante políticas de aislamiento.' },
          ].map((item, i) => (
            <div key={i} className="bg-secondary/50 rounded-xl p-3 border border-border">
              <p className="text-xs font-semibold text-foreground mb-0.5">🔒 {item.label}</p>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section icon={Eye} title="3. Uso de la Información" index={3}>
        <p>Tus datos son utilizados exclusivamente para:</p>
        <ul className="space-y-1.5 mt-2">
          {[
            'Prestar y mejorar los servicios de análisis financiero, fiscal y operativo de GEMAILLA AI.',
            'Generar reportes, alertas y predicciones mediante inteligencia artificial.',
            'Cumplir con obligaciones legales y normativas aplicables.',
            'Soporte técnico y resolución de incidencias.',
            'Comunicarte sobre actualizaciones relevantes del servicio.',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <ChevronRight className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 font-medium text-foreground">
          ⛔ Nunca vendemos, alquilamos ni compartimos tu información con terceros con fines comerciales.
        </p>
      </Section>

      <Section icon={UserCheck} title="4. Tus Derechos ARCO" index={4}>
        <p>
          Conforme a la LFPDPPP, tienes derecho a Acceder, Rectificar, Cancelar u Oponerte al tratamiento de tus datos personales (derechos ARCO).
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
          {[
            { letra: 'A', nombre: 'Acceso', desc: 'Conocer qué datos tenemos sobre ti.' },
            { letra: 'R', nombre: 'Rectificación', desc: 'Corregir datos inexactos o incompletos.' },
            { letra: 'C', nombre: 'Cancelación', desc: 'Solicitar la eliminación de tus datos.' },
            { letra: 'O', nombre: 'Oposición', desc: 'Oponerte a ciertos tratamientos.' },
          ].map((d) => (
            <div key={d.letra} className="bg-secondary/50 rounded-xl p-3 text-center border border-border">
              <div className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-sm flex items-center justify-center mx-auto mb-1">{d.letra}</div>
              <p className="text-xs font-semibold text-foreground">{d.nombre}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{d.desc}</p>
            </div>
          ))}
        </div>
        <p className="mt-3">Para ejercer tus derechos, envía una solicitud a <strong className="text-primary">privacidad@gemailla.ai</strong> con tu identificación. Responderemos en un plazo máximo de 20 días hábiles.</p>
      </Section>

      <Section icon={Bell} title="5. Transferencia de Datos" index={5}>
        <p>Podemos compartir datos con terceros únicamente en los siguientes casos y siempre bajo acuerdos de confidencialidad:</p>
        <ul className="space-y-1.5 mt-2">
          {[
            'Proveedores de infraestructura cloud que almacenan los datos con estándares ISO 27001.',
            'Modelos de IA de terceros (con datos anonimizados cuando sea posible) para generar análisis.',
            'Autoridades competentes cuando exista obligación legal expresa.',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <ChevronRight className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section icon={Mail} title="6. Contacto y Responsable" index={6}>
        <p>El responsable del tratamiento de datos personales es:</p>
        <div className="bg-secondary/50 rounded-xl p-4 mt-3 border border-border space-y-1.5 text-sm">
          <p><strong className="text-foreground">Empresa:</strong> GEMAILLA AI S.A. de C.V.</p>
          <p><strong className="text-foreground">Correo de privacidad:</strong> <span className="text-primary">privacidad@gemailla.ai</span></p>
          <p><strong className="text-foreground">Horario de atención:</strong> Lunes a Viernes, 9:00 – 18:00 hrs (CST)</p>
          <p><strong className="text-foreground">Modificaciones:</strong> Cualquier cambio a este aviso será notificado por correo electrónico con 30 días de anticipación.</p>
        </div>
      </Section>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-center text-xs text-muted-foreground pb-6"
      >
        © 2026 GEMAILLA AI · Todos los derechos reservados · Versión 1.0
      </motion.p>
    </div>
  );
}