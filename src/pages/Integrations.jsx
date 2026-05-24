import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Building2, FileText, Calendar, Zap, ExternalLink,
  CheckCircle2, Clock, AlertCircle, ChevronRight, Plug
} from 'lucide-react';

const INTEGRATIONS = [
  {
    category: 'Banca e Instituciones Financieras',
    icon: Building2,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    items: [
      {
        name: 'BBVA México',
        logo: 'https://logo.clearbit.com/bbva.com.mx',
        desc: 'Importa movimientos bancarios automáticamente vía Open Banking.',
        status: 'proximamente',
        tags: ['Open Banking', 'Automático'],
      },
      {
        name: 'Banamex (Citibanamex)',
        logo: 'https://logo.clearbit.com/banamex.com',
        desc: 'Sincronización de estados de cuenta y conciliación automática.',
        status: 'proximamente',
        tags: ['Open Banking', 'Conciliación'],
      },
      {
        name: 'Banorte',
        logo: 'https://logo.clearbit.com/banorte.com',
        desc: 'Conexión directa a cuentas empresariales para importar movimientos.',
        status: 'proximamente',
        tags: ['API Bancaria'],
      },
      {
        name: 'HSBC México',
        logo: 'https://logo.clearbit.com/hsbc.com.mx',
        desc: 'Extracción automática de transacciones corporativas.',
        status: 'proximamente',
        tags: ['Open Banking'],
      },
      {
        name: 'Santander México',
        logo: 'https://logo.clearbit.com/santander.com.mx',
        desc: 'Integración con banca empresarial Santander.',
        status: 'proximamente',
        tags: ['API Bancaria'],
      },
      {
        name: 'Clip / Conekta',
        logo: 'https://logo.clearbit.com/clip.mx',
        desc: 'Importa cobros y pagos procesados con terminales punto de venta.',
        status: 'proximamente',
        tags: ['POS', 'Pagos'],
      },
    ],
  },
  {
    category: 'Facturación Electrónica (CFDI)',
    icon: FileText,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/20',
    items: [
      {
        name: 'SAT — Portal del Contribuyente',
        logo: 'https://logo.clearbit.com/sat.gob.mx',
        desc: 'Descarga automática de CFDIs emitidos y recibidos directamente del SAT.',
        status: 'proximamente',
        tags: ['CFDI 4.0', 'SAT', 'Automático'],
      },
      {
        name: 'Facturama',
        logo: 'https://logo.clearbit.com/facturama.mx',
        desc: 'Genera y timbra CFDIs desde GEMAILLA AI sin salir del sistema.',
        status: 'proximamente',
        tags: ['Timbrado', 'CFDI 4.0'],
      },
      {
        name: 'Contpaqi Factura Electrónica',
        logo: 'https://logo.clearbit.com/contpaqi.com',
        desc: 'Sincronización bidireccional con Contpaqi para facturas y contabilidad.',
        status: 'proximamente',
        tags: ['ERP', 'Contabilidad'],
      },
      {
        name: 'FacturAPI',
        logo: 'https://logo.clearbit.com/facturapi.io',
        desc: 'API para emisión masiva de facturas electrónicas con validación SAT.',
        status: 'proximamente',
        tags: ['API', 'CFDI'],
      },
    ],
  },
  {
    category: 'Calendarios y Obligaciones Fiscales',
    icon: Calendar,
    color: 'text-purple-400',
    bg: 'bg-purple-500/10 border-purple-500/20',
    items: [
      {
        name: 'Calendario SAT Oficial',
        logo: 'https://logo.clearbit.com/sat.gob.mx',
        desc: 'Sincroniza fechas de declaraciones, pagos provisionales e IVA automáticamente.',
        status: 'proximamente',
        tags: ['SAT', 'Fechas límite', 'Alertas'],
      },
      {
        name: 'Google Calendar',
        logo: 'https://logo.clearbit.com/google.com',
        desc: 'Exporta obligaciones fiscales como eventos a tu calendario de Google.',
        status: 'proximamente',
        tags: ['Calendar', 'Recordatorios'],
      },
      {
        name: 'Microsoft Outlook',
        logo: 'https://logo.clearbit.com/microsoft.com',
        desc: 'Integración con Outlook para recordatorios de vencimientos fiscales.',
        status: 'proximamente',
        tags: ['Outlook', 'Recordatorios'],
      },
      {
        name: 'IMSS / INFONAVIT',
        logo: 'https://logo.clearbit.com/imss.gob.mx',
        desc: 'Calendario de pagos patronales, SUA y declaraciones de nómina.',
        status: 'proximamente',
        tags: ['Nómina', 'Seguridad Social'],
      },
    ],
  },
  {
    category: 'Automatización y Productividad',
    icon: Zap,
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10 border-yellow-500/20',
    items: [
      {
        name: 'Zapier',
        logo: 'https://logo.clearbit.com/zapier.com',
        desc: 'Conecta GEMAILLA con más de 5,000 aplicaciones mediante flujos automatizados.',
        status: 'proximamente',
        tags: ['No-code', 'Automatización'],
      },
      {
        name: 'Google Sheets',
        logo: 'https://logo.clearbit.com/google.com',
        desc: 'Exporta transacciones y reportes directamente a hojas de cálculo.',
        status: 'disponible',
        tags: ['Exportar', 'Reportes'],
      },
      {
        name: 'QuickBooks',
        logo: 'https://logo.clearbit.com/quickbooks.intuit.com',
        desc: 'Sincronización contable bidireccional con QuickBooks.',
        status: 'proximamente',
        tags: ['Contabilidad', 'ERP'],
      },
      {
        name: 'Slack',
        logo: 'https://logo.clearbit.com/slack.com',
        desc: 'Recibe alertas fiscales y notificaciones críticas en canales de Slack.',
        status: 'proximamente',
        tags: ['Notificaciones', 'Alertas'],
      },
    ],
  },
];

const STATUS_CONFIG = {
  disponible: { label: 'Disponible', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', icon: CheckCircle2 },
  proximamente: { label: 'Próximamente', color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', icon: Clock },
  beta: { label: 'Beta', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', icon: AlertCircle },
};

function IntegrationCard({ item, index }) {
  const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.proximamente;
  const StatusIcon = status.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-3 hover:border-primary/30 transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-secondary border border-border flex items-center justify-center overflow-hidden shrink-0">
            <img
              src={item.logo}
              alt={item.name}
              className="w-7 h-7 object-contain"
              onError={e => {
                const target = /** @type {HTMLElement} */ (e.target);
                target.style.display = 'none';
                const parent = /** @type {HTMLElement | null} */ (target.parentNode);
                if (parent) parent.innerHTML = `<span class="text-lg">🔌</span>`;
              }}
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{item.name}</p>
            <Badge className={`border text-xs mt-0.5 ${status.color}`}>
              <StatusIcon className="w-2.5 h-2.5 mr-1" />
              {status.label}
            </Badge>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>

      <div className="flex flex-wrap gap-1">
        {item.tags.map(tag => (
          <span key={tag} className="text-xs bg-secondary text-muted-foreground px-2 py-0.5 rounded-full border border-border">
            {tag}
          </span>
        ))}
      </div>

      <Button
        size="sm"
        variant={item.status === 'disponible' ? 'default' : 'outline'}
        className={`w-full h-8 text-xs gap-1.5 mt-auto ${item.status === 'disponible' ? 'bg-primary text-black hover:bg-primary/90' : 'border-border text-muted-foreground'}`}
        disabled={item.status === 'proximamente'}
      >
        {item.status === 'disponible' ? (
          <><Plug className="w-3 h-3" /> Conectar</>
        ) : (
          <><Clock className="w-3 h-3" /> Notificarme cuando esté disponible</>
        )}
      </Button>
    </motion.div>
  );
}

export default function Integrations() {
  const [filter, setFilter] = useState('todas');

  const counts = {
    disponible: INTEGRATIONS.flatMap(g => g.items).filter(i => i.status === 'disponible').length,
    proximamente: INTEGRATIONS.flatMap(g => g.items).filter(i => i.status === 'proximamente').length,
  };

  const filtered = filter === 'todas'
    ? INTEGRATIONS
    : INTEGRATIONS.map(g => ({ ...g, items: g.items.filter(i => i.status === filter) })).filter(g => g.items.length > 0);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Plug className="w-5 h-5 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Integraciones</h1>
        </div>
        <p className="text-sm text-muted-foreground ml-12">
          Conecta GEMAILLA AI con bancos, el SAT, facturación electrónica y más para automatizar la carga de datos.
        </p>
      </motion.div>

      {/* Stats + Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-2 flex-wrap">
          {[
            { key: 'todas', label: 'Todas', count: INTEGRATIONS.flatMap(g => g.items).length },
            { key: 'disponible', label: 'Disponibles', count: counts.disponible },
            { key: 'proximamente', label: 'Próximamente', count: counts.proximamente },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                filter === f.key
                  ? 'bg-primary/10 text-primary border-primary/30'
                  : 'bg-card text-muted-foreground border-border hover:border-primary/20'
              }`}
            >
              {f.label}
              <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${filter === f.key ? 'bg-primary/20' : 'bg-secondary'}`}>
                {f.count}
              </span>
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground bg-card border border-border rounded-xl px-3 py-2">
          <ExternalLink className="w-3.5 h-3.5 text-primary" />
          ¿Necesitas una integración específica?{' '}
          <a href="mailto:integraciones@gemailla.ai" className="text-primary hover:underline">Contáctanos</a>
        </div>
      </div>

      {/* Groups */}
      {filtered.map((group, gi) => {
        const GroupIcon = group.icon;
        return (
          <motion.div
            key={group.category}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: gi * 0.1 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-lg border flex items-center justify-center ${group.bg}`}>
                <GroupIcon className={`w-3.5 h-3.5 ${group.color}`} />
              </div>
              <h2 className="text-sm font-semibold text-foreground">{group.category}</h2>
              <div className="flex-1 h-px bg-border ml-2" />
              <span className="text-xs text-muted-foreground">{group.items.length} integraciones</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {group.items.map((item, i) => (
                <IntegrationCard key={item.name} item={item} index={i} />
              ))}
            </div>
          </motion.div>
        );
      })}

      {/* Coming soon CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="bg-primary/5 border border-primary/20 rounded-2xl p-6 text-center"
      >
        <Zap className="w-8 h-8 text-primary mx-auto mb-3" />
        <h3 className="text-base font-semibold text-foreground mb-1">Roadmap de Integraciones</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
          Estamos desarrollando conexiones directas con el SAT, principales bancos mexicanos y proveedores de CFDI.
          ¿Tienes alguna integración prioritaria para tu negocio?
        </p>
        <Button className="bg-primary text-black hover:bg-primary/90 gap-2 text-sm">
          <ChevronRight className="w-4 h-4" /> Solicitar integración
        </Button>
      </motion.div>
    </div>
  );
}
