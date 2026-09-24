import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { BeekeeperDashboard } from './components/BeekeeperDashboard';
import { SmartHiveView } from './components/SmartHiveView';
import { AIInsightsView } from './components/AIInsightsView';
import { BatchManagement } from './components/BatchManagement';
import { ConsumerVerificationView } from './components/ConsumerVerificationView';
import { BlockchainLedgerView } from './components/BlockchainLedgerView';
import { AdminKvicDashboard } from './components/AdminKvicDashboard';
import { SystemHub } from './components/SystemHub';
import { AuthModal } from './components/AuthModal';
import { UserRole, Hive, HoneyBatch, AlertItem } from './types';
import { api } from './services/api';
import { LanguageProvider } from './i18n/LanguageContext';

export function AppContent() {
  const [currentTab, setCurrentTab] = useState<string>('landing');
  const [userRole, setUserRole] = useState<UserRole>('beekeeper');
  const [userName, setUserName] = useState<string>('Ramesh Patel');
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Core Data
  const [hives, setHives] = useState<Hive[]>([]);
  const [batches, setBatches] = useState<HoneyBatch[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [selectedHiveId, setSelectedHiveId] = useState<string>('h-01');
  const [verifyTargetBatchId, setVerifyTargetBatchId] = useState<string>('HC-2026-0001');
  const [blockchainTargetBatchId, setBlockchainTargetBatchId] = useState<string>('HC-2026-0001');
  const [isCreateBatchModalOpen, setIsCreateBatchModalOpen] = useState(false);

  // Initial Fetch & Fallback Mock data
  const loadCoreData = async () => {
    try {
      const [hivesRes, batchesRes, alertsRes] = await Promise.all([
        api.getHives(),
        api.getBatches(),
        api.getAlerts()
      ]);

      if (hivesRes?.hives) setHives(hivesRes.hives);
      if (batchesRes?.batches) setBatches(batchesRes.batches);
      if (alertsRes?.alerts) setAlerts(alertsRes.alerts);
    } catch (err) {
      console.warn('API fetch warning, using local fallback state', err);
    }
  };

  useEffect(() => {
    loadCoreData();
  }, []);

  const handleSelectHiveAndNavigate = (hiveId: string) => {
    setSelectedHiveId(hiveId);
    setCurrentTab('hives');
  };

  const handleVerifyBatchNav = (batchId: string) => {
    setVerifyTargetBatchId(batchId);
    setCurrentTab('verify');
  };

  const handleViewBlockchainNav = (batchId: string) => {
    setBlockchainTargetBatchId(batchId);
    setCurrentTab('blockchain');
  };

  const handleAuthSuccess = (role: UserRole, name: string) => {
    setUserRole(role);
    setUserName(name);
    if (role === 'kvic' || role === 'admin') {
      setCurrentTab('admin');
    } else if (role === 'consumer') {
      setCurrentTab('verify');
    } else {
      setCurrentTab('dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-honey-200 selection:text-honey-900 pb-16 sm:pb-0">
      
      {/* Universal Top & Mobile Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        userRole={userRole}
        setUserRole={setUserRole}
        userName={userName}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentTab === 'landing' && (
          <LandingPage
            onNavigate={(tab) => {
              if (tab === 'verify') {
                setUserRole('consumer');
              }
              setCurrentTab(tab);
            }}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}

        {currentTab === 'dashboard' && (
          <BeekeeperDashboard
            hives={hives}
            batches={batches}
            alerts={alerts}
            onNavigate={setCurrentTab}
            onSelectHive={handleSelectHiveAndNavigate}
            onCreateBatchModal={() => setIsCreateBatchModalOpen(true)}
          />
        )}

        {currentTab === 'hives' && (
          <SmartHiveView
            selectedHiveId={selectedHiveId}
            hives={hives}
            onSelectHive={setSelectedHiveId}
            onRefreshHives={loadCoreData}
          />
        )}

        {currentTab === 'batches' && (
          <BatchManagement
            batches={batches}
            hives={hives}
            onRefreshBatches={loadCoreData}
            onVerifyBatch={handleVerifyBatchNav}
            onViewBlockchain={handleViewBlockchainNav}
            isCreateModalOpen={isCreateBatchModalOpen}
            setIsCreateModalOpen={setIsCreateBatchModalOpen}
          />
        )}

        {currentTab === 'ai' && (
          <AIInsightsView
            hives={hives}
            selectedHiveId={selectedHiveId}
          />
        )}

        {currentTab === 'verify' && (
          <ConsumerVerificationView
            initialBatchId={verifyTargetBatchId}
            batches={batches}
            onViewBlockchainDetails={handleViewBlockchainNav}
          />
        )}

        {currentTab === 'blockchain' && (
          <BlockchainLedgerView
            initialBatchId={blockchainTargetBatchId}
            batches={batches}
            onBackToBatches={() => setCurrentTab('batches')}
          />
        )}

        {currentTab === 'admin' && (
          <AdminKvicDashboard
            alerts={alerts}
            onRefreshAlerts={loadCoreData}
            onViewBatch={handleVerifyBatchNav}
          />
        )}

        {currentTab === 'system' && (
          <SystemHub />
        )}
      </main>

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <span>Honey Chain</span>
            <span className="text-honey-600">Traceability Ecosystem</span>
            <span className="text-slate-400 font-normal">| Production Prototype v1.0</span>
          </div>
          <div className="text-slate-400 text-[11px]">
            Designed for KVIC, Rural Beekeepers & Global Organic Consumers
          </div>
        </div>
      </footer>

    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;
