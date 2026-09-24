import React from 'react';
import { 
  Hexagon, 
  LayoutDashboard, 
  Cpu, 
  Boxes, 
  Sparkles, 
  QrCode, 
  ShieldCheck, 
  Building2, 
  User, 
  LogOut, 
  Activity,
  Menu,
  X,
  Terminal
} from 'lucide-react';
import { UserRole } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageSelector } from './LanguageSelector';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  userName: string;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  userRole,
  setUserRole,
  userName,
  onOpenAuth
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const { t } = useLanguage();

  const navItems = [
    { id: 'landing', label: t('nav.home', 'Home'), icon: Hexagon, roles: ['consumer', 'beekeeper', 'admin', 'kvic'] },
    { id: 'dashboard', label: t('nav.dashboard', 'Dashboard'), icon: LayoutDashboard, roles: ['beekeeper', 'admin', 'kvic'] },
    { id: 'hives', label: t('nav.hives', 'Smart Hives'), icon: Cpu, roles: ['beekeeper', 'admin', 'kvic'] },
    { id: 'batches', label: t('nav.batches', 'Batches'), icon: Boxes, roles: ['beekeeper', 'admin', 'kvic'] },
    { id: 'ai', label: t('nav.ai', 'AI Insights'), icon: Sparkles, roles: ['beekeeper', 'admin', 'kvic'] },
    { id: 'verify', label: t('nav.verify', 'Verify Honey'), icon: QrCode, roles: ['consumer', 'beekeeper', 'admin', 'kvic'] },
    { id: 'admin', label: t('nav.admin', 'KVIC Admin'), icon: Building2, roles: ['admin', 'kvic'] },
    { id: 'system', label: t('nav.system', 'System Hub'), icon: Terminal, roles: ['consumer', 'beekeeper', 'admin', 'kvic'] },
  ];

  const visibleNav = navItems.filter(item => item.roles.includes(userRole));

  return (
    <>
      {/* Top Demo Notification Bar */}
      <div className="bg-gradient-to-r from-amber-600 via-honey-600 to-amber-700 text-white text-sm py-2 px-4 text-center font-semibold shadow-sm flex items-center justify-center gap-2.5">
        <span className="bg-white/20 text-white px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider">
          {t('nav.live_prototype', 'Live Prototype')}
        </span>
        <span>
          {t('nav.tagline', 'Honey Chain Ecosystem: Blockchain + AI + IoT Smart Beekeeping Architecture')}
        </span>
        <span className="hidden md:inline text-amber-200">|</span>
        <span className="hidden md:inline text-amber-100 text-xs">
          Simulated Testnet & Hardware Telemetry Enabled
        </span>
      </div>

      {/* Main Desktop Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Logo */}
            <div 
              onClick={() => setCurrentTab('landing')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-honey-500 to-amber-600 text-white shadow-md shadow-honey-500/25 group-hover:scale-105 transition-transform duration-200">
                <Hexagon className="w-7 h-7 fill-white/20 stroke-[2.2]" />
                <span className="absolute text-sm font-black tracking-tighter">HC</span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-2xl font-black tracking-tight text-slate-900">Honey</span>
                  <span className="text-2xl font-black tracking-tight text-honey-600">Chain</span>
                </div>
                <p className="text-xs text-slate-500 font-bold tracking-wide uppercase -mt-0.5">
                  Smart Traceability
                </p>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1.5">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentTab(item.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-base font-bold transition-all duration-150 ${
                      isActive
                        ? 'bg-honey-100 text-honey-900 shadow-xs'
                        : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-honey-600' : 'text-slate-500'}`} />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: Language Selector, Role Switcher & User Profile */}
            <div className="hidden sm:flex items-center gap-3">
              
              {/* Language Selector Dropdown */}
              <LanguageSelector />

              {/* Role Preset Quick Switcher */}
              <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200 text-sm">
                <button
                  onClick={() => setUserRole('beekeeper')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    userRole === 'beekeeper'
                      ? 'bg-white text-honey-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Switch to Beekeeper Role"
                >
                  {t('nav.role.beekeeper', 'Beekeeper')}
                </button>
                <button
                  onClick={() => setUserRole('kvic')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    userRole === 'kvic' || userRole === 'admin'
                      ? 'bg-white text-emerald-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Switch to KVIC Admin Role"
                >
                  {t('nav.role.kvic', 'KVIC Admin')}
                </button>
                <button
                  onClick={() => {
                    setUserRole('consumer');
                    setCurrentTab('verify');
                  }}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    userRole === 'consumer'
                      ? 'bg-white text-blue-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Switch to Consumer Verification"
                >
                  {t('nav.role.consumer', 'Consumer')}
                </button>
              </div>

              {/* User Account / Auth Trigger */}
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-2.5 pl-3.5 pr-4 py-2 rounded-full border border-slate-200 bg-white hover:border-honey-300 hover:bg-honey-50/50 transition-all text-sm font-bold text-slate-800 shadow-2xs"
              >
                <div className="w-8 h-8 rounded-full bg-honey-100 text-honey-800 flex items-center justify-center font-black text-sm">
                  {userName.charAt(0)}
                </div>
                <span className="truncate max-w-[120px]">{userName}</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-4 space-y-3">
            {/* Mobile Language Selector Pills */}
            <div className="py-2 border-b border-slate-100 flex justify-center">
              <LanguageSelector variant="pills" />
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl mb-3 text-xs text-center font-bold">
              <button
                onClick={() => { setUserRole('beekeeper'); setMobileMenuOpen(false); }}
                className={`py-2 rounded-lg font-bold ${userRole === 'beekeeper' ? 'bg-white shadow-xs text-honey-900' : 'text-slate-600'}`}
              >
                {t('nav.role.beekeeper', 'Beekeeper')}
              </button>
              <button
                onClick={() => { setUserRole('kvic'); setMobileMenuOpen(false); }}
                className={`py-2 rounded-lg font-bold ${userRole === 'kvic' ? 'bg-white shadow-xs text-emerald-900' : 'text-slate-600'}`}
              >
                {t('nav.role.kvic', 'Admin')}
              </button>
              <button
                onClick={() => { setUserRole('consumer'); setCurrentTab('verify'); setMobileMenuOpen(false); }}
                className={`py-2 rounded-lg font-bold ${userRole === 'consumer' ? 'bg-white shadow-xs text-blue-900' : 'text-slate-600'}`}
              >
                {t('nav.role.consumer', 'Consumer')}
              </button>
            </div>

            {visibleNav.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-honey-50 text-honey-800 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-honey-600' : 'text-slate-500'}`} />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar (Section 22: Home | Hives | Batches | AI | Profile) */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex justify-around shadow-lg">
        <button
          onClick={() => setCurrentTab('landing')}
          className={`flex flex-col items-center py-1 px-2 text-[10px] font-medium ${
            currentTab === 'landing' ? 'text-honey-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Hexagon className="w-5 h-5 mb-0.5" />
          Home
        </button>
        <button
          onClick={() => setCurrentTab('hives')}
          className={`flex flex-col items-center py-1 px-2 text-[10px] font-medium ${
            currentTab === 'hives' ? 'text-honey-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Cpu className="w-5 h-5 mb-0.5" />
          Hives
        </button>
        <button
          onClick={() => setCurrentTab('batches')}
          className={`flex flex-col items-center py-1 px-2 text-[10px] font-medium ${
            currentTab === 'batches' ? 'text-honey-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Boxes className="w-5 h-5 mb-0.5" />
          Batches
        </button>
        <button
          onClick={() => setCurrentTab('ai')}
          className={`flex flex-col items-center py-1 px-2 text-[10px] font-medium ${
            currentTab === 'ai' ? 'text-honey-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Sparkles className="w-5 h-5 mb-0.5" />
          AI
        </button>
        <button
          onClick={() => setCurrentTab('verify')}
          className={`flex flex-col items-center py-1 px-2 text-[10px] font-medium ${
            currentTab === 'verify' ? 'text-honey-600 font-bold' : 'text-slate-500'
          }`}
        >
          <QrCode className="w-5 h-5 mb-0.5" />
          Verify
        </button>
      </nav>
    </>
  );
};
