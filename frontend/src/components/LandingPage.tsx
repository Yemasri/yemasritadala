import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Cpu, 
  Sparkles, 
  QrCode, 
  ArrowRight, 
  CheckCircle2, 
  Boxes, 
  Smartphone, 
  TrendingUp, 
  Users, 
  Flame, 
  Database,
  ExternalLink,
  Award,
  X,
  Printer,
  Copy,
  Check
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { api, getPhoneScannableVerifyUrl } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

interface LandingPageProps {
  onNavigate: (tab: string) => void;
  onOpenAuth: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, onOpenAuth }) => {
  const { t } = useLanguage();
  const [showSampleQRModal, setShowSampleQRModal] = useState(false);
  const [lanIp, setLanIp] = useState('192.168.224.252');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.getNetworkInfo().then(info => {
      if (info?.public_url) {
        setLanIp(info.public_url);
      } else if (info?.local_ip) {
        setLanIp(info.local_ip);
      }
    }).catch(err => console.warn(err));
  }, []);
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/40 via-white to-slate-50">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        {/* Ambient subtle honey hex background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-r from-honey-200/30 via-amber-300/20 to-agri-200/20 blur-3xl -z-10 pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-honey-100/90 border border-honey-300 text-honey-950 text-sm font-bold shadow-xs">
                <span className="flex h-2.5 w-2.5 rounded-full bg-honey-600 animate-ping" />
                <span>{t('hero.badge', 'Next-Gen Beekeeping & Authenticity Protocol')}</span>
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-slate-900 tracking-tight leading-[1.12]">
                {t('hero.title_p1', 'Trust Every Drop.')} <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-honey-600 via-amber-600 to-amber-700 bg-clip-text text-transparent">
                  {t('hero.title_p2', 'Trace Every Batch.')}
                </span>
              </h1>

              <p className="text-xl sm:text-2xl text-slate-700 max-w-2xl font-medium leading-relaxed mx-auto lg:mx-0">
                {t('hero.subtitle', 'Honey Chain connects beekeepers, technology and consumers through blockchain-powered traceability, smart hive monitoring and AI-driven insights.')}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-3">
                <button
                  onClick={() => onNavigate('verify')}
                  className="px-7 py-4 rounded-2xl bg-gradient-to-r from-honey-600 to-amber-600 hover:from-honey-700 hover:to-amber-700 text-white font-extrabold text-base sm:text-lg shadow-lg shadow-honey-500/30 hover:shadow-honey-500/40 hover:-translate-y-0.5 transition-all flex items-center gap-2.5"
                >
                  <QrCode className="w-6 h-6" />
                  {t('hero.btn.verify', 'Verify Honey')}
                  <ArrowRight className="w-5 h-5 ml-1" />
                </button>

                <button
                  onClick={() => setShowSampleQRModal(true)}
                  className="px-6 py-4 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold text-base sm:text-lg border-2 border-amber-300 shadow-sm hover:-translate-y-0.5 transition-all flex items-center gap-2.5"
                >
                  <Smartphone className="w-5 h-5 text-amber-800" />
                  {t('hero.btn.scan_qr', 'Scan Bottle QR Tag')}
                </button>

                <button
                  onClick={onOpenAuth}
                  className="px-6 py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-extrabold text-base sm:text-lg border border-slate-300/90 shadow-sm hover:border-slate-400 hover:-translate-y-0.5 transition-all flex items-center gap-2"
                >
                  {t('hero.btn.login', 'Beekeeper Login')}
                </button>

                <a
                  href="#how-it-works"
                  className="px-4 py-4 text-base font-bold text-slate-600 hover:text-honey-700 transition-colors flex items-center gap-1.5"
                >
                  {t('hero.btn.explore', 'Explore How It Works ↓')}
                </a>
              </div>

              {/* Trust markers */}
              <div className="pt-7 border-t border-slate-200/80 flex flex-wrap items-center justify-center lg:justify-start gap-7 text-sm text-slate-600 font-bold">
                <span className="flex items-center gap-2 text-emerald-800">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  {t('hero.trust.kvic', 'KVIC Standard Compliant')}
                </span>
                <span className="flex items-center gap-2 text-slate-800">
                  <Database className="w-5 h-5 text-honey-600" />
                  {t('hero.trust.blockchain', 'EVM Cryptographic Hashes')}
                </span>
                <span className="flex items-center gap-2 text-slate-800">
                  <Cpu className="w-5 h-5 text-amber-600" />
                  {t('hero.trust.iot', 'ESP32 Real-Time Ingestion')}
                </span>
              </div>
            </div>

            {/* Right Interactive Visual: Connected Ecosystem */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-lg aspect-square bg-gradient-to-tr from-amber-100/60 to-honey-100/40 rounded-3xl p-6 border-2 border-honey-200 shadow-2xl shadow-honey-500/10 backdrop-blur-sm flex flex-col justify-between overflow-hidden">
                
                {/* Floating Badge Top */}
                <div className="flex items-center justify-between">
                  <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-honey-200 shadow-xs flex items-center gap-2 text-xs font-bold text-slate-800">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    IoT Hive H-001 Live (31.5°C)
                  </div>
                  <button 
                    onClick={() => setShowSampleQRModal(true)}
                    className="bg-honey-500 hover:bg-honey-600 text-white px-3 py-1 rounded-full text-xs font-black transition-transform hover:scale-105 cursor-pointer shadow-sm"
                    title="Click to view QR code"
                  >
                    Batch HC-2026-0001 🔍
                  </button>
                </div>

                {/* Central Honey Bottle with Animated Connections */}
                <div className="relative my-auto flex items-center justify-center">
                  {/* Circular Orbit rings */}
                  <div className="absolute w-72 h-72 rounded-full border-2 border-dashed border-honey-300/70 animate-spin" style={{ animationDuration: '40s' }} />
                  <div className="absolute w-52 h-52 rounded-full border border-honey-300/40" />
                  
                  {/* Central Product Jar Mockup with REAL SCANNABLE QR CODE */}
                  <div 
                    onClick={() => setShowSampleQRModal(true)}
                    role="button"
                    tabIndex={0}
                    className="relative z-10 w-40 h-56 bg-gradient-to-b from-amber-200 via-honey-400 to-amber-500 rounded-3xl p-3 shadow-2xl border-4 border-white flex flex-col justify-between items-center text-center cursor-pointer hover:scale-105 transition-all group ring-4 ring-honey-400/30 hover:ring-honey-500/60"
                    title="Point your phone camera right here to scan this QR code!"
                  >
                    <div className="w-14 h-3.5 bg-amber-800 rounded-full shadow-inner" />
                    
                    {/* Bottle Label with Real Scannable QR Code */}
                    <div className="bg-white rounded-2xl p-2 w-full shadow-md group-hover:bg-amber-50/50 transition-colors border border-amber-200 flex flex-col items-center">
                      <div className="p-1 bg-white rounded-lg shadow-2xs">
                        <QRCodeSVG
                          value={getPhoneScannableVerifyUrl('HC-2026-0001', lanIp)}
                          size={80}
                          level="H"
                          includeMargin={true}
                        />
                      </div>
                      <p className="text-[10px] font-black text-slate-900 mt-1 uppercase tracking-tight">Honey Chain</p>
                      <span className="text-[8px] font-black text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full border border-emerald-300">
                        SCAN WITH PHONE 📱
                      </span>
                    </div>

                    <div className="text-[10px] font-black text-amber-950">Warangal Flora 500g</div>
                    
                    <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-extrabold px-3 py-1 rounded-full shadow-lg whitespace-nowrap group-hover:bg-honey-600 transition-colors">
                      👆 Click or Scan with Phone
                    </span>
                  </div>

                  {/* Connected Node 1: Smart Beehive */}
                  <div className="absolute -top-4 left-4 bg-white px-3 py-2 rounded-xl shadow-md border border-slate-200 text-left animate-float">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <Cpu className="w-4 h-4 text-honey-600" />
                      Smart Hive
                    </div>
                    <p className="text-[10px] text-slate-500">Weight: 38.7 kg</p>
                  </div>

                  {/* Connected Node 2: Blockchain */}
                  <div className="absolute -top-4 right-4 bg-white px-3 py-2 rounded-xl shadow-md border border-slate-200 text-left">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      Blockchain
                    </div>
                    <p className="text-[10px] text-slate-500">Block #19842104</p>
                  </div>

                  {/* Connected Node 3: AI Insights */}
                  <div className="absolute -bottom-4 left-4 bg-white px-3 py-2 rounded-xl shadow-md border border-slate-200 text-left">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      AI Health
                    </div>
                    <p className="text-[10px] text-emerald-600 font-bold">87/100 Healthy</p>
                  </div>

                  {/* Connected Node 4: Consumer Mobile */}
                  <div className="absolute -bottom-4 right-4 bg-white px-3 py-2 rounded-xl shadow-md border border-slate-200 text-left animate-float" style={{ animationDelay: '1.5s' }}>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <Smartphone className="w-4 h-4 text-blue-600" />
                      Consumer
                    </div>
                    <p className="text-[10px] text-emerald-600 font-bold">Instant Scan Match ✓</p>
                  </div>
                </div>

                {/* Bottom Bar in Visual */}
                <div className="bg-white/80 backdrop-blur-md rounded-xl p-2.5 text-center text-xs font-medium text-slate-700 border border-honey-200">
                  Cryptographically secured from colony harvest to bottle seal.
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. THE PROBLEM SECTION */}
      <section className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <span className="text-xs uppercase tracking-widest text-amber-600 font-bold">
              The Critical Industry Challenge
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              The Honey Crisis in Numbers
            </h2>
            <p className="text-lg text-slate-600 font-medium">
              "Counterfeit honey and limited traceability reduce consumer confidence while rural beekeepers struggle with market access and hive management."
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            <div className="p-6 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <Flame className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Adulteration Epidemic</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Over 70% of commercial honey sampled contains high-fructose corn syrup, rice syrup, and artificial sugar additions that bypass traditional non-blockchain tests.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-rose-50/50 border border-rose-200/80 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                <TrendingUp className="w-6 h-6 rotate-180" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Unmonitored Colony Loss</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Rural beekeepers suffer up to 35% annual colony mortality due to undetected temperature extremes, humidity-induced chalkbrood, and unspotted swarming.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center font-bold">
                <Boxes className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Disjointed Middlemen</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Without verifiable origin proof, genuine smallholder beekeepers receive low wholesale prices while industrial packagers dilute pure raw honey.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THE SOLUTION (4 CORE CARDS) */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
            <span className="text-xs uppercase tracking-widest text-honey-600 font-bold">
              The Four Pillars of Honey Chain
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              An End-to-End Smart Digital Ecosystem
            </h2>
            <p className="text-slate-600">
              Integrating hardware, distributed ledgers, and artificial intelligence into one unified platform.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Card 1: Blockchain */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-emerald-600 tracking-wide uppercase">Blockchain</span>
              <h3 className="text-lg font-extrabold text-slate-900 mt-1">Immutable Batch Records</h3>
              <p className="text-sm text-slate-600 mt-2">
                Canonical SHA-256 batch data hashes anchored directly onto EVM testnets. Tamper-evident and permanently auditable.
              </p>
            </div>

            {/* Card 2: AI */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-amber-600 tracking-wide uppercase">AI Intelligence</span>
              <h3 className="text-lg font-extrabold text-slate-900 mt-1">Smart Hive Health & Yield</h3>
              <p className="text-sm text-slate-600 mt-2">
                Automated multi-sensor health scoring (0–100), disease-risk classification, and machine-learning honey yield prediction.
              </p>
            </div>

            {/* Card 3: IoT */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-4">
                <Cpu className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-blue-600 tracking-wide uppercase">IoT Hardware</span>
              <h3 className="text-lg font-extrabold text-slate-900 mt-1">Real-Time Hive Monitoring</h3>
              <p className="text-sm text-slate-600 mt-2">
                ESP32 telemetry capturing continuous temperature, humidity, HX711 24-bit load cell weight, and acoustic activity.
              </p>
            </div>

            {/* Card 4: QR */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-4">
                <QrCode className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-purple-600 tracking-wide uppercase">Zero-Login QR</span>
              <h3 className="text-lg font-extrabold text-slate-900 mt-1">Instant Consumer Verification</h3>
              <p className="text-sm text-slate-600 mt-2">
                Mobile-optimized scan page presenting verifiable farm origin, lab metrics, and full cryptographic hash match.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS FLOW */}
      <section id="how-it-works" className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-xs uppercase tracking-widest text-honey-600 font-bold">
              Traceability Journey
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              How Honey Chain Operates
            </h2>
            <p className="text-slate-600">
              Beekeeper → Smart Hive → Honey Harvest → Blockchain → QR Code → Consumer
            </p>
          </div>

          <div className="relative">
            {/* Connecting line on desktop */}
            <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-amber-200 via-honey-400 to-emerald-400 -translate-y-1/2 -z-0" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6 relative z-10">
              
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-honey-100 text-honey-800 flex items-center justify-center font-bold text-sm mb-3 border-2 border-honey-300">
                  1
                </div>
                <h4 className="font-bold text-slate-900 text-sm">Beekeeper</h4>
                <p className="text-xs text-slate-500 mt-1">Registered under KVIC apiary protocols</p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-sm mb-3 border-2 border-blue-300">
                  2
                </div>
                <h4 className="font-bold text-slate-900 text-sm">Smart Hive</h4>
                <p className="text-xs text-slate-500 mt-1">IoT telemetry tracks temp, weight & activity</p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-sm mb-3 border-2 border-amber-300">
                  3
                </div>
                <h4 className="font-bold text-slate-900 text-sm">Honey Harvest</h4>
                <p className="text-xs text-slate-500 mt-1">Yield recorded & lab purity verified</p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm mb-3 border-2 border-emerald-300">
                  4
                </div>
                <h4 className="font-bold text-slate-900 text-sm">Blockchain</h4>
                <p className="text-xs text-slate-500 mt-1">SHA-256 canonical hash anchored on-chain</p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-sm mb-3 border-2 border-purple-300">
                  5
                </div>
                <h4 className="font-bold text-slate-900 text-sm">QR Code</h4>
                <p className="text-xs text-slate-500 mt-1">Direct jar label linking to verification portal</p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm mb-3 shadow-md">
                  ✓
                </div>
                <h4 className="font-bold text-slate-900 text-sm">Consumer</h4>
                <p className="text-xs text-slate-500 mt-1">Instant smartphone scan & verified origin</p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* 5. BENEFITS */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <span className="text-xs uppercase tracking-widest text-honey-600 font-bold">
              Empowering The Full Ecosystem
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Value for Every Stakeholder
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <div className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Guaranteed Authenticity
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Cryptographic hash verification ensures honey cannot be diluted or re-labeled along the supply chain.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Full Supply Chain Transparency
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Consumers trace every single batch back to the exact GPS apiary coordinates and certified floral harvest date.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Proactive Hive Health
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                IoT telemetry flags abnormal temperatures, sudden weight drops (theft or swarming), and dampness before colony losses occur.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Premium Direct Market Access
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Beekeepers command up to 40% higher market price by presenting verifiable blockchain purity certificates.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                AI Yield Forecasting
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Predictive weight accumulation curves tell beekeepers precisely when supers are filled and ready for extraction.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                KVIC Regulatory Oversight
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Central dashboard monitoring regional honey yields, disease hotspots, and counterfeit batch containment across states.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 6. IMPACT & DEMO STATISTICS */}
      <section className="py-20 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider">
              Prototype Pilot Metrics (Demo Data)
            </span>
          </div>

          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Scaling Across Rural Apiaries
            </h2>
            <p className="text-slate-400 mt-2 text-sm">
              Empowering beekeeping cooperatives with modern IoT and cryptographic validation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            
            <div className="p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-4xl sm:text-5xl font-black text-honey-400">500+</div>
              <div className="text-lg font-bold text-white mt-2">Registered Beekeepers</div>
              <p className="text-xs text-slate-400 mt-1">Covering Telangana, Himachal Pradesh & Punjab</p>
              <span className="inline-block mt-3 text-[10px] text-amber-300 font-medium bg-amber-900/40 px-2 py-0.5 rounded">
                DEMO STATISTIC
              </span>
            </div>

            <div className="p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-4xl sm:text-5xl font-black text-amber-400">2,000+</div>
              <div className="text-lg font-bold text-white mt-2">Smart Hives Monitored</div>
              <p className="text-xs text-slate-400 mt-1">24/7 Temperature, Humidity & Load-cell Telemetry</p>
              <span className="inline-block mt-3 text-[10px] text-amber-300 font-medium bg-amber-900/40 px-2 py-0.5 rounded">
                DEMO STATISTIC
              </span>
            </div>

            <div className="p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-4xl sm:text-5xl font-black text-emerald-400">10,000+</div>
              <div className="text-lg font-bold text-white mt-2">Verified Honey Batches</div>
              <p className="text-xs text-slate-400 mt-1">Cryptographically anchored on EVM ledger</p>
              <span className="inline-block mt-3 text-[10px] text-amber-300 font-medium bg-amber-900/40 px-2 py-0.5 rounded">
                DEMO STATISTIC
              </span>
            </div>

          </div>

          <div className="mt-14 text-center">
            <button
              onClick={() => onNavigate('verify')}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-honey-500 to-amber-600 hover:from-honey-600 hover:to-amber-700 text-white font-bold text-base shadow-xl shadow-honey-500/20 hover:scale-105 transition-all inline-flex items-center gap-2"
            >
              <QrCode className="w-5 h-5" />
              Test Batch Verification Now
            </button>
          </div>
        </div>
      </section>

      {/* SAMPLE BOTTLE SCANNABLE QR CODE MODAL */}
      {showSampleQRModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 relative animate-in fade-in zoom-in-95 duration-200 max-h-[95vh] overflow-y-auto">
            
            <button
              onClick={() => setShowSampleQRModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="text-center space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-honey-700 uppercase tracking-wider bg-honey-100/80 px-3 py-1 rounded-full border border-honey-300">
                <QrCode className="w-4 h-4 text-honey-700" />
                Live Scannable QR Code
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                {t('modal.qr_title', 'Scan with Your Phone Camera')}
              </h3>
              <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                {t('modal.qr_sub', 'Point any smartphone camera (iOS Camera or Android Google Lens) at this screen to test consumer batch verification!')}
              </p>
            </div>

            {/* Printable Label Preview with Real SVG QR */}
            <div className="p-6 bg-gradient-to-b from-amber-50/80 via-white to-amber-50/40 rounded-3xl border-2 border-dashed border-amber-300 text-center space-y-4 shadow-inner">
              <div className="flex items-center justify-between px-2 text-xs text-slate-500 font-bold uppercase tracking-wider">
                <span>KVIC Standard</span>
                <span className="text-emerald-700 font-black">100% Pure Raw Honey</span>
              </div>

              <div className="flex justify-center my-2 p-4 bg-white rounded-2xl shadow-sm border border-slate-200 w-fit mx-auto">
                <QRCodeSVG
                  value={getPhoneScannableVerifyUrl('HC-2026-0001', lanIp)}
                  size={200}
                  level="H"
                  includeMargin={true}
                />
              </div>

              <div className="space-y-1">
                <div className="font-mono font-black text-base text-slate-900">
                  Batch: HC-2026-0001
                </div>
                <div className="text-sm font-bold text-amber-900">
                  Raw Mustard Honey (Warangal Apiary)
                </div>
                <div className="text-xs text-slate-500">
                  Produced by Ramesh Patel • KVIC ID: BK-WAR-0042
                </div>
              </div>
            </div>

            {/* Phone Wi-Fi & LAN IP Callout */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2.5 text-xs">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span className="flex items-center gap-1.5 text-emerald-800 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t('modal.wifi_link', 'Local Wi-Fi Network Link')}
                </span>
                <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600">
                  {lanIp}:5000
                </span>
              </div>

              <p className="text-slate-600 text-[11px] leading-relaxed">
                💡 <strong>Why phones couldn't scan before:</strong> Phones cannot open <code>localhost</code>. We now encode your computer's local Wi-Fi address (<code>http://{lanIp}:5000/verify/...</code>) so any smartphone on your local Wi-Fi can open the real verification page!
              </p>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  readOnly
                  value={getPhoneScannableVerifyUrl('HC-2026-0001', lanIp)}
                  className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-[11px] font-mono font-bold text-slate-800 focus:outline-none"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(getPhoneScannableVerifyUrl('HC-2026-0001', lanIp));
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2500);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs flex items-center gap-1 shrink-0 transition-all"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? t('modal.copied', 'Copied!') : t('modal.copy', 'Copy')}
                </button>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                onClick={() => {
                  setShowSampleQRModal(false);
                  onNavigate('verify');
                }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-honey-600 to-amber-600 hover:from-honey-700 hover:to-amber-700 text-white font-extrabold text-sm shadow-md shadow-honey-500/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
              >
                <ShieldCheck className="w-5 h-5" />
                {t('modal.open_pc', 'Open Consumer Verification on this PC')}
                <ArrowRight className="w-4 h-4" />
              </button>
              
              <button
                onClick={() => setShowSampleQRModal(false)}
                className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-colors"
              >
                {t('modal.close', 'Close')}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
