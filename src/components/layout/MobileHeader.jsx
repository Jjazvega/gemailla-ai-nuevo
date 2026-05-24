import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCompany } from '@/lib/companyContext';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import {
  Menu, Brain, LayoutDashboard, FileText, ShieldAlert,
  Building2, BarChart3, ArrowUpDown, FlaskConical, Shield,
  Handshake, Users, Rocket, Crown, Lock, Plug, LogOut, Info, Phone
} from 'lucide-react';
import { base44 } from '@/api/base44Client';

// Only the 6 most important for the quick bar
const QUICK_NAV = [
  { path: '/', label: 'Inicio', icon: LayoutDashboard },
  { path: '/documents', label: 'Docs', icon: FileText },
  { path: '/ai', label: 'IA Fiscal', icon: Brain },
  { path: '/alerts', label: 'Alertas', icon: ShieldAlert },
  { path: '/finance', label: 'Finanzas', icon: BarChart3 },
  { path: '/erp', label: 'Contab.', icon: ArrowUpDown },
];

// All nav for the drawer
const ALL_NAV = [
  { group: 'Acceso Rápido', items: [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/finance', label: 'Finanzas', icon: BarChart3 },
    { path: '/alerts', label: 'Alertas', icon: ShieldAlert },
    { path: '/ai', label: 'Asistente Fiscal', icon: Brain },
  ]},
  { group: 'Gestión', items: [
    { path: '/companies', label: 'Empresas', icon: Building2 },
    { path: '/documents', label: 'Documentos', icon: FileText },
    { path: '/erp', label: 'Contabilidad', icon: ArrowUpDown },
  ]},
  { group: 'Operaciones', items: [
    { path: '/crm', label: 'Clientes & Ventas', icon: Handshake },
    { path: '/hr', label: 'Capital Humano', icon: Users },
    { path: '/operations', label: 'Proyectos', icon: Rocket },
  ]},
  { group: '⚡ Pro · Advanced Insights', isPro: true, items: [
    { path: '/predictive', label: 'Predicciones IA', icon: FlaskConical },
    { path: '/audit', label: 'Auditoría Fiscal', icon: Shield },
  ]},
  { group: 'Plataforma', items: [
    { path: '/integrations', label: 'Integraciones', icon: Plug },
    { path: '/subscriptions', label: 'Plan & Acceso', icon: Crown },
    { path: '/privacy', label: 'Privacidad', icon: Lock },
    { path: '/about', label: 'Acerca de', icon: Info },
    { path: '/contact', label: 'Contacto', icon: Phone },
  ]},
];

export default function MobileHeader() {
  const location = useLocation();
  const { activeCompany } = useCompany();
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-[#050505] border-b border-[#D4AF37]/20">
      {/* Top bar */}
      <div className="h-14 flex items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <img
            src="https://media.base44.com/images/public/69d17647833ac72d8e266862/f9baabc0c_image.png"
            alt="GEMAILLA"
            className="w-8 h-8 object-contain"
          />
          <div>
            <p className="text-sm font-bold text-[#D4AF37] tracking-wide leading-none">GEMAILLA AI</p>
            {activeCompany && (
              <p className="text-[10px] text-muted-foreground truncate max-w-[140px]">{activeCompany.name}</p>
            )}
          </div>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="w-9 h-9 border border-[#D4AF37]/20 hover:bg-[#D4AF37]/10">
              <Menu className="w-4 h-4 text-[#D4AF37]" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72 p-0 bg-[#050505] border-l border-[#D4AF37]/20">
            {/* Drawer header */}
            <div className="p-4 border-b border-[#D4AF37]/20 flex items-center gap-3">
              <img
                src="https://media.base44.com/images/public/69d17647833ac72d8e266862/f9baabc0c_image.png"
                alt="GEMAILLA"
                className="w-10 h-10 object-contain"
              />
              <div>
                <p className="text-sm font-bold text-[#D4AF37]">GEMAILLA AI</p>
                <p className="text-[10px] text-muted-foreground">Asesor Empresarial</p>
              </div>
            </div>

            {/* Nav groups */}
            <nav className="flex-1 overflow-y-auto p-3 space-y-4">
              {ALL_NAV.map(group => (
                <div key={group.group}>
                  <p className={`text-[9px] font-bold uppercase tracking-widest px-2 mb-1 ${group.isPro ? 'text-[#D4AF37]' : 'text-[#D4AF37]/40'}`}>{group.group}</p>
                  <div className={`space-y-0.5 ${group.isPro ? 'border border-[#D4AF37]/20 rounded-lg p-1 bg-[#D4AF37]/5' : ''}`}>
                    {group.items.map(item => {
                      const isActive = location.pathname === item.path;
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setOpen(false)}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all ${
                            isActive
                              ? 'bg-[#D4AF37]/15 text-[#D4AF37] font-semibold border border-[#D4AF37]/25'
                              : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                          }`}
                        >
                          <item.icon className="w-4 h-4 shrink-0" />
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            {/* Logout */}
            <div className="p-3 border-t border-[#D4AF37]/20">
              <button
                onClick={() => base44.auth.logout()}
                className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-xs text-muted-foreground hover:text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-all"
              >
                <LogOut className="w-4 h-4" />
                Cerrar sesión
              </button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Quick nav bar — only 6 items */}
      <div className="flex border-t border-[#D4AF37]/10">
        {QUICK_NAV.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-all ${
                isActive ? 'text-[#D4AF37]' : 'text-muted-foreground'
              }`}
            >
              <item.icon className="w-4 h-4" />
              <span className="text-[9px] font-medium">{item.label}</span>
              {isActive && <div className="w-1 h-1 rounded-full bg-[#D4AF37]" />}
            </Link>
          );
        })}
      </div>
    </div>
  );
}