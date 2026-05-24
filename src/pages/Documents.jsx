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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { FileText, Upload, Search, Eye, Brain, Loader2, Trash2, Filter, CheckCircle2, AlertCircle, Cpu } from 'lucide-react';
import ReportGenerator from '@/components/reports/ReportGenerator';
import { motion, AnimatePresence } from 'framer-motion';

const statusColors = {
  pending:     'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  processing:  'bg-blue-500/10 text-blue-400 border-blue-500/20',
  ocr:         'bg-blue-500/10 text-blue-400 border-blue-500/20',
  normalizing: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  analyzing:   'bg-orange-500/10 text-orange-400 border-orange-500/20',
  indexing:    'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  analyzed:    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  error:       'bg-red-500/10 text-red-400 border-red-500/20',
};

const statusLabels = {
  pending: 'Pendiente', processing: 'Procesando...', ocr: 'OCR', normalizing: 'Normalizando',
  analyzing: 'Analizando', indexing: 'Indexando', analyzed: 'Analizado', error: 'Error'
};

const IN_PROGRESS_STATUSES = new Set(['processing', 'ocr', 'normalizing', 'analyzing', 'indexing']);

const docTypeLabels = {
  factura: 'Factura', nota_credito: 'Nota de Crédito', recibo: 'Recibo', contrato: 'Contrato',
  estado_cuenta: 'Estado de Cuenta', declaración: 'Declaración', nómina: 'Nómina', otro: 'Otro'
};

export default function Documents() {
  const { activeCompany } = useCompany();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['documents', activeCompany?.id],
    queryFn: () => base44.entities.Document.filter({ company_id: activeCompany.id }, '-created_date'),
    enabled: !!activeCompany,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Document.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['documents'] }),
  });

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const ext = file.name.split('.').pop().toLowerCase();
    const validTypes = ['pdf', 'xml', 'png', 'jpg', 'jpeg'];
    if (!validTypes.includes(ext)) {
      toast({ title: 'Formato no soportado', description: 'Sube archivos PDF, XML o imágenes.', variant: 'destructive' });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: 'Archivo muy grande', description: 'El límite es 10MB.', variant: 'destructive' });
      return;
    }

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      const fileType = ext === 'xml' ? 'xml' : ext === 'pdf' ? 'pdf' : 'image';
      
      const doc = await base44.entities.Document.create({
        company_id: activeCompany.id,
        title: file.name,
        file_url,
        file_type: fileType,
        status: 'pending'
      });

      await logAction({
        companyId: activeCompany.id, userEmail: user.email, userName: user.full_name,
        action: 'document_upload', entityType: 'Document', entityId: doc.id, details: file.name
      });

      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast({ title: 'Documento subido', description: 'Ahora puedes analizarlo con IA.' });
    } catch (err) {
      toast({ title: 'Error al subir', description: err.message || 'Intenta nuevamente.', variant: 'destructive' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAnalyze = async (doc) => {
    setAnalyzing(doc.id);
    try {
      await base44.functions.invoke('processDocument', { doc_id: doc.id });
      await logAction({
        companyId: activeCompany.id, userEmail: user.email, userName: user.full_name,
        action: 'document_analyze', entityType: 'Document', entityId: doc.id, details: `Pipeline iniciado: ${doc.title}`
      });
      toast({ title: '⚙️ Análisis en proceso', description: 'El documento se está procesando en segundo plano.' });
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      // Poll until the document leaves the in-progress states
      const poll = setInterval(() => {
        queryClient.invalidateQueries({ queryKey: ['documents'] });
      }, 3000);
      // Stop polling after 5 minutes max
      setTimeout(() => clearInterval(poll), 5 * 60 * 1000);
    } catch (err) {
      toast({ title: 'Error al iniciar análisis', description: err.message || 'Intenta nuevamente.', variant: 'destructive' });
    } finally {
      setAnalyzing(null);
    }
  };

  const filtered = documents.filter(d => {
    const matchSearch = d.title?.toLowerCase().includes(search.toLowerCase()) || d.rfc_emisor?.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'all' || d.doc_type === filterType;
    return matchSearch && matchType;
  });

  if (!activeCompany) return <EmptyState icon={FileText} title="Selecciona una empresa" description="Necesitas una empresa activa para ver documentos." />;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Documentos"
        description="Sube, analiza y gestiona tus documentos fiscales."
        actions={
          <div className="flex items-center gap-3">
            <ReportGenerator company={activeCompany} transactions={[]} documents={documents} />
            <div className="relative">
              <input type="file" id="file-upload" className="hidden" accept=".pdf,.xml,.png,.jpg,.jpeg" onChange={handleUpload} />
              <Button
                onClick={() => document.getElementById('file-upload').click()}
                disabled={uploading}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                Subir Documento
              </Button>
            </div>
          </div>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar documentos..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 bg-card border-border" />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-44 bg-card border-border">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            {Object.entries(docTypeLabels).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Documents List */}
      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={FileText} title="Sin documentos" description="Sube tu primer documento para comenzar el análisis." />
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map(doc => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors"
              >
                <div className="p-2.5 rounded-lg bg-primary/10 shrink-0">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{doc.title}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <Badge variant="outline" className={`text-xs border ${statusColors[doc.status] || ''}`}>
                      {analyzing === doc.id && doc.status !== 'analyzed' && doc.status !== 'error'
                        ? <Loader2 className="w-3 h-3 animate-spin inline mr-1" />
                        : null}
                      {doc.pipeline_stage || statusLabels[doc.status] || doc.status}
                    </Badge>
                    {doc.doc_type && (
                      <Badge variant="outline" className="text-xs border-border">
                        {docTypeLabels[doc.doc_type] || doc.doc_type}
                      </Badge>
                    )}
                    {doc.total > 0 && <span className="text-xs text-muted-foreground">${doc.total.toLocaleString()} {doc.currency || 'MXN'}</span>}
                    {doc.doc_date && <span className="text-xs text-muted-foreground">{doc.doc_date}</span>}
                    {doc.financial_insights?.risk_level === 'alto' && (
                      <Badge variant="outline" className="text-xs border-red-500/30 text-red-400">
                        <AlertCircle className="w-3 h-3 mr-1" />Riesgo alto
                      </Badge>
                    )}
                    {doc.rag_chunks?.length > 0 && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Cpu className="w-3 h-3 text-cyan-400" />{doc.rag_chunks.length} chunks
                      </span>
                    )}
                    {doc.pipeline_error && (
                      <span className="text-xs text-red-400 truncate max-w-[200px]">{doc.pipeline_error}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {(doc.status === 'pending' || doc.status === 'error') && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAnalyze(doc)}
                      disabled={analyzing === doc.id}
                      className="border-primary/30 text-primary hover:bg-primary/10"
                    >
                      {analyzing === doc.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
                    </Button>
                  )}
                  {IN_PROGRESS_STATUSES.has(doc.status) && (
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  )}
                  <Button size="sm" variant="outline" onClick={() => setSelectedDoc(doc)} className="border-border">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => deleteMutation.mutate(doc.id)} className="border-border text-destructive hover:bg-destructive/10">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Document Detail Dialog */}
      <Dialog open={!!selectedDoc} onOpenChange={() => setSelectedDoc(null)}>
        <DialogContent className="max-w-2xl bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display">{selectedDoc?.title}</DialogTitle>
          </DialogHeader>
          {selectedDoc && (
            <div className="space-y-4 max-h-[70vh] overflow-y-auto">
              {selectedDoc.ai_summary && (
                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <p className="text-xs font-semibold text-primary mb-1">Resumen IA</p>
                  <p className="text-sm text-foreground">{selectedDoc.ai_summary}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                {selectedDoc.rfc_emisor && <div><p className="text-xs text-muted-foreground">RFC Emisor</p><p className="text-sm font-medium">{selectedDoc.rfc_emisor}</p></div>}
                {selectedDoc.rfc_receptor && <div><p className="text-xs text-muted-foreground">RFC Receptor</p><p className="text-sm font-medium">{selectedDoc.rfc_receptor}</p></div>}
                {selectedDoc.subtotal != null && <div><p className="text-xs text-muted-foreground">Subtotal</p><p className="text-sm font-medium">${selectedDoc.subtotal?.toLocaleString()}</p></div>}
                {selectedDoc.iva != null && <div><p className="text-xs text-muted-foreground">IVA</p><p className="text-sm font-medium">${selectedDoc.iva?.toLocaleString()}</p></div>}
                {selectedDoc.total != null && <div><p className="text-xs text-muted-foreground">Total</p><p className="text-sm font-bold text-primary">${selectedDoc.total?.toLocaleString()}</p></div>}
                {selectedDoc.doc_date && <div><p className="text-xs text-muted-foreground">Fecha</p><p className="text-sm font-medium">{selectedDoc.doc_date}</p></div>}
              </div>
              {selectedDoc.concepts?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-2">Conceptos</p>
                  <div className="space-y-2">
                    {selectedDoc.concepts.map((c, i) => (
                      <div key={i} className="flex justify-between items-center p-2 rounded-md bg-secondary text-sm">
                        <span className="flex-1">{c.description}</span>
                        <span className="text-muted-foreground">{c.quantity} x ${c.unit_price?.toLocaleString()}</span>
                        <span className="font-medium ml-4">${c.amount?.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {/* Financial Insights */}
              {selectedDoc.financial_insights && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Análisis Financiero</p>
                  {selectedDoc.financial_insights.risk_level && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Nivel de riesgo:</span>
                      <Badge variant="outline" className={`text-xs border ${
                        selectedDoc.financial_insights.risk_level === 'alto' ? 'border-red-500/30 text-red-400' :
                        selectedDoc.financial_insights.risk_level === 'medio' ? 'border-yellow-500/30 text-yellow-400' :
                        'border-emerald-500/30 text-emerald-400'
                      }`}>{selectedDoc.financial_insights.risk_level}</Badge>
                    </div>
                  )}
                  {selectedDoc.financial_insights.tax_implications && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Implicaciones fiscales</p>
                      <p className="text-sm text-foreground">{selectedDoc.financial_insights.tax_implications}</p>
                    </div>
                  )}
                  {selectedDoc.financial_insights.recommendations?.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Recomendaciones</p>
                      <ul className="space-y-1">
                        {selectedDoc.financial_insights.recommendations.map((r, i) => (
                          <li key={i} className="text-sm text-foreground flex gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />{r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {selectedDoc.financial_insights.anomalies?.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Anomalías detectadas</p>
                      <ul className="space-y-1">
                        {selectedDoc.financial_insights.anomalies.map((a, i) => (
                          <li key={i} className="text-sm text-red-400 flex gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />{a}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {selectedDoc.tags?.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {selectedDoc.tags.map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs border-primary/30 text-primary">{tag}</Badge>
                  ))}
                </div>
              )}
              {selectedDoc.file_url && (
                <a href={selectedDoc.file_url} target="_blank" rel="noopener noreferrer" className="inline-block text-sm text-primary hover:underline">
                  Ver archivo original →
                </a>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}