import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCompany } from '@/lib/companyContext';
import { useAuth } from '@/lib/AuthContext';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import { logAction } from '@/lib/auditLogger';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import {
  ShieldAlert, AlertTriangle, Info, CheckCircle2, XCircle,
  MessageSquare, UserCheck, Search, Loader2,
  Clock, Flame, Plus
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';

const severityConfig = {
  critica: { label: 'Crítica', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', icon: Flame },
  alta:    { label: 'Alta',    color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', icon: AlertTriangle },
  media:   { label: 'Media',  color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', icon: Info },
  baja:    { label: 'Baja',   color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', icon: Info },
};

const statusConfig = {
  abierta:      { label: 'Abierta',      color: 'text-red-400',     bg: 'bg-red-500/10' },
  en_revision:  { label: 'En revisión',  color: 'text-yellow-400',  bg: 'bg-yellow-500/10' },
  resuelta:     { label: 'Resuelta',     color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  cerrada:      { label: 'Cerrada',      color: 'text-muted-foreground', bg: 'bg-muted/30' },
};

const categoryLabels = {
  fiscal: 'Fiscal', documental: 'Documental', financiero: 'Financiero',
  cumplimiento: 'Cumplimiento', sistema: 'Sistema'
};

export default function Alerts() {
  const { activeCompany } = useCompany();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterStatus, setFilterStatus] = useState('abierta');
  const [filterCategory, setFilterCategory] = useState('all');
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newAlert, setNewAlert] = useState({ title: '', description: '', severity: 'media', category: 'fiscal' });

  const { data: alerts = [], isLoading } = useQuery({
    queryKey: ['alerts', activeCompany?.id],
    queryFn: () => base44.entities.Alert.filter({ company_id: activeCompany.id }, '-created_date', 200),
    enabled: !!activeCompany,
    refetchInterval: 30000,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Alert.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    }
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Alert.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      setShowCreate(false);
      setNewAlert({ title: '', description: '', severity: 'media', category: 'fiscal' });
      toast({ title: 'Alerta creada' });
    }
  });

  const handleStatusChange = async (alert, newStatus) => {
    const update = { status: newStatus };
    if (newStatus === 'resuelta') {
      update.resolved_by = user.email;
      update.resolved_at = new Date().toISOString();
    }
    updateMutation.mutate({ id: alert.id, data: update });
    if (selectedAlert?.id === alert.id) setSelectedAlert({ ...alert, ...update });
    toast({ title: `Alerta ${statusConfig[newStatus]?.label?.toLowerCase()}` });
    await logAction({
      companyId: activeCompany.id, userEmail: user.email, userName: user.full_name,
      action: 'audit_run', entityType: 'Alert', entityId: alert.id,
      details: `Alerta "${alert.title}" → ${newStatus}`
    });
  };

  const handleAssign = (alert) => {
    updateMutation.mutate({ id: alert.id, data: { assigned_to: user.email, status: 'en_revision' } });
    if (selectedAlert?.id === alert.id) setSelectedAlert({ ...alert, assigned_to: user.email, status: 'en_revision' });
    toast({ title: 'Alerta asignada a ti' });
  };

  const handleComment = () => {
    if (!commentText.trim() || !selectedAlert) return;
    const comments = [
      ...(selectedAlert.comments || []),
      { user_email: user.email, user_name: user.full_name || user.email, text: commentText.trim(), created_at: new Date().toISOString() }
    ];
    updateMutation.mutate({ id: selectedAlert.id, data: { comments } });
    setSelectedAlert({ ...selectedAlert, comments });
    setCommentText('');
  };

  const filtered = alerts.filter(a => {
    const matchSearch = !search || a.title?.toLowerCase().includes(search.toLowerCase()) || a.description?.toLowerCase().includes(search.toLowerCase());
    const matchSeverity = filterSeverity === 'all' || a.severity === filterSeverity;
    const matchStatus = filterStatus === 'all' || a.status === filterStatus;
    const matchCat = filterCategory === 'all' || a.category === filterCategory;
    return matchSearch && matchSeverity && matchStatus && matchCat;
  });

  const openCount = alerts.filter(a => a.status === 'abierta').length;
  const criticalCount = alerts.filter(a => a.severity === 'critica' && a.status === 'abierta').length;

  if (!activeCompany) return <EmptyState icon={ShieldAlert} title="Selecciona una empresa" description="Necesitas una empresa activa." />;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Centro de Alertas"
        description="Alertas accionables generadas por el motor IA y el sistema."
        actions={
          <div className="flex items-center gap-3">
            {openCount > 0 && (
              <span className="text-xs px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 font-semibold">
                {openCount} abiertas · {criticalCount} críticas
              </span>
            )}
            <Button onClick={() => setShowCreate(true)} className="bg-primary text-primary-foreground hover:bg-primary/90" size="sm">
              <Plus className="w-4 h-4 mr-1" /> Nueva alerta
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar alertas..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 bg-card border-border" />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-36 bg-card border-border"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            {Object.entries(statusConfig).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterSeverity} onValueChange={setFilterSeverity}>
          <SelectTrigger className="w-36 bg-card border-border"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toda severidad</SelectItem>
            {Object.entries(severityConfig).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-36 bg-card border-border"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            {Object.entries(categoryLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Alerts List */}
      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={ShieldAlert} title="Sin alertas" description="No hay alertas que coincidan con los filtros." />
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {filtered.map(alert => {
              const sev = severityConfig[alert.severity] || severityConfig.media;
              const sta = statusConfig[alert.status] || statusConfig.abierta;
              const SevIcon = sev.icon;
              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className={`p-4 rounded-xl border ${sev.border} bg-card hover:bg-card/80 transition-colors cursor-pointer`}
                  onClick={() => setSelectedAlert(alert)}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-lg ${sev.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                      <SevIcon className={`w-4 h-4 ${sev.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-sm font-semibold text-foreground">{alert.title}</span>
                        <Badge variant="outline" className={`text-xs border-0 ${sev.bg} ${sev.color}`}>{sev.label}</Badge>
                        <Badge variant="outline" className={`text-xs border-0 ${sta.bg} ${sta.color}`}>{sta.label}</Badge>
                        {alert.category && <Badge variant="outline" className="text-xs border-border">{categoryLabels[alert.category] || alert.category}</Badge>}
                      </div>
                      {alert.description && <p className="text-xs text-muted-foreground line-clamp-2">{alert.description}</p>}
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{alert.created_date ? format(new Date(alert.created_date), 'dd MMM HH:mm', { locale: es }) : ''}</span>
                        {alert.assigned_to && <span className="flex items-center gap-1"><UserCheck className="w-3 h-3" />{alert.assigned_to}</span>}
                        {alert.comments?.length > 0 && <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" />{alert.comments.length}</span>}
                      </div>
                    </div>
                    {/* Quick actions */}
                    <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                      {alert.status === 'abierta' && (
                        <Button size="sm" variant="outline" className="h-7 text-xs border-border" onClick={() => handleAssign(alert)}>
                          <UserCheck className="w-3 h-3 mr-1" />Asignar
                        </Button>
                      )}
                      {(alert.status === 'abierta' || alert.status === 'en_revision') && (
                        <Button size="sm" variant="outline" className="h-7 text-xs border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10" onClick={() => handleStatusChange(alert, 'resuelta')}>
                          <CheckCircle2 className="w-3 h-3 mr-1" />Resolver
                        </Button>
                      )}
                      {alert.status !== 'cerrada' && (
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground" onClick={() => handleStatusChange(alert, 'cerrada')}>
                          <XCircle className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Alert Detail Dialog */}
      <Dialog open={!!selectedAlert} onOpenChange={() => setSelectedAlert(null)}>
        <DialogContent className="max-w-2xl bg-card border-border">
          {selectedAlert && (() => {
            const sev = severityConfig[selectedAlert.severity] || severityConfig.media;
            const sta = statusConfig[selectedAlert.status] || statusConfig.abierta;
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 font-display text-base">
                    <span className={`text-xs px-2 py-0.5 rounded ${sev.bg} ${sev.color} font-semibold`}>{sev.label}</span>
                    {selectedAlert.title}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 max-h-[65vh] overflow-y-auto">
                  {/* Status + Meta */}
                  <div className="flex flex-wrap gap-2 items-center">
                    <Badge variant="outline" className={`border-0 ${sta.bg} ${sta.color}`}>{sta.label}</Badge>
                    {selectedAlert.category && <Badge variant="outline" className="border-border">{categoryLabels[selectedAlert.category]}</Badge>}
                    {selectedAlert.source && <Badge variant="outline" className="border-border text-muted-foreground">{selectedAlert.source}</Badge>}
                    {selectedAlert.assigned_to && <span className="text-xs text-muted-foreground flex items-center gap-1"><UserCheck className="w-3 h-3" />Asignada a: {selectedAlert.assigned_to}</span>}
                  </div>

                  {/* Description */}
                  <div className="p-3 rounded-lg bg-secondary border border-border">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{selectedAlert.description || 'Sin descripción.'}</p>
                  </div>

                  {/* Meta */}
                  {(selectedAlert.entity_type || selectedAlert.metadata) && (
                    <div className="text-xs text-muted-foreground space-y-1">
                      {selectedAlert.entity_type && <p>Entidad: {selectedAlert.entity_type} · {selectedAlert.entity_id}</p>}
                      {selectedAlert.resolved_at && <p>Resuelta: {format(new Date(selectedAlert.resolved_at), 'dd MMM yyyy HH:mm', { locale: es })} por {selectedAlert.resolved_by}</p>}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {selectedAlert.status === 'abierta' && (
                      <Button size="sm" variant="outline" className="border-border" onClick={() => handleAssign(selectedAlert)}>
                        <UserCheck className="w-4 h-4 mr-1.5" />Asignarme
                      </Button>
                    )}
                    {(selectedAlert.status === 'abierta' || selectedAlert.status === 'en_revision') && (
                      <Button size="sm" variant="outline" className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10" onClick={() => handleStatusChange(selectedAlert, 'resuelta')}>
                        <CheckCircle2 className="w-4 h-4 mr-1.5" />Marcar resuelta
                      </Button>
                    )}
                    {selectedAlert.status === 'abierta' && (
                      <Button size="sm" variant="outline" className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10" onClick={() => handleStatusChange(selectedAlert, 'en_revision')}>
                        <Clock className="w-4 h-4 mr-1.5" />En revisión
                      </Button>
                    )}
                    {selectedAlert.status !== 'cerrada' && (
                      <Button size="sm" variant="outline" className="border-border text-muted-foreground" onClick={() => handleStatusChange(selectedAlert, 'cerrada')}>
                        <XCircle className="w-4 h-4 mr-1.5" />Cerrar
                      </Button>
                    )}
                  </div>

                  {/* Comments */}
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Comentarios ({selectedAlert.comments?.length || 0})</p>
                    <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                      {(selectedAlert.comments || []).length === 0 ? (
                        <p className="text-xs text-muted-foreground italic">Sin comentarios aún.</p>
                      ) : (selectedAlert.comments || []).map((c, i) => (
                        <div key={i} className="p-2.5 rounded-lg bg-secondary text-xs">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-foreground">{c.user_name || c.user_email}</span>
                            <span className="text-muted-foreground">{c.created_at ? format(new Date(c.created_at), 'dd MMM HH:mm', { locale: es }) : ''}</span>
                          </div>
                          <p className="text-muted-foreground">{c.text}</p>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Textarea
                        placeholder="Agregar comentario..."
                        value={commentText}
                        onChange={e => setCommentText(e.target.value)}
                        className="bg-secondary border-border text-sm min-h-[60px] resize-none"
                        onKeyDown={e => { if (e.key === 'Enter' && e.metaKey) handleComment(); }}
                      />
                      <Button onClick={handleComment} disabled={!commentText.trim()} size="sm" className="bg-primary text-primary-foreground self-end">
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Create Alert Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="bg-card border-border">
          <DialogHeader><DialogTitle className="font-display">Nueva Alerta Manual</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Título de la alerta *" value={newAlert.title} onChange={e => setNewAlert({ ...newAlert, title: e.target.value })} className="bg-secondary border-border" />
            <Textarea placeholder="Descripción..." value={newAlert.description} onChange={e => setNewAlert({ ...newAlert, description: e.target.value })} className="bg-secondary border-border min-h-[80px] resize-none" />
            <div className="grid grid-cols-2 gap-3">
              <Select value={newAlert.severity} onValueChange={v => setNewAlert({ ...newAlert, severity: v })}>
                <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Severidad" /></SelectTrigger>
                <SelectContent>
                  {Object.entries(severityConfig).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={newAlert.category} onValueChange={v => setNewAlert({ ...newAlert, category: v })}>
                <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Categoría" /></SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="mt-2">
            <Button variant="outline" onClick={() => setShowCreate(false)} className="border-border">Cancelar</Button>
            <Button onClick={() => createMutation.mutate({ ...newAlert, company_id: activeCompany.id, source: 'manual', status: 'abierta' })} disabled={!newAlert.title || createMutation.isPending} className="bg-primary text-primary-foreground">
              {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Crear
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}