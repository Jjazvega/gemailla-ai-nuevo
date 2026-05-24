import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';

const CompanyContext = createContext(null);

export function CompanyProvider({ children }) {
  const { user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [activeCompany, setActiveCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [memberships, setMemberships] = useState([]);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      setCompanies([]);
      setActiveCompany(null);
      return;
    }
    loadCompanies();
  }, [user]);

  const loadCompanies = useCallback(async (preferredCompanyId = null) => {
    if (!user) return [];
    setLoading(true);
    try {
      const allMembers = await base44.entities.CompanyMember.list();
      const members = allMembers.filter(m => m.user_email === user.email && m.status === 'active');
      setMemberships(members);

      const companyIds = members.map(m => m.company_id).filter(Boolean);
      if (companyIds.length > 0) {
        const allCompanies = await base44.entities.Company.list('-created_date', 50);
        const validCompanies = allCompanies.filter(c => companyIds.includes(c.id));
        setCompanies(validCompanies);

        const savedId = localStorage.getItem('gemailla_active_company');
        const preferredId = preferredCompanyId || savedId;
        const preferredCompany = validCompanies.find(c => c.id === preferredId);
        const nextActiveCompany = preferredCompany || validCompanies[0] || null;

        setActiveCompany(nextActiveCompany);
        if (nextActiveCompany?.id) {
          localStorage.setItem('gemailla_active_company', nextActiveCompany.id);
        }

        return validCompanies;
      }

      setCompanies([]);
      setActiveCompany(null);
      localStorage.removeItem('gemailla_active_company');
      return [];
    } catch (error) {
      setCompanies([]);
      setActiveCompany(null);
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  const switchCompany = useCallback((company) => {
    if (!company?.id) return;
    setActiveCompany(company);
    localStorage.setItem('gemailla_active_company', company.id);
  }, []);

  const getUserRole = useCallback(() => {
    if (!activeCompany || !user) return null;
    const membership = memberships.find(m => m.company_id === activeCompany.id);
    return membership?.role || null;
  }, [activeCompany, user, memberships]);

  const contextValue = useMemo(() => ({
    companies, activeCompany, switchCompany, loading,
    memberships, getUserRole, reloadCompanies: loadCompanies,
  }), [companies, activeCompany, switchCompany, loading, memberships, getUserRole, loadCompanies]);

  return (
    <CompanyContext.Provider value={contextValue}>
      {children}
    </CompanyContext.Provider>
  );
}

export function useCompany() {
  const ctx = useContext(CompanyContext);
  if (!ctx) throw new Error('useCompany must be used within CompanyProvider');
  return ctx;
}