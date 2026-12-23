import React from 'react';
import { AnalyticsHub } from './components/analytics/AnalyticsHub';
import { AuditLogViewer } from './components/audit/AuditLogViewer';
import { CompatibilityLab } from './components/compatibility/CompatibilityLab';
import { OverviewDashboard } from './components/dashboard/OverviewDashboard';
import { EmergencyBoard } from './components/dispatch/EmergencyBoard';
import { SosModal } from './components/dispatch/SosModal';
import { DonorDirectory } from './components/donors/DonorDirectory';
import { InventoryManager } from './components/inventory/InventoryManager';
import { CommandPalette } from './components/layout/CommandPalette';
import { Sidebar } from './components/layout/Sidebar';
import { ToastContainer } from './components/layout/ToastContainer';
import { TopBar } from './components/layout/TopBar';
import { OrganExchangeBoard } from './components/organs/OrganExchangeBoard';
import { LifeLinkProvider, useLifeLink } from './context/LifeLinkContext';
import { useKeyboardShortcuts } from './hooks';

const AppContent: React.FC = () => {
  const { activeView, setCommandPaletteOpen, setSosModalOpen } = useLifeLink();

  useKeyboardShortcuts({
    onOpenCommandPalette: () => setCommandPaletteOpen(true),
    onOpenSosModal: () => setSosModalOpen(true),
    onEscape: () => {
      setCommandPaletteOpen(false);
      setSosModalOpen(false);
    },
  });

  const renderView = () => {
    switch (activeView) {
      case 'overview':
        return <OverviewDashboard />;
      case 'dispatch':
        return <EmergencyBoard />;
      case 'inventory':
        return <InventoryManager />;
      case 'donors':
        return <DonorDirectory />;
      case 'organs':
        return <OrganExchangeBoard />;
      case 'compatibility':
        return <CompatibilityLab />;
      case 'analytics':
        return <AnalyticsHub />;
      case 'audit':
        return <AuditLogViewer />;
      default:
        return <OverviewDashboard />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <TopBar />
        <main className="main-content">{renderView()}</main>
      </div>
      <SosModal />
      <CommandPalette />
      <ToastContainer />
    </div>
  );
};

export const App: React.FC = () => (
  <LifeLinkProvider>
    <AppContent />
  </LifeLinkProvider>
);

export default App;
