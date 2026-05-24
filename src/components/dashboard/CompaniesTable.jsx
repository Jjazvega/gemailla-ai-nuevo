import React, { useState, memo, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MoreVertical, Plus, FileText } from 'lucide-react';

const CompaniesTable = memo(function CompaniesTable({ companies = [], documents = [], transactions = [] }) {
  const [activeTab, setActiveTab] = useState('empresas');

  const riskByCompany = useMemo(() => {
    const map = {};
    documents.forEach(d => {
      if (d?.status === 'error') map[d.company_id] = 'Alto';
    });
    return map;
  }, [documents]);

  const getRiskLevel = (company) => riskByCompany[company?.id] || 'Bajo';

  const getStatus = (company) => {
    return company?.status === 'active' ? 'Activa' : 'Inactiva';
  };

  return (
    <div className="bg-gradient-to-br from-[#0B0B0B] to-[#0F0F0F] border border-[#D4AF37]/30 rounded-lg overflow-hidden shadow-sm min-w-0 w-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#D4AF37]/30 flex items-center justify-between bg-gradient-to-r from-[#0B0B0B] to-[#0F0F0F]">
        <div className="flex items-center gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('empresas')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              activeTab === 'empresas'
                ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30'
                : 'text-[#A7A7A7] hover:text-[#F5F1E8] hover:bg-[#D4AF37]/10'
            }`}
          >
            Empresas
          </button>
          <button
            onClick={() => setActiveTab('documentos')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              activeTab === 'documentos'
                ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30'
                : 'text-[#A7A7A7] hover:text-[#F5F1E8] hover:bg-[#D4AF37]/10'
            }`}
          >
            Documentos
          </button>
        </div>
        <Link
          to="/companies"
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#D4AF37] to-[#8A6A1F] hover:from-[#E5C14D] hover:to-[#D4AF37] text-[#050505] text-xs font-bold rounded-lg transition-all shadow-md hover:shadow-lg hover:shadow-[#D4AF37]/20 whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Nueva Empresa
        </Link>
      </div>

      {/* Content */}
      {activeTab === 'empresas' && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-max">
            <thead>
              <tr className="border-b border-[#D4AF37]/30 bg-[#0F0F0F]">
                <th className="px-5 py-3 text-left text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">Empresa</th>
                <th className="px-5 py-3 text-left text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">Sector</th>
                <th className="px-5 py-3 text-left text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">Estado</th>
                <th className="px-5 py-3 text-left text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">Riesgo</th>
                <th className="px-5 py-3 text-left text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">Último Análisis</th>
                <th className="px-5 py-3 text-left text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">Próxima Revisión</th>
                <th className="px-5 py-3 text-center text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D4AF37]/20">
              {(companies || []).slice(0, 5).map((company, idx) => {
                if (!company) return null;
                return (
                  <tr key={company.id} className="hover:bg-[#D4AF37]/5 transition-colors group">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#D4AF37]/25 to-[#8A6A1F]/25 flex items-center justify-center text-[#D4AF37] font-bold text-sm shadow-sm border border-[#D4AF37]/30 shrink-0">
                          {company.name?.charAt(0) || 'E'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#F5F1E8] text-sm truncate">{company.name || 'Empresa'}</p>
                          <p className="text-[10px] text-[#A7A7A7] mt-0.5 truncate">{company.rfc || `RFC-${idx}`}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-[10px] text-[#A7A7A7] whitespace-nowrap">{company.industry || '-'}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 whitespace-nowrap">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        {getStatus(company)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold border whitespace-nowrap ${
                        getRiskLevel(company) === 'Alto'
                          ? 'bg-red-500/20 text-red-400 border-red-500/30'
                          : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${getRiskLevel(company) === 'Alto' ? 'bg-red-400' : 'bg-emerald-400'}`} />
                        {getRiskLevel(company)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[10px] text-[#A7A7A7] whitespace-nowrap">Hoy, 09:15 AM</td>
                    <td className="px-5 py-3.5 text-[10px] text-[#A7A7A7] whitespace-nowrap">15/06/2025</td>
                    <td className="px-5 py-3.5 text-center">
                      <button className="p-2 rounded-lg hover:bg-[#D4AF37]/15 text-[#A7A7A7] hover:text-[#D4AF37] transition-all opacity-0 group-hover:opacity-100">
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'documentos' && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-max">
            <thead>
              <tr className="border-b border-[#D4AF37]/30 bg-[#0F0F0F]">
                <th className="px-6 py-4 text-left text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">Documento</th>
                <th className="px-6 py-4 text-left text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">Empresa</th>
                <th className="px-6 py-4 text-left text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">Tipo</th>
                <th className="px-6 py-4 text-left text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">Fecha</th>
                <th className="px-6 py-4 text-left text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D4AF37]/20">
              {(documents || []).slice(0, 5).map((doc) => {
                if (!doc) return null;
                const company = (companies || []).find(c => c?.id === doc?.company_id);
                return (
                  <tr key={doc.id} className="hover:bg-[#D4AF37]/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-[#D4AF37]/15 flex items-center justify-center border border-[#D4AF37]/30 shrink-0">
                          <FileText className="w-4 h-4 text-[#D4AF37]" />
                        </div>
                        <span className="font-medium text-[#F5F1E8] text-sm truncate max-w-[200px]">{doc.title || 'Documento'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[10px] text-[#A7A7A7] whitespace-nowrap">{company?.name || '-'}</td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] px-2.5 py-1.5 rounded-md bg-[#1A1A1A] text-[#A7A7A7] font-medium border border-[#D4AF37]/20 whitespace-nowrap">{doc.doc_type || 'otro'}</span>
                    </td>
                    <td className="px-6 py-4 text-[10px] text-[#A7A7A7] whitespace-nowrap">{doc.doc_date || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-semibold border whitespace-nowrap ${
                        doc.status === 'analyzed'
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                          : doc.status === 'error'
                          ? 'bg-red-500/20 text-red-400 border-red-500/30'
                          : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                      }`}>
                        {doc.status || 'pending'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="px-5 py-3 border-t border-[#D4AF37]/30 flex items-center justify-between text-[10px] text-[#A7A7A7]">
        <p className="whitespace-nowrap">Mostrando 1-{Math.min(5, activeTab === 'empresas' ? (companies || []).length : (documents || []).length)} de {activeTab === 'empresas' ? (companies || []).length : (documents || []).length} registros</p>
        <div className="flex gap-1.5 shrink-0">
          <button className="p-2 rounded-lg border border-[#D4AF37]/30 hover:border-[#D4AF37]/60 hover:text-[#D4AF37] transition-all">
            <span className="text-xs">←</span>
          </button>
          <button className="px-3 py-2 rounded-lg border border-[#D4AF37] bg-[#D4AF37]/20 text-[#D4AF37] font-bold text-xs">
            1
          </button>
          <button className="px-3 py-2 rounded-lg border border-[#D4AF37]/30 hover:border-[#D4AF37]/60 hover:text-[#D4AF37] transition-all text-xs">
            2
          </button>
          <button className="p-2 rounded-lg border border-[#D4AF37]/30 hover:border-[#D4AF37]/60 hover:text-[#D4AF37] transition-all">
            <span className="text-xs">→</span>
          </button>
        </div>
      </div>
    </div>
  );
});

export default CompaniesTable;