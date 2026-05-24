import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileHeader from './MobileHeader';
import { CompanyProvider } from '@/lib/companyContext';
import OnboardingModal from '@/components/onboarding/OnboardingModal';
import PrivacyBanner from '@/components/shared/PrivacyBanner';

export default function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <CompanyProvider>
      <OnboardingModal />
      <PrivacyBanner />
      <div className="flex min-h-screen bg-background overflow-hidden max-w-[100vw]">
        {/* Desktop Sidebar */}
        <div className="hidden md:block sticky top-0 h-screen shrink-0">
          <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
        </div>
        {/* Mobile Header + Modules Bar */}
        <MobileHeader />
        <main className={`flex-1 min-w-0 overflow-hidden min-h-screen transition-all duration-300 pt-24 md:pt-0 ${sidebarCollapsed ? 'md:ml-0' : 'md:ml-0'}`}>
          <div className="p-4 md:p-6 lg:p-8 w-full min-w-0 overflow-hidden">
            <Outlet />
          </div>
        </main>
      </div>
    </CompanyProvider>
  );
}