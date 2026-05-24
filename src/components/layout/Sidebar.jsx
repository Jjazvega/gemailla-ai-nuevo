import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCompany } from '@/lib/companyContext';
import { useAuth } from '@/lib/AuthContext';
import {
  LayoutDashboard, Building2, FileText, Brain, BarChart3,
  Shield, ShieldAlert, Users, Handshake, Rocket,
  ChevronDown, LogOut, Crown, FlaskConical, ArrowUpDown, Lock, Plug, Sparkles, Info, Phone } from
'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from
'@/components/ui/dropdown-menu';
import { base44 } from '@/api/base44Client';

const navGroups = [
{
  label: 'ACCESO RÁPIDO',
  items: [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/finance', label: 'Finanzas', icon: BarChart3 },
  { path: '/alerts', label: 'Alertas', icon: ShieldAlert },
  { path: '/ai', label: 'Asistente Fiscal', icon: Brain }]
},
{
  label: 'GESTIÓN',
  items: [
  { path: '/companies', label: 'Empresas', icon: Building2 },
  { path: '/documents', label: 'Documentos', icon: FileText },
  { path: '/erp', label: 'Contabilidad', icon: ArrowUpDown }]
},
{
  label: 'OPERACIONES',
  items: [
  { path: '/crm', label: 'Clientes', icon: Handshake },
  { path: '/hr', label: 'RRHH', icon: Users },
  { path: '/operations', label: 'Proyectos', icon: Rocket }]
},
{
  label: 'PRO · ADVANCED INSIGHTS',
  isPro: true,
  items: [
  { path: '/predictive', label: 'Predicciones IA', icon: FlaskConical },
  { path: '/audit', label: 'Auditoría Fiscal', icon: Shield }]
},
{
  label: 'SISTEMA',
  items: [
  { path: '/integrations', label: 'Integraciones', icon: Plug },
  { path: '/subscriptions', label: 'Plan', icon: Crown },
  { path: '/privacy', label: 'Privacidad', icon: Lock },
  { path: '/about', label: 'Acerca de', icon: Info },
  { path: '/contact', label: 'Contacto', icon: Phone }]
}];


export default function Sidebar({ collapsed, setCollapsed }) {
  const location = useLocation();
  const { user } = useAuth();
  const { companies, activeCompany, switchCompany } = useCompany();

  return (
    <aside className={`flex flex-col bg-[#050505] transition-all duration-300 h-screen border-r border-[#D4AF37]/30 ${collapsed ? 'w-16' : 'w-64'}`}>
      {/* Logo */}
      <div className={`flex items-center justify-center py-5 px-3 border-b border-[#D4AF37]/30 ${collapsed ? '' : ''}`}>
        {!collapsed ?
        <img
          src="https://media.base44.com/images/public/69fce98d550c37301c73846e/e5cbe6eb2_logosinfondo2.png"
          alt="GEMAILLA IA"
          className="w-full max-w-[180px]"
          style={{ objectFit: 'contain' }} /> :

        <img
          src="https://media.base44.com/images/public/69fce98d550c37301c73846e/e5cbe6eb2_logosinfondo2.png"
          alt="GEMAILLA IA"
          className="w-10 h-10"
          style={{ objectFit: 'contain' }} />

        }
      </div>

      {/* Company Selector */}
      {!collapsed && activeCompany &&
      <div className="px-4 py-3 border-b border-[#D4AF37]/30">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors hover:bg-[#D4AF37]/10 text-xs border border-[#D4AF37]/20 bg-[#0B0B0B]">
                <Building2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <div className="flex-1 text-left min-w-0">
                  <p className="truncate text-xs font-medium text-[#F5F1E8]">{activeCompany.name}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 bg-[#0B0B0B] border-[#D4AF37]/30">
              {companies.map((c) =>
            <DropdownMenuItem key={c.id} onClick={() => switchCompany(c)} className="text-[#F5F1E8] hover:bg-[#D4AF37]/10 focus:bg-[#D4AF37]/10">
                  <Building2 className="w-3.5 h-3.5 mr-2 text-[#D4AF37]" />
                  {c.name}
                </DropdownMenuItem>
            )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      }

      {/* Navigation */}
      <nav className="flex-1 py-3 px-3 overflow-y-auto scrollbar-hide space-y-4">
        {navGroups.map((group) =>
        <div key={group.label}>
            {!collapsed && (
              group.isPro ? (
                <div className="flex items-center gap-1.5 px-3 mb-1 mt-1">
                  <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                  <p className="text-[9px] font-bold tracking-widest text-[#D4AF37] uppercase">{group.label}</p>
                </div>
              ) : (
                <p className="text-[9px] font-bold tracking-widest text-[#D4AF37]/50 px-3 mb-1 uppercase">{group.label}</p>
              )
            )}
            <div className={`space-y-0.5 ${group.isPro && !collapsed ? 'border border-[#D4AF37]/20 rounded-lg p-1 bg-[#D4AF37]/5' : ''}`}>
              {group.items.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all duration-200 ${
                  isActive ?
                  'bg-gradient-to-r from-[#D4AF37]/20 to-[#8A6A1F]/20 text-[#D4AF37] font-semibold border border-[#D4AF37]/30' :
                  'text-[#A7A7A7] hover:text-[#F5F1E8] hover:bg-[#D4AF37]/10'} ${
                  collapsed ? 'justify-center' : ''}`}
                  title={collapsed ? item.label : undefined}>
                  
                    <item.icon className="w-4 h-4 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>);

            })}
            </div>
          </div>
        )}
      </nav>

      {/* User section at bottom */}
      <div className="p-3 border-t border-[#D4AF37]/30 space-y-3">
        {/* Premium badge */}
        {!collapsed &&
        <div className="bg-gradient-to-r from-[#D4AF37]/20 to-[#8A6A1F]/20 border border-[#D4AF37]/30 rounded-lg p-2">
            <div className="flex items-center gap-2">
              <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
              <div>
                <p className="text-[10px] font-bold text-[#D4AF37]">Inteligencia Fiscal IA</p>
                <p className="text-[9px] text-[#A7A7A7]">Predicción · Riesgo · SAT</p>
              </div>
            </div>
          </div>
        }
        
        {/* User card */}
        <div className={`flex items-center gap-2 p-2 rounded-lg ${
        collapsed ? 'justify-center' : 'bg-[#0B0B0B] border border-[#D4AF37]/20'}`
        }>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#8A6A1F] text-[#050505] font-bold text-xs flex items-center justify-center shrink-0 shadow-lg">
            CM
          </div>
          {!collapsed &&
          <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#F5F1E8] truncate">Carlos Mendoza</p>
              <p className="text-[10px] text-[#A7A7A7]">Director General</p>
            </div>
          }
          {!collapsed &&
          <button
            onClick={() => base44.auth.logout()}
            className="p-1.5 rounded-lg transition-colors text-[#A7A7A7] hover:text-[#D4AF37] hover:bg-[#D4AF37]/10"
            title="Cerrar sesión">
            
              <LogOut className="w-3.5 h-3.5" />
            </button>
          }
        </div>
      </div>
    </aside>);

}